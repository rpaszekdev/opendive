import AppKit
import Carbon
import FreefallClient
import FreefallCore
import SwiftUI

/// `connect --ask`: ⌃Space shows a small box at the bottom of the screen and ⌃Space again puts it away.
/// With a speech model (`--talk`) it listens while it is up: speak and pause, and the request goes out;
/// or type it. It never becomes the active app, so what you ask for is done in the app you were in.
@MainActor
final class Ask: ObservableObject {
    static let size = CGSize(width: 340, height: 38)
    static let holdSeconds = 0.5  // ⌃Space held longer than this is push to talk: letting go sends
    static let waitForSpeech = 8.0  // then the microphone goes off; the box stays for typing
    static let longestSpeech = 90.0
    static let modelDecides = 4.0  // a pause this long sends it anyway, when the brain's speech model says when you are done
    static let shownHeard = 0.6  // the finished words stay this long before the box goes
    static var keep: [AnyObject] = []

    @Published var text = ""
    @Published var listening = false
    @Published var hearing = false  // it hears speech, not only the room
    @Published var level = 0.0
    @Published var words = ""  // what you have said so far
    @Published var focusRequests = 0
    @Published var left: Int?  // requests, with an OpenDive key

    let session: ClientSession
    let overlay: OverlayController?
    let voice: Bool
    let server: PlusServer?
    let log: (String) -> Void
    let mic = MicStreamer()
    var panel: Panel?
    var heard: [Data] = []  // from before it was sure that you speak
    var streaming = false  // the brain gets the sound as it comes
    var ear = SpeechEnd()
    var opened = 0.0
    var seq: UInt32 = 0

    init(session: ClientSession, overlay: OverlayController?, voice: Bool, server: PlusServer? = nil, log: @escaping (String) -> Void) {
        self.session = session
        self.overlay = overlay
        self.voice = voice
        self.server = server
        self.log = log
        mic.onChunk = { [weak self] c in DispatchQueue.main.async { self?.took(c) } }
        mic.onLevel = { [weak self] l in DispatchQueue.main.async { self?.hear(l) } }
    }

    static var now: Double { ProcessInfo.processInfo.systemUptime }

    // MARK: open and close

    func toggle() { panel?.isVisible == true ? close("put away") : open() }

    func open() {
        guard let panel else { return }
        session.stopSpeaking()  // it does not talk over you, nor hear itself
        opened = Self.now
        text = ""
        overlay?.model.clearInk()  // what was shown for the last one
        panel.makeKeyAndOrderFront(nil)
        focusRequests += 1
        log("box: open")
        count()
        if voice, left != 0 { startListening() }
    }

    /// What is left on the plan. Asked each time the box opens, so after paying it is right the next time.
    func count() {
        guard let server, let licence = PlusServer.licence else { return }
        Task {
            guard case .plan(let p) = await server.check(licence) else { return }  // offline: the last number stays
            left = p.left
            if p.left == 0 { stopListening() }
        }
    }

    /// Nothing that was said is kept, and the brain drops what it already got.
    func close(_ why: String) {
        stopListening()
        dropSpeech()
        panel?.orderOut(nil)  // the keyboard goes back to the app the request is about
        log("box: \(why)")
    }

    // MARK: voice

    func startListening() {
        guard !mic.running else { return }
        dropSpeech()
        ear = SpeechEnd()
        do {
            try mic.start()
        } catch {
            overlay?.model.showError("Microphone unavailable")
            return log("microphone unavailable: \(error.localizedDescription)")
        }
        listening = true
        hearing = false
        overlay?.model.micOpen = true
        overlay?.model.set(state: .listening)
        log("listening")
    }

    func stopListening() {
        guard listening else { return }
        listening = false
        hearing = false
        level = 0
        mic.stop()
        overlay?.model.micOpen = false
        overlay?.model.setMicLevel(0)
        if overlay?.model.state == .listening { overlay?.model.set(state: .idle) }
    }

