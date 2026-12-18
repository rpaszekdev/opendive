import AppKit
import FreefallClient
import FreefallCore
import SwiftUI

/// `freefall-client play`
///
/// The real overlay, to try by hand: the cursor follows your pointer, and each
/// button makes it do one thing on a stage window of its own (click, type,
/// show, draw, speak, ask). Injects no input and needs no permission. Close
/// the window to quit.
enum OverlayPlay {
    struct Action: Identifiable {
        let id: String  // the button's title
        let run: () -> Void
    }

    struct Controls: View {
        let actions: [Action]
        var body: some View {
            VStack(alignment: .leading, spacing: 10) {
                Text("Move the mouse: the cursor follows you. Each button makes it do one thing on the card above.")
                    .font(.callout).foregroundStyle(.secondary).fixedSize(horizontal: false, vertical: true)
                LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 8), count: 4), spacing: 8) {
                    ForEach(actions) { a in Button(action: a.run) { Text(a.id).frame(maxWidth: .infinity) } }
                }
            }
            .padding(14)
            .frame(width: 600)
        }
    }

    static var keep: [AnyObject] = []

    static func run(_ args: Args) {
        let app = NSApplication.shared
        app.setActivationPolicy(.accessory)
        guard let screen = NSScreen.main else { fail("no screen to show the overlay on") }
        let vf = screen.visibleFrame
        let stageRect = NSRect(x: vf.midX - 300, y: vf.midY - 90, width: 600, height: 360)
        let card = DemoCard()
        let stage = OverlayDemo.window(stageRect)
        stage.contentView = NSHostingView(rootView: DemoStageView(card: card))
        stage.orderFrontRegardless()

        let overlay = OverlayController()
        overlay.show()
        let m = overlay.model

        // Places on the stage in Quartz points (origin top left), as the overlay wants them.
        let top = CGDisplayBounds(CGMainDisplayID()).height - stageRect.maxY
        func q(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: stageRect.minX + x, y: top + y) }
        let field = q(130, 152), button = q(316, 152)
        let ring = HandOval.box(around: CGRect(x: button.x - 36, y: button.y - 13, width: 72, height: 26))
        func later(_ t: Double, _ f: @escaping () -> Void) { DispatchQueue.main.asyncAfter(deadline: .now() + t, execute: f) }
        func ink(_ shape: String, _ rect: CGRect, text: String? = nil, end: CGPoint? = nil) {
            m.draw(.init(shape: shape, rect: rect, color: Theme.Palette.marker, until: BuddyModel.now + BuddyModel.guideInkSeconds,
                         text: text, end: end))
        }
        func search() {
            card.result = card.query.isEmpty ? "Nothing to search for" : "Results for \(card.query)"
            m.set(state: .done)
        }
        m.onConfirm = { _, yes in if yes { search() } }

        let actions = [
            Action(id: "Click") {  // flies there, lands, squashes, and only then the click happens
                m.setLabel("Working", detail: "Pressing Search")
                m.fly(to: button, then: search)
            },
            Action(id: "Type") {
                m.setLabel("Working", detail: "Typing in Search")
                m.fly(to: field) {
                    card.query = "Jev"
                    later(0.7) { m.set(state: .idle) }
                }
            },
            Action(id: "Show me") {  // guide: the ring drawn by hand, with its label
                ink("circle", ring)
                ink("label", ring, text: "press this")
                m.say("This is the Search button.")
            },
            Action(id: "Arrow") {
                ink("arrow", CGRect(origin: q(430, 290), size: .zero), end: q(250, 178))
                ink("text", CGRect(origin: q(470, 308), size: .zero), text: "type here first")
            },
            Action(id: "Say") { m.say("Found Jev. One result.") },
            Action(id: "Ask") {  // the pill takes real clicks: Cancel, or Now
                m.fly(to: button, tap: false)
                m.requestConfirm(id: "play", summary: "Press Search", countdown: 8)
            },
            Action(id: "Listen") {
                m.set(state: .listening)
                m.transcript("search for Jev")
                later(3) { if m.state == .listening { m.set(state: .idle) } }
            },
            Action(id: "Think") {
                m.set(state: .thinking)
                later(2.5) { if m.state == .thinking { m.set(state: .idle) } }
            },
            Action(id: "Error") { m.showError("Can't find Search") },
            Action(id: "Done") { m.set(state: .done) },
            Action(id: "Clear") {
                m.clearInk()
                m.bubble = nil
                m.set(state: .idle)
                card.query = ""
                card.result = "No search yet"
            },
            Action(id: "Quit") { exit(0) },
        ]

        let host = NSHostingView(rootView: Controls(actions: actions))
        let size = host.fittingSize
        let panel = NSWindow(contentRect: NSRect(x: stageRect.minX, y: stageRect.minY - size.height - 40, width: size.width, height: size.height),
                             styleMask: [.titled, .closable], backing: .buffered, defer: false)
        panel.title = "OpenDive: try the cursor"
        panel.contentView = host
        panel.level = .floating
        panel.isReleasedWhenClosed = false
        panel.makeKeyAndOrderFront(nil)
        let closed = NotificationCenter.default.addObserver(forName: NSWindow.willCloseNotification, object: panel, queue: .main) { _ in exit(0) }

        // A voice to listen to: the rings need a level.
        let level = Timer.scheduledTimer(withTimeInterval: 1.0 / 30, repeats: true) { _ in
            m.setMicLevel(0.35 + 0.3 * sin(CACurrentMediaTime() * 7) * sin(CACurrentMediaTime() * 2.3))
        }
        keep = [stage, overlay, panel, level, closed]
        if let seconds = args.options["seconds"].flatMap(Double.init) {
            DispatchQueue.main.asyncAfter(deadline: .now() + seconds) { exit(0) }
        }
        app.activate(ignoringOtherApps: true)
        app.run()
    }
}
