import AppKit
import FreefallCore
import SwiftUI

/// What the setup window knows. What it does to the Mac is in `Actions`, so tests and pictures need no real one.
@MainActor
public final class SetupModel: ObservableObject {
    /// Consent comes before the permissions: macOS restarts the app after Screen Recording, and it then starts for real.
    public enum Page: Int, CaseIterable { case key, sees, allow, ready }
    public enum KeyState: Equatable { case none, checking, good(String), bad(String) }

    public enum Permission: String, CaseIterable, Sendable {
        case screen = "Screen Recording", accessibility = "Accessibility", input = "Input Monitoring", microphone = "Microphone"
        var why: String {
            switch self {
            case .screen: return "To see what you see"
            case .accessibility: return "To click and type for you"
            case .input: return "To stop when you press Esc"
            case .microphone: return "To hear what you ask"
            }
        }
    }

    public struct Actions {
        public var check: (String) async -> PlusServer.Answer
        public var save: (OpenDiveKey) throws -> Void
        public var granted: () -> Set<Permission>
        public var ask: (Permission) -> Void
        public var open: (URL) -> Void
        public var start: () -> Void
        public init(check: @escaping (String) async -> PlusServer.Answer, save: @escaping (OpenDiveKey) throws -> Void,
                    granted: @escaping () -> Set<Permission>, ask: @escaping (Permission) -> Void,
                    open: @escaping (URL) -> Void, start: @escaping () -> Void) {
            (self.check, self.save, self.granted, self.ask, self.open, self.start) = (check, save, granted, ask, open, start)
        }
    }

    @Published public var page = Page.key
    @Published public var pasted = "" { didSet { if pasted != oldValue { keyState = .none } } }
    @Published public var keyState = KeyState.none
    @Published public var granted: Set<Permission> = []
    @Published public private(set) var ownKey = false
    let actions: Actions

    public init(_ actions: Actions) {
        self.actions = actions
        granted = actions.granted()
    }

    /// Checks the pasted key, keeps it, then says what it is good for.
    public func connect() async {
        guard keyState != .checking else { return }
        guard let key = OpenDiveKey(pasted) else {
            keyState = .bad("That is not a whole key. " + (PlusServer.open ? "OpenDive keys start with od_, DeepSeek keys with sk-." : "DeepSeek keys start with sk-."))
            return
        }
        var says = "Your own DeepSeek key. No limit from us."
        if case .licence(let licence) = key {
            keyState = .checking
            switch await actions.check(licence) {
            case .plan(let p): says = p.words
            case .badKey: keyState = .bad("This key is not valid. Copy it again from your account page."); return
            case .noAnswer: keyState = .bad("No answer from opendive.sh. Check your connection and try again."); return
            }
        }
        do { try actions.save(key) } catch {
            keyState = .bad("The key could not be saved: \(error.localizedDescription)")
            return
        }
        if case .deepSeek = key { ownKey = true } else { ownKey = false }
        keyState = .good(says)
    }

    public func next() {
        if let n = Page(rawValue: page.rawValue + 1) { page = n } else { actions.start() }
    }

    public func refresh() {
        let now = actions.granted()
        if now != granted { granted = now }
    }
}

/// The first window: the site's paper, ink and yellow, and the mascot. 520 x 480.
public struct SetupView: View {
    @ObservedObject var model: SetupModel
    typealias P = Theme.Palette
    public static let size = CGSize(width: 520, height: 480)

    public init(model: SetupModel) { self.model = model }