    func hear(_ l: Double) {
        guard listening else { return }
        level = l
        overlay?.model.setMicLevel(l)
        let t = Self.now
        switch ear.feed(level: l, at: t) {
        case .started: startSending()
        case .ended: sendSpeech()
        case .none:
            if ear.speaking, t - opened > Self.longestSpeech { sendSpeech() }
            if !ear.speaking, !streaming, t - opened > Self.waitForSpeech { stopListening() }
        }
    }

    /// The brain gets sound only from here on, once there is speech in it: a live speech model turns it into
    /// words as you talk, any other model gets it whole when you are done.
    func startSending() {
        hearing = true
        guard !streaming else { return }
        guard session.ready() else { return close("not listening") }
        session.resumeInput()
        streaming = true
        heard.forEach(send)
        heard = []
    }

    func took(_ chunk: Data) {
        guard listening else { return }
        if streaming { return send(chunk) }
        heard.append(chunk)
    }

    func send(_ chunk: Data) {
        seq &+= 1
        session.sendAudio(chunk, seq: seq)
    }

    func dropSpeech() {
        heard = []
        words = ""
        if streaming { session.cancelAudio() }
        streaming = false
    }

    /// You are done talking: by the pause, or because ⌃Space was let go.
    func sendSpeech() {
        guard streaming else { return }
        session.endAudio()
        streaming = false
        close("sent what you said")
        overlay?.model.set(state: .thinking)
    }

    /// The words as the brain hears them. `final`: it has the whole request and is on it.
    func hears(_ said: String, final: Bool) {
        guard streaming else { return }
        words = said
        ear.pause = Self.modelDecides
        guard final else { return }
        stopListening()
        dropSpeech()  // the sound after the request
        words = said
        overlay?.model.set(state: .thinking)
        let shown = opened
        DispatchQueue.main.asyncAfter(deadline: .now() + Self.shownHeard) { [weak self] in
            guard let self, self.opened == shown, self.text.isEmpty else { return }
            self.close("heard: \(said)")
        }
    }

    /// ⌃Space let go: a long hold is push to talk.
    func released() {
        if hearing, Self.now - opened >= Self.holdSeconds { sendSpeech() }
    }

    // MARK: typing

    func typing() {
        stopListening()
        dropSpeech()
    }

    func submit() {
        if left == 0 {
            close("no requests left")
            NSWorkspace.shared.open(PlusServer.account)
            return
        }
        let ask = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !ask.isEmpty else { return }
        close("asked: \(ask)")
        session.sendText(ask)
    }

    /// Started by the script beside the app, the brain it started stops too.
    func quit() {
        if let script = Launcher.script {
            do { try Launcher.run(script, ["stop"]) } catch { log("could not stop the brain: \(error.localizedDescription)") }
        }
        exit(0)
    }

    static func start(session: ClientSession, overlay: OverlayController?, voice: Bool, server: PlusServer?, log: @escaping (String) -> Void) {
        let ask = Ask(session: session, overlay: overlay, voice: voice, server: server, log: log)
        let screen = NSScreen.main?.visibleFrame ?? CGRect(x: 0, y: 0, width: 1280, height: 800)
        let frame = CGRect(x: screen.midX - size.width / 2 - 16, y: screen.minY + 20, width: size.width + 32, height: size.height + 32)
        let panel = Panel(contentRect: frame, styleMask: [.nonactivatingPanel, .borderless], backing: .buffered, defer: false)
        panel.level = .floating
        panel.isOpaque = false
        panel.backgroundColor = .clear
        panel.hasShadow = false
        panel.hidesOnDeactivate = false
        panel.isMovableByWindowBackground = true
        panel.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary]
        panel.contentView = NSHostingView(rootView: AskBox(ask: ask))
        ask.panel = panel
        let logged = session.events.liveTranscript
        session.events.liveTranscript = { [weak ask] t in
            logged(t)
            if t.role == "user" { ask?.hears(t.text, final: t.final == true) }
        }
        keep = [ask, panel]
        let key = Hotkey(keyCode: UInt32(kVK_Space), modifiers: UInt32(controlKey),
                         down: { MainActor.assumeIsolated { ask.toggle() } }, up: { MainActor.assumeIsolated { ask.released() } })
        guard key.registered else {
            log("⌃Space is taken by another app, so the box stays on screen: click it")
            panel.orderFrontRegardless()
            return
        }
        keep.append(key)
        overlay?.model.say(voice ? "Press Control-Space and talk to me" : "Press Control-Space to ask me")
        log("ask: press ⌃Space, \(voice ? "speak or " : "")type a request; ⌃Space again or Esc puts the box away; ⌘Q in the box quits")
    }

    /// A borderless panel takes no keys unless it says it can.
    final class Panel: NSPanel {
        override var canBecomeKey: Bool { true }
    }
}

