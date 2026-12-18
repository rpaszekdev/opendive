import Carbon
import FreefallClient
import FreefallCore
import Foundation

/// `connect --talk`: push to talk, as in the app. Hold ⌃Space, speak, let go:
/// the brain hears the request and starts on it.
enum Talk {
    static var keep: [AnyObject] = []

    static func start(session s: ClientSession, overlay: OverlayController?, log: @escaping (String) -> Void) {
        let mic = MicStreamer()
        var seq: UInt32 = 0
        mic.onLevel = { level in DispatchQueue.main.async { overlay?.model.setMicLevel(level) } }
        mic.onChunk = { chunk in
            seq &+= 1
            s.sendAudio(chunk, seq: seq)
        }
        let key = Hotkey(keyCode: UInt32(kVK_Space), modifiers: UInt32(controlKey), down: {
            s.stopSpeaking()  // the talk shortcut silences it at once
            guard !mic.running, s.ready() else { return }
            s.resumeInput()
            do {
                try mic.start()
                overlay?.model.set(state: .listening)
                log("listening: let go of ⌃Space to send")
            } catch {
                overlay?.model.showError("Microphone unavailable")
                log("microphone unavailable: \(error.localizedDescription)")
            }
        }, up: {
            guard mic.running else { return }
            mic.stop()
            s.endAudio()
            overlay?.model.set(state: .thinking)
            log("sent what you said")
        })
        guard key.registered else { fail("⌃Space is taken by another app, so push to talk cannot start (free it in System Settings, Keyboard Shortcuts)") }
        keep = [mic, key]
        log("talk: hold ⌃Space and speak, let go to send (microphone: \(MicStreamer.permission == .authorized ? "allowed" : "macOS will ask"))")
    }
}
