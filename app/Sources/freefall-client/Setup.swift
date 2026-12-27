import AppKit
import ApplicationServices
import AVFoundation
import FreefallClient
import SwiftUI

/// `setup --server URL`: the first window. scripts/talk.sh opens it when there is no key yet, and again from the box's menu.
@MainActor
enum Setup {
    static var keep: [AnyObject] = []

    static func run(_ args: Args) {
        let app = NSApplication.shared
        app.setActivationPolicy(.regular)
        app.mainMenu = menu()
        let server = PlusServer(args.options["server"])
        let model = SetupModel(.init(
            check: { await server?.check($0) ?? .noAnswer },
            save: { try PlusServer.save($0) },
            granted: granted, ask: ask, open: { NSWorkspace.shared.open($0) }, start: start))
        let w = NSWindow(contentRect: CGRect(origin: .zero, size: SetupView.size), styleMask: [.titled, .closable, .fullSizeContentView],
                         backing: .buffered, defer: false)
        w.title = "Set up OpenDive"
        w.titleVisibility = .hidden
        w.titlebarAppearsTransparent = true
        w.isReleasedWhenClosed = false
        w.contentView = NSHostingView(rootView: SetupView(model: model))
        w.center()
        keep = [model, w, NotificationCenter.default.addObserver(forName: NSWindow.willCloseNotification, object: w, queue: .main) { _ in exit(0) }]
        w.makeKeyAndOrderFront(nil)
        app.activate(ignoringOtherApps: true)
        app.run()
    }

    static func granted() -> Set<SetupModel.Permission> {
        var on: Set<SetupModel.Permission> = []
        if CGPreflightScreenCaptureAccess() { on.insert(.screen) }
        if AXIsProcessTrusted() { on.insert(.accessibility) }
        if CGPreflightListenEventAccess() { on.insert(.input) }
        if AVCaptureDevice.authorizationStatus(for: .audio) == .authorized { on.insert(.microphone) }
        return on
    }

    /// macOS shows its own dialog once per permission; after a "no" only System Settings can change it, so that opens too.
    static func ask(_ p: SetupModel.Permission) {
        let pane: String
        switch p {
        case .screen: pane = "Privacy_ScreenCapture"; _ = CGRequestScreenCaptureAccess()
        case .accessibility: pane = "Privacy_Accessibility"; _ = AXIsProcessTrustedWithOptions(["AXTrustedCheckOptionPrompt": true] as CFDictionary)
        case .input: pane = "Privacy_ListenEvent"; _ = CGRequestListenEventAccess()
        case .microphone:
            pane = "Privacy_Microphone"
            if AVCaptureDevice.authorizationStatus(for: .audio) == .notDetermined { return AVCaptureDevice.requestAccess(for: .audio) { _ in } }
        }
        if let u = URL(string: "x-apple.systempreferences:com.apple.preference.security?\(pane)") { NSWorkspace.shared.open(u) }
    }

    static func start() {
        guard let script = Launcher.script else { fail("run scripts/talk.sh to start OpenDive") }
        do { try Launcher.run(script) } catch { fail("cannot start OpenDive: \(error.localizedDescription)") }
        exit(0)
    }

    /// Without an Edit menu Command-V does nothing in a text field.
    static func menu() -> NSMenu {
        let bar = NSMenu()
        for (title, items) in [
            ("OpenDive", [("Quit OpenDive", #selector(NSApplication.terminate(_:)), "q")]),
            ("Edit", [("Cut", #selector(NSText.cut(_:)), "x"), ("Copy", #selector(NSText.copy(_:)), "c"), ("Paste", #selector(NSText.paste(_:)), "v"),
                      ("Select All", #selector(NSText.selectAll(_:)), "a")]),
        ] {
            let menu = NSMenu(title: title), item = NSMenuItem()
            items.forEach { menu.addItem(withTitle: $0.0, action: $0.1, keyEquivalent: $0.2) }
            item.submenu = menu
            bar.addItem(item)
        }
        return bar
    }
}
