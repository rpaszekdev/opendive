import AppKit
import SwiftUI

/// How one thing on the screen is shown: the cursor draws one ring round it, stays at the ring's edge
/// pointing in, and holds a note beside it. The rules for what is ringed and where the note goes.
enum Showing {
    /// How long rings and notes stay up after the last one is drawn.
    static let seconds = 10.0

    // MARK: What to ring

    /// The model's coordinates are often a little off, and it cannot see where a thing ends. So the ring goes
    /// round the element that is there, when that is plausibly what was meant. `asked` is the ring the
    /// model asked for, or an empty rect for a bare point.
    static func target(asked: CGRect, element: CGRect?) -> CGRect {
        guard let e = element, e.width >= 6, e.height >= 6 else { return asked }
        // Without a size: a control, a picture, a line of text, but not a page or a pane.
        // With one: not a speck in it, nor something much larger round it.
        let most = asked.isEmpty ? CGSize(width: 420, height: 260) : CGSize(width: max(asked.width * 3.5, 60), height: max(asked.height * 3.5, 60))
        guard e.width <= most.width, e.height <= most.height else { return asked }
        guard asked.isEmpty || e.width * 3 >= asked.width || e.height * 3 >= asked.height else { return asked }
        return e
    }

    /// Whether two marks are about the same thing: one's middle is in the other, and they are about as large
    /// (a button is not the toolbar it is in). A bare point has no size, so it only has to be in there.
    static func same(_ a: CGRect, _ b: CGRect) -> Bool {
        let long = [a, b].map { max($0.width, $0.height, 44) }
        guard a.isEmpty || b.isEmpty || long.max()! <= long.min()! * 3 else { return false }
        func holds(_ r: CGRect, _ p: CGPoint) -> Bool {
            r.insetBy(dx: min(-4, (r.width - 24) / 2), dy: min(-4, (r.height - 24) / 2)).contains(p)
        }
        return holds(a, CGPoint(x: b.midX, y: b.midY)) || holds(b, CGPoint(x: a.midX, y: a.midY))
    }

    // MARK: The note

    static let noteFont: CGFloat = 21
    static let notePadding = CGSize(width: 12, height: 7)
    static let noteWidth: CGFloat = 240

    static func noteSize(_ text: String) -> CGSize {
        let font = NSFont(name: Theme.Typography.handName, size: noteFont) ?? .systemFont(ofSize: noteFont)
        let r = (text as NSString).boundingRect(with: CGSize(width: noteWidth, height: .greatestFiniteMagnitude),
                                                options: [.usesLineFragmentOrigin], attributes: [.font: font])
        return CGSize(width: ceil(r.width) + 2 * notePadding.width + 2, height: ceil(r.height) + 2 * notePadding.height)
    }

    /// Where a note goes: beside the cursor resting at its ring, or else left of the ring, below or above
    /// it. On the screen, and not over another ring or note when there is a place that is not.
    static func noteFrame(_ size: CGSize, ring: CGRect, screen: CGRect, taken: [CGRect]) -> CGRect {
        let tip = HandOval.pen(in: ring, progress: 1), cursor = Theme.Buddy.size
        let area = screen.insetBy(dx: 8, dy: 8)
        // Its foot is level with the cursor's: the pill ("Working") has the place under it.
        let foot = min(max(tip.y + cursor * 0.8, area.minY + size.height), area.maxY)
        let across = min(max(ring.midX - size.width / 2, area.minX), max(area.minX, area.maxX - size.width))
        let places = [
            CGPoint(x: max(tip.x + cursor * 0.9, ring.maxX + 8), y: foot - size.height),
            CGPoint(x: ring.minX - 8 - size.width, y: min(max(ring.midY - size.height / 2, area.minY), area.maxY - size.height)),
            CGPoint(x: across, y: max(ring.maxY, tip.y + cursor) + 8),
            CGPoint(x: across, y: ring.minY - 8 - size.height),
        ].map { CGRect(origin: $0, size: size) }
        let fits = places.filter { area.contains($0) }
        return fits.first { f in !taken.contains { $0.intersects(f) } } ?? fits.first
            ?? CGRect(x: across, y: area.maxY - size.height, width: size.width, height: size.height)
    }

