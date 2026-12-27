import Testing
@testable import FreefallCore

@Suite struct SpeechEndTests {
    /// Levels every 0.05 s; the times at which something happened.
    func run(_ levels: [Double]) -> [(SpeechEnd.Event, Double)] {
        var s = SpeechEnd()
        return levels.enumerated().compactMap { i, l in
            let t = Double(i) * 0.05
            let e = s.feed(level: l, at: t)
            return e == .none ? nil : (e, t)
        }
    }

    @Test func endsAfterAPauseNotBetweenWords() {
        let quiet = [Double](repeating: 0.05, count: 10), word = [Double](repeating: 0.6, count: 10)
        let gap = [Double](repeating: 0.05, count: 12)  // 0.6 s: a breath
        let out = run(quiet + word + gap + word + [Double](repeating: 0.05, count: 40))
        #expect(out.map(\.0) == [.started, .ended])
        #expect(out[1].1 - 2.05 >= 1.19 && out[1].1 - 2.05 < 1.35)
    }

    @Test func aLongerPauseCanBeAsked() {
        var s = SpeechEnd()
        s.pause = 4
        _ = s.feed(level: 0.05, at: 0)
        #expect(s.feed(level: 0.6, at: 0.1) == .started)
        #expect(s.feed(level: 0.05, at: 3.9) == .none && s.feed(level: 0.05, at: 4.2) == .ended)
    }

    @Test func silenceAndASteadyFanNeverStart() {
        #expect(run([Double](repeating: 0, count: 100)).isEmpty)
        #expect(run([Double](repeating: 0.42, count: 100)).isEmpty)
    }
}
