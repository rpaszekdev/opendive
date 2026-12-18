import AppKit
import Carbon
import FreefallClient
import SwiftUI

/// `connect --ask`: a small box at the bottom of the screen to type a request into, as in the app's popover.
/// It never becomes the active app, so what you ask for is done in the app you were in.
enum Ask {
    static let size = CGSize(width: 440, height: 46)
    /// Posted to put the text cursor in the box.
    static let focus = Notification.Name("sh.opendive.ask.focus")
    static var keep: [AnyObject] = []

    /// A borderless panel takes no keys unless it says it can.
    final class Panel: NSPanel {
        override var canBecomeKey: Bool { true }
    }

    struct Box: View {
        let send: (String) -> Void
        /// Hand the keyboard back to the app the user was in.
        let release: () -> Void
        let quit: () -> Void
        @State private var text = ""
        @FocusState private var focused: Bool

        var body: some View {
            HStack(spacing: 10) {
                Image(nsImage: CursorSprite.image).resizable().frame(width: 22, height: 22)
                TextField("Ask OpenDive to do something, then press Return", text: $text)
                    .textFieldStyle(.plain)
                    .font(.system(size: 15))
                    .focused($focused)
                    .onExitCommand(perform: release)  // Esc
                    .onSubmit {
                        let ask = text.trimmingCharacters(in: .whitespacesAndNewlines)
                        guard !ask.isEmpty else { return }
                        text = ""
                        send(ask)
                    }
                Button(action: quit) {
                    Image(systemName: "xmark")
                        .font(.system(size: 11, weight: .semibold))
                        .foregroundStyle(.secondary)
                        .frame(width: 24, height: 24)
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .keyboardShortcut("q", modifiers: .command)  // while typing in the box
                .help("Quit OpenDive")
                .accessibilityLabel("Quit OpenDive")
            }
            .padding(.horizontal, 16)
            .frame(width: Ask.size.width, height: Ask.size.height)
            .overlaySurface(Capsule())
            .padding(12)  // room for the surface's shadow
            .onReceive(NotificationCenter.default.publisher(for: Ask.focus)) { _ in focused = true }
        }
    }

    /// Quit. Started by the script beside the app, the brain it started stops too.
    static func quit(log: (String) -> Void) {
        if let script = Launcher.script {
            do { try Launcher.run(script, ["stop"]) } catch { log("could not stop the brain: \(error.localizedDescription)") }
        }
        exit(0)
    }

    static func start(session s: ClientSession, shortcut: Bool, log: @escaping (String) -> Void) {
        let screen = NSScreen.main?.visibleFrame ?? CGRect(x: 0, y: 0, width: 1280, height: 800)
        let frame = CGRect(x: screen.midX - size.width / 2 - 12, y: screen.minY + 28, width: size.width + 24, height: size.height + 24)
        let panel = Panel(contentRect: frame, styleMask: [.nonactivatingPanel, .borderless], backing: .buffered, defer: false)
        panel.level = .floating
        panel.isOpaque = false
        panel.backgroundColor = .clear
        panel.hasShadow = false
        panel.hidesOnDeactivate = false
        panel.isMovableByWindowBackground = true
        panel.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary]
        // Out and in again: the box stays on screen, and the keyboard goes back to the app the request
        // is about (or what OpenDive types would land in this box).
        let release = { [weak panel] in
            panel?.orderOut(nil)
            panel?.orderFrontRegardless()
        }
        panel.contentView = NSHostingView(rootView: Box(send: { ask in
            log("asked: \(ask)")
            release()
            s.sendText(ask)
        }, release: release, quit: { quit(log: log) }))
        panel.orderFrontRegardless()
        keep.append(panel)
        var how = "click the box at the bottom of the screen"
        if shortcut {
            let key = Hotkey(keyCode: UInt32(kVK_Space), modifiers: UInt32(controlKey), down: { [weak panel] in
                panel?.makeKeyAndOrderFront(nil)
                NotificationCenter.default.post(name: focus, object: nil)
            }, up: {})
            if key.registered {
                keep.append(key)
                how = "press ⌃Space (or click the box at the bottom of the screen)"
            } else {
                log("⌃Space is taken by another app, so it cannot open the box")
            }
        }
        log("ask: \(how), type a request, press Return; Esc leaves the box, the x quits")
    }
}
