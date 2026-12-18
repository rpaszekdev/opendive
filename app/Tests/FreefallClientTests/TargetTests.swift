import AppKit
import Foundation
import Testing
@testable import FreefallClient
@testable import FreefallCore

/// Which app gets the keys, and when a request is not sent at all.
@Suite struct TargetTests {
    @Test func keysAfterAnOpenGoToTheAppItOpened() {
        guard let finder = NSWorkspace.shared.runningApplications.first(where: { $0.bundleIdentifier == "com.apple.finder" }),
              let path = finder.bundleURL?.path else { return }  // no Finder: nothing to check here
        let e = Executor(mode: .background)
        e.resolveOpen = { _ in .app(path: path) }
        e.performOpen = { _, _ in nil }  // opens nothing
        #expect(e.open("Finder").ok)
        // No point to go by, and Finder is not in front: the keys still go to what was just opened.
        #expect(e.targetPID(at: nil) == finder.processIdentifier)
        e.newRequest()
        #expect(e.opened == nil && e.lastPID == nil)  // the next request starts from the app in front
    }

    /// Keys and text have no point of their own: the cursor goes to the middle of what has the
    /// keyboard, and stays put when it is already on it.
    @Test func theCursorGoesToWhatHasTheKeyboard() {
        let field = CGRect(x: 100, y: 200, width: 300, height: 40)
        #expect(ClientSession.landing(in: field, tip: CGPoint(x: 900, y: 600)) == CGPoint(x: 250, y: 220))
        #expect(ClientSession.landing(in: field, tip: CGPoint(x: 120, y: 210)) == nil)  // already there
        #expect(ClientSession.landing(in: nil, tip: .zero) == nil)  // macOS does not say
        #expect(Executor.keyboardFrame(pid: -1) == nil)  // no such app
    }

    /// The brain refuses a frame number it has already seen, so capture that starts again
    /// (the display slept, the screen was locked) goes on counting where it stopped.
    @MainActor @Test func captureThatStartsAgainKeepsCounting() {
        let s = ClientSession(config: SessionConfig())
        let before = ScreenCapturer(options: CaptureOptions(), clock: s.clock) { _ in }
        before.seq = 240
        s.capturer = before
        #expect(s.makeCapturer().seq == 240)
    }

    @MainActor @Test func aRequestIsNotSentWhenMacOSWouldDropWhatItDoes() {
        var cfg = SessionConfig()
        cfg.mode = .background
        let acting = ClientSession(config: cfg)
        acting.accessibility = { false }
        #expect(!acting.ready())
        acting.accessibility = { true }
        #expect(acting.ready())
        cfg.mode = .guide  // Guide only points and draws: nothing for macOS to drop
        let guide = ClientSession(config: cfg)
        guide.accessibility = { false }
        #expect(guide.ready())
    }
}
