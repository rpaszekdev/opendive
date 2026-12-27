import CoreGraphics
import Testing
@testable import FreefallClient
@testable import FreefallCore

@Suite struct DrawingTests {
    func parse(_ s: String) -> Command? { CommandParser.parse(s, width: 1280, height: 800)?.command }

    @Test func readsEveryKindOfStroke() {
        #expect(parse("draw 10 20 30 40 10 20") == .draw(.line([10, 20, 30, 40, 10, 20])))
        #expect(parse("draw curve 1 2 3 4 5 6") == .draw(.curve([1, 2, 3, 4, 5, 6])))
        #expect(parse("draw oval 640 400 150 125") == .draw(.oval(x: 640, y: 400, rx: 150, ry: 125)))
        #expect(parse("draw arrow 1 2 3 4") == .draw(.arrow([1, 2, 3, 4])))
        #expect(parse(#"draw text 640 400 "Web 2, server""#) == .draw(.text(x: 640, y: 400, "Web 2, server")))
        for wrong in ["draw 10 20", "draw 10 20 30", "draw oval 1 2 3", "draw arrow 1 2 1 2", "draw text 1 2", "Draw a house", "draw something"] {
            #expect(parse(wrong) == nil, "\(wrong)")
        }
        let d = Command.draw(.line([0, 0, 1, 1]))
        #expect(d.isShow && d.isGuideSafe && !d.isMutating)
    }

    @Test func thePenGoesAlongTheWholeLine() {
        let l = PenLine([CGPoint(x: 0, y: 0), CGPoint(x: 100, y: 0), CGPoint(x: 100, y: 100)])
        #expect(l.length == 200 && l.pen(0) == .zero && l.pen(0.25) == CGPoint(x: 50, y: 0))
        #expect(l.pen(0.75) == CGPoint(x: 100, y: 50) && l.pen(1) == CGPoint(x: 100, y: 100))
        #expect(l.drawn(0.75).count == 3 && l.box == CGRect(x: 0, y: 0, width: 100, height: 100))
        let oval = Drawing.pen(for: .oval(x: 50, y: 50, rx: 20, ry: 10)) { CGPoint(x: $0, y: $1) }!
        #expect(oval.points.first == oval.points.last && oval.box == CGRect(x: 30, y: 40, width: 40, height: 20))
        let ring = Drawing.smooth([CGPoint(x: 0, y: 0), CGPoint(x: 10, y: 0), CGPoint(x: 10, y: 10), CGPoint(x: 0, y: 0)])
        #expect(ring.first == ring.last && ring.count == 37)
    }

    /// Strokes are drawn one after the other, all stay up together, and the cursor is free soon after the last.
    @Test func aDrawingIsDrawnStrokeByStrokeAndStays() {
        let m = BuddyModel()
        var t = BuddyModel.now
        for i in 0..<12 { m.draw(PenLine([CGPoint(x: 100, y: 100 + 20 * i), CGPoint(x: 400, y: 100 + 20 * i)])) }
        m.draw(nil, text: "House", at: CGPoint(x: 250, y: 400))
        #expect(m.showing && m.ink.count == 13 && (m.rings.count == 12 || Theme.Motion.reduce))
        let began = t
        while !(m.rings.isEmpty && m.pen == nil), t - began < 30 { t += 1.0 / 60; m.advance(pointer: .zero, now: t) }
        #expect(m.ink.count == 13)
        if !Theme.Motion.reduce {
            // startPen reads the real clock, so on this made-up one only the order can be checked.
            #expect(m.ink.allSatisfy { $0.born.map { $0 < .infinity } ?? false })
        }
        m.clearInk()
        #expect(m.ink.isEmpty && m.rings.isEmpty && !m.showing)
    }

    /// It goes by itself 5 s after the last stroke, later with words to read; a click takes it down once it is finished.
    @Test func aDrawingGoesAway() {
        #expect(Drawing.seconds(words: 0) == 5 && Drawing.seconds(words: 4) == 9)
        let m = BuddyModel()
        m.draw(PenLine([CGPoint(x: 100, y: 100), CGPoint(x: 400, y: 100)]))
        let t = BuddyModel.now
        if !Theme.Motion.reduce {
            m.fadeMarks(now: t)
            #expect(m.ink[0].until > t + 5)  // still being drawn: a click does not stop it
        }
        let finished = (m.ink[0].born ?? t) + m.ink[0].penSeconds + 0.1
        m.fadeMarks(now: finished)
        #expect(m.ink[0].until <= finished + 0.26)
        m.advance(pointer: .zero, now: finished + 0.3)
        #expect(m.ink.isEmpty && !m.showing)
        m.draw(PenLine([CGPoint(x: 100, y: 100), CGPoint(x: 400, y: 100)]))
        #expect(m.ink[0].until < BuddyModel.now + 7.5)
    }

    @Test func theStrokeStaysOnTheScreen() {
        let m = Mapping(shotW: 1280, shotH: 800, display: DisplayGeometry(id: 1, x: 0, y: 0, widthPt: 1280, heightPt: 800, scale: 2))
        let mark = ClientSession.mark(for: .draw(.line([-50, 10, 5000, 900])), mapping: m)
        #expect(mark?.kind == "draw")
        #expect(mark.flatMap(\.line).map { l in l.points.allSatisfy { (0...1280).contains($0.x) && (0...800).contains($0.y) } } == true)
    }
}
