import Foundation

/// The key a person pastes at setup: one from opendive.sh, or their own from DeepSeek.
/// Both end up in a file the shell reads (scripts/talk.sh), so nothing but these letters gets through.
public enum OpenDiveKey: Equatable, Sendable {
    case licence(String)
    case deepSeek(String)

    public init?(_ pasted: String) {
        let s = pasted.trimmingCharacters(in: .whitespacesAndNewlines)
        if s.range(of: "^od_[0-9a-f]{64}$", options: .regularExpression) != nil { self = .licence(s) }
        else if s.range(of: "^sk-[A-Za-z0-9_-]{16,200}$", options: .regularExpression) != nil { self = .deepSeek(s) }
        else { return nil }
    }

    /// The env file with this key in it. A licence comes before a DeepSeek key there, so the person's
    /// own key is left alone, and choosing the own key takes the licence out.
    public func saved(in file: String) -> String {
        switch self {
        case .licence(let k): return EnvFile.setting("OPENDIVE_LICENCE", to: k, in: file)
        case .deepSeek(let k):
            return EnvFile.setting("DEEPSEEK_API_KEY", to: k, in: EnvFile.setting("OPENDIVE_LICENCE", to: nil, in: file))
        }
    }
}

/// ~/.config/opendive/env: shell lines such as `export NAME=value`. Every other line is kept as it is.
public enum EnvFile {
    public static func value(_ name: String, in file: String) -> String? {
        file.split(separator: "\n").last { sets(name, $0) }.map {
            String($0.drop { $0 != "=" }.dropFirst()).trimmingCharacters(in: CharacterSet(charactersIn: "\"' "))
        }
    }

    public static func setting(_ name: String, to value: String?, in file: String) -> String {
        var lines = file.split(separator: "\n", omittingEmptySubsequences: false).filter { !sets(name, $0) }
        while lines.last?.isEmpty == true { lines.removeLast() }
        if let value { lines.append("export \(name)=\(value)") }
        return lines.isEmpty ? "" : lines.joined(separator: "\n") + "\n"
    }

    static func sets(_ name: String, _ line: Substring) -> Bool {
        line.range(of: "^\\s*(export\\s+)?\(name)=", options: .regularExpression) != nil
    }
}

/// What the key server says about a licence (GET /licence).
public struct Plan: Codable, Equatable, Sendable {
    public var plan: String
    public var limit: Int
    public var left: Int
    public init(plan: String, limit: Int, left: Int) { (self.plan, self.limit, self.left) = (plan, limit, left) }
    public var words: String {
        plan == "plus" ? "Plus: \(left) of about \(limit) requests left this month" : "\(left) of \(limit) free requests left"
    }
}
