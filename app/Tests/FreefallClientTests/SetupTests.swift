import FreefallCore
import Foundation
import Testing
@testable import FreefallClient

@MainActor @Suite struct SetupTests {
    static let od = "od_" + String(repeating: "a1", count: 32), sk = "sk-0123456789abcdef0123"

    @Test func onlyWholeKeysGetThrough() {
        #expect(OpenDiveKey(" \(Self.od)\n") == .licence(Self.od))
        #expect(OpenDiveKey(Self.sk) == .deepSeek(Self.sk))
        for bad in ["", "od_123", Self.od + "; rm -rf ~", "sk-$(whoami)0123456789012345", "\(Self.sk)\nexport X=1", "hello"] { #expect(OpenDiveKey(bad) == nil, "\(bad)") }
    }

    @Test func theFileKeepsWhatElseIsInIt() {
        let file = "# mine\nexport DEEPSEEK_API_KEY=\(Self.sk)\nOPENDIVE_MODE=guide\n"
        let with = OpenDiveKey.licence(Self.od).saved(in: file)
        #expect(with == file + "export OPENDIVE_LICENCE=\(Self.od)\n")
        #expect(OpenDiveKey.licence(Self.od).saved(in: with) == with)
        #expect(EnvFile.value("OPENDIVE_LICENCE", in: with) == Self.od && EnvFile.value("MODE", in: with) == nil)
        let own = OpenDiveKey.deepSeek("sk-another0123456789").saved(in: with)
        #expect(own == "# mine\nOPENDIVE_MODE=guide\nexport DEEPSEEK_API_KEY=sk-another0123456789\n")
    }

    @Test func itIsSavedForThisUserOnly() throws {
        let dir = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString), file = dir.appendingPathComponent("opendive/env")
        defer { try? FileManager.default.removeItem(at: dir) }
        try PlusServer.save(.deepSeek(Self.sk), to: file)
        try PlusServer.save(.licence(Self.od), to: file)
        #expect(try String(contentsOf: file, encoding: .utf8) == "export DEEPSEEK_API_KEY=\(Self.sk)\nexport OPENDIVE_LICENCE=\(Self.od)\n")
        #expect(try FileManager.default.attributesOfItem(atPath: file.path)[.posixPermissions] as? Int == 0o600)
        #expect(try FileManager.default.contentsOfDirectory(atPath: file.deletingLastPathComponent().path) == ["env"])
    }

    @Test func setupOffersNoKeyThatCannotBeHad() {
        #expect(PlusServer.getKey.host == (PlusServer.open ? "opendive.sh" : "platform.deepseek.com"))
    }

    @Test func aKeyNeverGoesOutInTheClear() {
        #expect(PlusServer("http://example.com/api") == nil && PlusServer(nil) == nil && PlusServer("") == nil)
        #expect(PlusServer("https://opendive.sh/api") != nil && PlusServer("http://localhost:8790/x") != nil)
    }

    @Test func fromAKeyToTheStart() async {
        var saved: [OpenDiveKey] = [], started = 0, answer = PlusServer.Answer.badKey
        let m = SetupModel(.init(check: { _ in answer }, save: { saved.append($0) }, granted: { [.screen] }, ask: { _ in }, open: { _ in }, start: { started += 1 }))
        m.pasted = "nonsense"
        await m.connect()
        guard case .bad = m.keyState else { Issue.record("\(m.keyState)"); return }
        m.pasted = Self.od
        #expect(m.keyState == .none)  // typing again clears the message
        await m.connect()
        #expect(saved.isEmpty)
        answer = .noAnswer
        await m.connect()
        #expect(saved.isEmpty)
        answer = .plan(Plan(plan: "free", limit: 20, left: 20))
        await m.connect()
        #expect(m.keyState == .good("20 of 20 free requests left") && saved == [.licence(Self.od)] && !m.ownKey)
        for p in [SetupModel.Page.sees, .allow, .ready] { m.next(); #expect(m.page == p && started == 0) }
        m.next()
        #expect(started == 1)
    }
}