/// The box: the site's paper, ink and yellow. A yellow edge and moving bars mean the microphone is on.
struct AskBox: View {
    @ObservedObject var ask: Ask
    @FocusState private var focused: Bool
    typealias P = Theme.Palette

    /// The words as you say them; the end of them when they are too long for the box.
    var prompt: String {
        ask.left == 0 ? "No requests left. Return for more" : ask.words.isEmpty ? (ask.hearing ? "Listening…" : ask.listening ? "Speak, or type" : "What should I do?")
            : ask.words.count > 38 ? "…" + ask.words.suffix(37) : ask.words
    }

    var body: some View {
        HStack(spacing: 8) {
            Image(nsImage: CursorSprite.image).resizable().frame(width: 18, height: 18)
            TextField("", text: $ask.text, prompt: Text(prompt).foregroundColor(ask.words.isEmpty ? P.siteMuted : P.night))
                .textFieldStyle(.plain)
                .font(.system(size: 13.5))
                .foregroundStyle(P.night)
                .focused($focused)
                .onExitCommand { ask.close("put away") }  // Esc
                .onSubmit { ask.submit() }
                .onChange(of: ask.text) { typed in if !typed.isEmpty { ask.typing() } }
            if let left = ask.left, left > 0 { Text("\(left) left").font(.system(size: 11.5)).foregroundStyle(P.siteMuted).fixedSize() }
            if ask.listening { MicBars(level: ask.level) }
            Button("Quit OpenDive") { ask.quit() }.keyboardShortcut("q", modifiers: .command).frame(width: 0, height: 0).opacity(0)
                .accessibilityHidden(true)
        }
        .padding(.horizontal, 14)
        .frame(width: Ask.size.width, height: Ask.size.height)
        .background(Capsule().fill(P.paper))
        .overlay(Capsule().stroke(ask.listening ? P.warm : P.siteLine, lineWidth: ask.listening ? 2 : 1))
        .shadow(color: P.night.opacity(0.14), radius: 8, y: 4)
        .padding(16)  // room for the shadow
        .environment(\.colorScheme, .light)
        .contextMenu {
            if let script = Launcher.script { Button("Key and permissions…") { try? Launcher.run(script, ["setup"]) } }
            Button("Quit OpenDive") { ask.quit() }
        }
        .onChange(of: ask.focusRequests) { _ in focused = true }
        .accessibilityElement(children: .contain)
        .accessibilityLabel(ask.listening ? "OpenDive is listening" : "Ask OpenDive")
    }
}

/// Five bars that move with the voice.
struct MicBars: View {
    let level: Double
    static let shape = [0.5, 0.8, 1, 0.8, 0.5]

    var body: some View {
        HStack(spacing: 2.5) {
            ForEach(0..<Self.shape.count, id: \.self) { i in
                Capsule().fill(Theme.Palette.night).frame(width: 2.5, height: 3 + 13 * level * Self.shape[i])
            }
        }
        .frame(width: 30, height: 20)
        .background(Capsule().fill(Theme.Palette.warm))
        .animation(Theme.Motion.reduce ? nil : .easeOut(duration: 0.08), value: level)
        .accessibilityHidden(true)
    }
}
