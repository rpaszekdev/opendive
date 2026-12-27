import Foundation

/// An explanation told in step: what a sentence is about is drawn while it is spoken, and the next sentence
/// waits until both are done. The model writes all its lines within a second or two.
struct Telling {
    enum Kind: Equatable { case say(seconds: Double), mark(drawn: Bool), then }
    /// `then` is anything that waits for what came before it: wiping the drawings, being done.
    var steps: [(kind: Kind, run: () -> Void)] = []
    /// When the sentence being spoken is over, as far as its length tells. Nil: nothing was said yet, so nothing waits.
    var until: Double?
    /// Whether the voice is still speaking, when it can tell.
    var speaking: () -> Bool = { false }

    /// How long a sentence takes to say, or to read when there is no voice.
    // ponytail: from its length; the brain could send where each line's sound ends if a cloud voice drifts
    static func seconds(_ text: String) -> Double { 0.5 + Double(text.count) / 15 }
    /// How long what was shown stays up after the last word.
    static let lingers = 5.0
}

extension BuddyModel {
    func tell(_ kind: Telling.Kind, _ run: @escaping () -> Void) {
        telling.steps.append((kind, run))
        tellOn(now: Self.now)
    }

    /// Every frame: the next steps that are due.
    func tellOn(now t: Double) {
        func talking() -> Bool { telling.until.map { t < $0 || telling.speaking() } ?? false }
        while let next = telling.steps.first {
            if case .mark = next.kind {} else if telling.until != nil, talking() || pen != nil || !rings.isEmpty { break }
            telling.steps.removeFirst()
            if case .say(let seconds) = next.kind { telling.until = t + seconds }
            next.run()
        }
        guard telling.until != nil else { return }
        guard talking() || !telling.steps.isEmpty else { return telling.until = nil }
        guard showing else { return }
        holdUntil = max(holdUntil ?? t, t + 0.5)  // it does not run back to the pointer between two sentences
        let end = t + Telling.lingers
        func stays(_ i: Ink) -> Bool { (i.drawn || i.target != nil || i.about != nil) && !i.leaving(at: t) }
        guard ink.contains(where: { stays($0) && $0.until < end - 0.5 }) else { return }
        ink = ink.map { i in
            guard stays(i) else { return i }
            var i = i
            i.until = max(i.until, end)
            return i
        }
    }
}
