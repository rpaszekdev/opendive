import Foundation

/// `scripts/talk.sh`, which runs OpenDive as a whole (the brain and this client), when this app
/// sits in the checkout it was built in.
enum Launcher {
    static var script: String? {
        guard Bundle.main.bundleURL.pathExtension == "app" else { return nil }
        let path = Bundle.main.bundleURL.appendingPathComponent("../../scripts/talk.sh").standardizedFileURL.path
        return FileManager.default.isExecutableFile(atPath: path) ? path : nil
    }

    /// Detached: the script stops every running client first, this one included.
    static func run(_ script: String, _ args: [String] = []) throws {
        let p = Process()
        p.executableURL = URL(fileURLWithPath: "/bin/sh")
        p.arguments = ["-c", "nohup \"$0\" \"$@\" > /dev/null 2>&1 &", script] + args
        try p.run()
        p.waitUntilExit()
    }
}