    public var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(spacing: 12) {
                Image(nsImage: CursorSprite.image).resizable().frame(width: 46, height: 46)
                Text(title).font(.custom("Times New Roman", size: 32)).tracking(-0.8).foregroundStyle(P.night)
                    .accessibilityAddTraits(.isHeader)
            }
            .padding(.bottom, 14)
            page
            Spacer(minLength: 0)
            HStack(spacing: 6) {
                ForEach(SetupModel.Page.allCases, id: \.self) { p in
                    Capsule().fill(p.rawValue <= model.page.rawValue ? P.night : P.siteLine).frame(width: 18, height: 4)
                }
                Spacer()
                buttons
            }
            .accessibilityElement(children: .contain)
            .accessibilityLabel("Step \(model.page.rawValue + 1) of \(SetupModel.Page.allCases.count)")
        }
        .padding(.init(top: 44, leading: 36, bottom: 28, trailing: 36))
        .frame(width: Self.size.width, height: Self.size.height, alignment: .topLeading)
        .background(P.paper)
        .environment(\.colorScheme, .light)
        .animation(Theme.Motion.soft, value: model.page)
        .onReceive(Timer.publish(every: 1, on: .main, in: .common).autoconnect()) { _ in if model.page == .allow { model.refresh() } }
    }

    var title: String {
        switch model.page {
        case .key: return "Connect OpenDive"
        case .sees: return "What it sees"
        case .allow: return "Let it help"
        case .ready: return "Say what you need"
        }
    }

    func text(_ s: String) -> some View {
        Text(s).font(.system(size: 14)).foregroundStyle(P.siteMuted).fixedSize(horizontal: false, vertical: true)
    }

    @ViewBuilder var page: some View {
        switch model.page {
        case .key: key
        case .sees: sees
        case .allow: allow
        case .ready: ready
        }
    }

    // MARK: pages

    @ViewBuilder var key: some View {
        text(PlusServer.open ? "Paste your key. No key yet? You get one with 20 free requests, without a card."
             : "Paste your DeepSeek key. No key yet? Make one on their site; you pay DeepSeek for what you use.").padding(.bottom, 18)
        SecureField("", text: $model.pasted, prompt: Text(PlusServer.open ? "od_… or your own DeepSeek key" : "sk-…").foregroundColor(P.siteMuted))
            .textFieldStyle(.plain).font(.system(size: 14)).foregroundStyle(P.night)
            .padding(.horizontal, 14).frame(height: 44)
            .background(RoundedRectangle(cornerRadius: 12).fill(.white))
            .overlay(RoundedRectangle(cornerRadius: 12).stroke(P.siteMuted, lineWidth: 1))
            .onSubmit { go() }
            .accessibilityLabel("Your key")
            .padding(.bottom, 12)
        switch model.keyState {
        case .none: EmptyView()
        case .checking: line("ellipsis.circle", "Checking your key…", P.siteMuted)
        case .good(let s): line("checkmark.circle.fill", s, P.landed)
        case .bad(let s): line("exclamationmark.circle.fill", s, P.cutaway)
        }
    }

    func line(_ icon: String, _ s: String, _ color: Color) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: 8) {
            Image(systemName: icon).foregroundStyle(color)
            Text(s).foregroundStyle(P.night).fixedSize(horizontal: false, vertical: true)
        }
        .font(.system(size: 13.5))
    }

    @ViewBuilder var sees: some View {
        text("Only while OpenDive is open, and only for what you ask.").padding(.bottom, 16)
        VStack(alignment: .leading, spacing: 15) {
            fact("display", "Your screen", "A picture of it, and the text of the app in front")
            fact("mic", "Your voice", "What you say while the box is open")
            fact("arrow.up.right", model.ownKey ? "Goes to DeepSeek" : "Goes to DeepSeek, through our server",
                 model.ownKey ? "Straight from this Mac. DeepSeek's own terms apply" : "We pass it on and do not store it. DeepSeek's own terms apply")
            fact("eye.slash", "Close what is private", "It never reads password fields, but it sees what is on the screen")
            fact("stop.circle", "Esc twice", "Stops everything at once")
        }
    }

    func fact(_ icon: String, _ head: String, _ body: String) -> some View {
        HStack(alignment: .top, spacing: 14) {
            Image(systemName: icon).font(.system(size: 15, weight: .medium)).foregroundStyle(P.night).frame(width: 24, height: 20)
            VStack(alignment: .leading, spacing: 2) {
                Text(head).font(.system(size: 14, weight: .semibold)).foregroundStyle(P.night)
                Text(body).font(.system(size: 13)).foregroundStyle(P.siteMuted).fixedSize(horizontal: false, vertical: true)
            }
        }
        .accessibilityElement(children: .combine)
    }

    @ViewBuilder var allow: some View {
        text("macOS asks once for each. If it wants to reopen OpenDive, say yes.").padding(.bottom, 14)
        VStack(spacing: 0) {
            ForEach(SetupModel.Permission.allCases, id: \.self) { p in
                HStack {
                    VStack(alignment: .leading, spacing: 2) {
                        Text(p.rawValue).font(.system(size: 14, weight: .semibold)).foregroundStyle(P.night)
                        Text(p.why).font(.system(size: 13)).foregroundStyle(P.siteMuted)
                    }
                    Spacer()
                    if model.granted.contains(p) {
                        Label("Allowed", systemImage: "checkmark.circle.fill").font(.system(size: 13)).foregroundStyle(P.night)
                            .labelStyle(TintedIcon(color: P.landed))
                    } else {
                        Button("Allow") { model.actions.ask(p) }.buttonStyle(PaperButton()).accessibilityLabel("Allow \(p.rawValue)")
                    }
                }
                .frame(height: 56)
                if p != .microphone { Rectangle().fill(P.siteLine).frame(height: 1) }
            }
        }
    }

    @ViewBuilder var ready: some View {
        HStack(spacing: 8) {
            keycap("⌃ control")
            Text("+").foregroundStyle(P.siteMuted)
            keycap("space")
            text("opens the box in any app").padding(.leading, 6)
        }
        .accessibilityElement(children: .ignore).accessibilityLabel("Control and Space opens the box in any app")
        .padding(.bottom, 22)
        text("Speak or type. For example:").padding(.bottom, 10)
        VStack(alignment: .leading, spacing: 9) {
            ForEach(["Draw a cat", "Where do I make this bold?", "Open Notes and write a shopping list"], id: \.self) { s in
                Text(s).font(Theme.Typography.hand(18)).foregroundStyle(P.night)
                    .padding(.horizontal, 14).frame(height: 36)
                    .background(Capsule().fill(.white)).overlay(Capsule().stroke(P.siteLine, lineWidth: 1))
            }
        }
        .padding(.bottom, 18)
        text("To quit: Control-Space, then Command-Q.")
    }

    func keycap(_ s: String) -> some View {
        Text(s).font(.system(size: 14, weight: .medium)).foregroundStyle(P.night)
            .padding(.horizontal, 14).frame(height: 38)
            .background(RoundedRectangle(cornerRadius: 9).fill(.white))
            .overlay(RoundedRectangle(cornerRadius: 9).stroke(P.siteMuted, lineWidth: 1))
    }

    // MARK: buttons

    @ViewBuilder var buttons: some View {
        switch model.page {
        case .key:
            if needsKey {
                Button(PlusServer.open ? "Get a free key" : "Get a key") { model.actions.open(PlusServer.getKey) }.buttonStyle(PaperButton())
            }
            Button(model.keyState == .checking ? "Checking…" : "Continue") { go() }.buttonStyle(SunnyButton())
                .disabled(model.pasted.isEmpty || model.keyState == .checking).keyboardShortcut(.defaultAction)
        case .sees:
            Button("Agree and continue") { model.next() }.buttonStyle(SunnyButton()).keyboardShortcut(.defaultAction)
        case .allow:
            Button(model.granted.count == SetupModel.Permission.allCases.count ? "Continue" : "Do the rest later") { model.next() }
                .buttonStyle(SunnyButton()).keyboardShortcut(.defaultAction)
        case .ready:
            Button("Start OpenDive") { model.next() }.buttonStyle(SunnyButton()).keyboardShortcut(.defaultAction)
        }
    }

    var needsKey: Bool {
        switch model.keyState {
        case .none: return model.pasted.isEmpty
        case .bad: return true
        case .checking, .good: return false
        }
    }

    /// The first press checks the key and shows what it is good for; the next one goes on.
    func go() {
        if case .good = model.keyState { model.next() } else { Task { await model.connect() } }
    }
}

