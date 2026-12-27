import FreefallCore
import Foundation

/// The key server and the env file, for setup and the box.
public struct PlusServer: Sendable {
    public static let account = URL(string: "https://opendive.sh/account/")!
    /// False until that page is up: setup then asks for your own DeepSeek key. An OpenDive key still works.
    public static let open = false
    public static let getKey = open ? account : URL(string: "https://platform.deepseek.com/api_keys")!
    let url: URL

    /// https, or this Mac.
    public init?(_ text: String?) {
        guard let text, let u = URL(string: text), let host = u.host, u.scheme == "https" || ["localhost", "127.0.0.1"].contains(host) else { return nil }
        url = u
    }

    public enum Answer: Equatable, Sendable { case plan(Plan), badKey, noAnswer }

    public func check(_ licence: String) async -> Answer {
        var r = URLRequest(url: url.appendingPathComponent("licence"), timeoutInterval: 10)
        r.setValue("Bearer \(licence)", forHTTPHeaderField: "Authorization")
        guard let (data, res) = try? await URLSession.shared.data(for: r), let code = (res as? HTTPURLResponse)?.statusCode else { return .noAnswer }
        if code == 401 { return .badKey }
        guard code == 200, let p = try? JSONDecoder().decode(Plan.self, from: data) else { return .noAnswer }
        return .plan(p)
    }

    // MARK: the env file

    public static var file: URL {
        let base = ProcessInfo.processInfo.environment["XDG_CONFIG_HOME"].map { URL(fileURLWithPath: $0) }
            ?? FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent(".config")
        return base.appendingPathComponent("opendive/env")
    }

    public static var licence: String? {
        (try? String(contentsOf: file, encoding: .utf8)).flatMap { EnvFile.value("OPENDIVE_LICENCE", in: $0) }
    }

    /// Readable by this user only, and never half written.
    public static func save(_ key: OpenDiveKey, to file: URL = file) throws {
        let target = file.resolvingSymlinksInPath(), fm = FileManager.default
        try fm.createDirectory(at: target.deletingLastPathComponent(), withIntermediateDirectories: true)
        // A file that is there but cannot be read is not an empty one: stop, or its other lines would be lost.
        let old = fm.fileExists(atPath: target.path) ? try String(contentsOf: target, encoding: .utf8) : ""
        let new = target.appendingPathExtension("new")
        try? fm.removeItem(at: new)
        guard fm.createFile(atPath: new.path, contents: Data(key.saved(in: old).utf8), attributes: [.posixPermissions: 0o600]) else {
            throw CocoaError(.fileWriteUnknown)
        }
        guard rename(new.path, target.path) == 0 else { throw CocoaError(.fileWriteUnknown) }
    }
}