    /// The screen a target is on, in global points.
    static func screen(for r: CGRect) -> CGRect {
        let all = Displays.all().map { CGRect(x: $0.x, y: $0.y, width: $0.widthPt, height: $0.heightPt) }
        return all.first { $0.contains(CGPoint(x: r.midX, y: r.midY)) } ?? all.first ?? CGRect(x: 0, y: 0, width: 1440, height: 900)
    }
}

extension BuddyModel {
    /// Something is ringed, highlighted or drawn.
    var showing: Bool { ink.contains { $0.target != nil || $0.drawn } }

    /// One stroke of a drawing, or words in it (`text`, centred on `at`).
    func draw(_ line: PenLine?, text: String? = nil, at: CGPoint = .zero, clip: [CGRect]? = nil) {
        let until = Self.now + Self.ringWatchSeconds + Drawing.seconds(words: text == nil ? 0 : 1)
        var i = Ink(shape: line == nil ? "words" : "stroke", rect: line?.box ?? .zero, color: Theme.Palette.marker, until: until, text: text, clip: clip)
        if line == nil {
            let size = Showing.noteSize(text ?? "")
            i.rect = CGRect(x: at.x - size.width / 2, y: at.y - size.height / 2, width: size.width, height: size.height)
        }
        i.line = line
        draw(i)
    }

    /// Show one thing: a ring round it (`ring`, if its box is given) or a highlight, and a note. What is
    /// already marked does not get a second mark: only the note is added or replaced.
    public func show(_ target: CGRect, ring box: CGRect? = nil, highlight: Bool = false, note: String? = nil, clip: [CGRect]? = nil) {
        let text = note.map { String($0.trimmingCharacters(in: .whitespacesAndNewlines).prefix(160)) } ?? ""
        let ring: Ink
        if let up = ink.last(where: { i in i.target.map { Showing.same($0, target) } ?? false && !i.leaving(at: Self.now) }) {
            ring = up
        } else {
            var new = Ink(shape: highlight ? "highlight" : "circle", rect: highlight ? target : HandOval.fitted(box ?? HandOval.box(around: target)),
                          color: Theme.Palette.marker, until: Self.now + Showing.seconds + (highlight ? 0 : Self.ringWatchSeconds), clip: clip)
            new.target = target
            draw(new)
            if highlight, pen == nil { point(to: CGPoint(x: target.minX + target.width * 0.85, y: target.maxY + 3)) }
            guard let drawn = ink.last else { return }
            ring = drawn
        }
        guard !text.isEmpty else { return }
        ink.removeAll { $0.about == ring.id }
        let others = ink.filter { $0.id != ring.id && ($0.target != nil || $0.about != nil) }.map(\.rect)
        var n = Ink(shape: "label", rect: Showing.noteFrame(Showing.noteSize(text), ring: ring.rect, screen: Showing.screen(for: ring.rect),
                                                            taken: others), color: Theme.Palette.warm, until: ring.until, text: text)
        n.about = ring.id
        n.born = ring.born
        ink.append(n)
    }

    /// The user scrolled or clicked: what the marks are about has moved or changed, so they go. A drawing goes
    /// too, once it is finished: a hand on the trackpad does not stop it half way.
    public func fadeMarks(now t: Double = BuddyModel.now) {
        let drawing = ink.contains { $0.drawn && $0.progress(at: t) < 1 } || telling.steps.contains { $0.kind == .mark(drawn: true) }
        if !drawing { telling.steps.removeAll { $0.kind == .mark(drawn: false) } }  // the things to point at have moved
        func goes(_ i: Ink) -> Bool { i.drawn ? !drawing : i.target != nil || i.about != nil }
        guard ink.contains(where: { goes($0) && !$0.leaving(at: t) }) else { return }
        ink = ink.compactMap { i in
            guard goes(i) else { return i }
            guard i.born.map({ t >= $0 }) ?? true else { return nil }  // not drawn yet
            var i = i
            i.fade = 0.25
            i.until = min(i.until, t + 0.25)
            return i
        }
        guard !drawing else { return }
        rings = []
        letGo()
    }
}