struct TintedIcon: LabelStyle {
    let color: Color
    func makeBody(configuration c: Configuration) -> some View { HStack(spacing: 6) { c.icon.foregroundStyle(color); c.title } }
}

/// The site's yellow button (.sunny).
struct SunnyButton: ButtonStyle {
    @Environment(\.isEnabled) var enabled
    func makeBody(configuration c: Configuration) -> some View {
        c.label.font(.system(size: 14, weight: .bold)).foregroundStyle(Theme.Palette.night)
            .padding(.horizontal, 20).frame(height: 42)
            .background(RoundedRectangle(cornerRadius: 13).fill(Theme.Palette.warm))
            .overlay(RoundedRectangle(cornerRadius: 13).stroke(Theme.Palette.night, lineWidth: 1.5))
            .opacity(enabled ? 1 : 0.45).offset(y: c.isPressed ? 1 : 0)
    }
}

struct PaperButton: ButtonStyle {
    func makeBody(configuration c: Configuration) -> some View {
        c.label.font(.system(size: 13.5, weight: .semibold)).foregroundStyle(Theme.Palette.night)
            .padding(.horizontal, 16).frame(height: 34)
            .background(RoundedRectangle(cornerRadius: 11).fill(.white))
            .overlay(RoundedRectangle(cornerRadius: 11).stroke(Theme.Palette.siteMuted, lineWidth: 1)).offset(y: c.isPressed ? 1 : 0)
    }
}
