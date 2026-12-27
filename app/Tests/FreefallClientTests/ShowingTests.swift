import CoreGraphics
import Testing
import FreefallCore
@testable import FreefallClient

/// One thing shown = one mark, with the cursor at its edge and at most one note.
@Suite struct ShowingTests {
    let screen = CGRect(x: 0, y: 0, width: 1440, height: 900)

    @Test func theRingGoesRoundTheElementWhenItIsPlausiblyWhatWasMeant() {
        let photo = CGRect(x: 60, y: 355, width: 100, height: 70)
        let off = CGRect(x: 42, y: 357, width: 56, height: 56)  // the airplanes: aimed at 70,385, the photo's middle is 110,390
        #expect(Showing.target(asked: off, element: photo) == photo)
        let bare = CGRect(x: 70, y: 385, width: 0, height: 0)
        #expect(Showing.target(asked: bare, element: photo) == photo)
        #expect(Showing.target(asked: bare, element: nil) == bare)
        #expect(Showing.target(asked: bare, element: screen) == bare)  // the page, not the thing
        #expect(Showing.target(asked: off, element: CGRect(x: 0, y: 100, width: 900, height: 700)) == off)
        let wide = CGRect(x: 100, y: 100, width: 300, height: 200)
        #expect(Showing.target(asked: wide, element: CGRect(x: 240, y: 190, width: 20, height: 12)) == wide)  // a speck in it
    }

    @Test func aMarkOnTheSameThingIsKnownAndANeighbourIsNot() {
        let bold = CGRect(x: 40, y: 24, width: 24, height: 24), italic = CGRect(x: 66, y: 24, width: 24, height: 24)
        #expect(Showing.same(bold, bold) && !Showing.same(bold, italic))
        #expect(Showing.same(CGRect(x: 42, y: 357, width: 56, height: 56), CGRect(x: 70, y: 385, width: 0, height: 0)))
        #expect(!Showing.same(CGRect(x: 0, y: 20, width: 400, height: 32), CGRect(x: 188, y: 24, width: 24, height: 24)))  // a button in a toolbar
    }

    @Test func aSecondMarkOnTheSameThingOnlyChangesTheNote() {
        let m = BuddyModel(), thing = CGRect(x: 500, y: 300, width: 100, height: 70)
        m.show(thing)
        m.show(CGRect(x: 545, y: 330, width: 0, height: 0), note: "Airplanes")  // `circle`, then `point` at it
        #expect(m.ink.map(\.shape) == ["circle", "label"])
        m.show(thing, highlight: true, note: "Airplanes on Wikipedia")
        #expect(m.ink.map(\.shape) == ["circle", "label"] && m.ink[1].text == "Airplanes on Wikipedia")
        #expect(!m.ink[0].rect.intersects(m.ink[1].rect))
        m.show(CGRect(x: 900, y: 300, width: 40, height: 40))
        #expect(m.ink.filter { $0.shape == "circle" }.count == 2)
    }

    @Test func notesStayOnTheScreenAndOffOtherMarks() {
        let size = CGSize(width: 220, height: 40)
        for x in stride(from: 0.0, through: 1400, by: 100) {
            for y in stride(from: 0.0, through: 860, by: 86) {
                let ring = HandOval.fitted(HandOval.box(around: CGRect(x: x, y: y, width: 40, height: 24)))
                let f = Showing.noteFrame(size, ring: ring, screen: screen, taken: [])
                #expect(screen.contains(f) && !f.intersects(ring.insetBy(dx: 4, dy: 4)), "\(x) \(y) \(f)")
            }
        }
        let ring = CGRect(x: 600, y: 400, width: 80, height: 50)
        let first = Showing.noteFrame(size, ring: ring, screen: screen, taken: [])
        #expect(first.minX > ring.maxX)
        #expect(!Showing.noteFrame(size, ring: ring, screen: screen, taken: [first]).intersects(first))
    }

    @Test func severalThingsAreDrawnOneAfterTheOther() {
        guard !Theme.Motion.reduce else { return }
        let m = BuddyModel()
        m.followPointer = false
        let things = (0..<3).map { CGRect(x: 200 + 300 * Double($0), y: 300, width: 60, height: 24) }
        for (i, r) in things.enumerated() { m.show(r, note: "\(i + 1)") }
        func rings() -> [BuddyModel.Ink] { m.ink.filter { $0.shape == "circle" } }
        #expect(rings().map { $0.born == .infinity } == [false, true, true])
        // The clock is the machine's own here: a waiting ring starts when the one before it is finished.
        var t = BuddyModel.now
        while rings().contains(where: { $0.born == .infinity }), t < BuddyModel.now + 12 {
            t += 1.0 / 60
            m.advance(pointer: .zero, now: t)
        }
        #expect(m.rings.isEmpty && rings().count == 3 && m.ink.count == 6)
        let ends = m.ink.map(\.until)
        #expect(m.holdUntil != nil && ends.max()! - ends.min()! < 0.5)  // they go together
    }

    @Test func marksGoWhenTheUserScrollsAndTheAgentsOwnInputLeavesThem() {
        let m = BuddyModel()
        m.show(CGRect(x: 500, y: 300, width: 100, height: 70), note: "here")
        let tap = UserInputTap(clock: SessionClock())
        tap.onMoved = { m.fadeMarks() }
        tap.handle(ObservedInput(kind: .scroll, keyCode: nil, userData: Freefall.eventTag, time: 1))
        tap.handle(ObservedInput(kind: .mouseMove, keyCode: nil, userData: 0, time: 1, x: 5, y: 5))
        #expect(m.showing && m.holdUntil != nil)
        tap.handle(ObservedInput(kind: .scroll, keyCode: nil, userData: 0, time: 2))
        m.advance(pointer: .zero, now: BuddyModel.now + 0.3)
        #expect(!m.showing && m.ink.isEmpty && m.holdUntil == nil)
    }

    @Test func aWideRingClearsTheEndsOfItsTarget() {
        let line = CGRect(x: 100, y: 200, width: 300, height: 18)
        let ring = HandOval.stroke(in: HandOval.fitted(HandOval.box(around: line)), progress: 1)
        #expect(!ring.contains { line.insetBy(dx: 2, dy: 2).contains($0) })
    }

    // MARK: Voice

    func event(_ type: String, _ data: JSONValue) -> Envelope { Envelope(type: type, ts: 0, data: data) }

    @MainActor @Test func aLineTheBrainSpeaksIsNotSpokenTwice() {
        let s = ClientSession(config: SessionConfig()), fake = FakeSpeech()
        s.speaker = fake
        s.handle(event(EventType.say, ["text": "Hello", "voiced": true]))
        #expect(fake.spoken.isEmpty)
        s.handle(event(EventType.voiceFailed, ["text": "Hello"]))
        s.handle(event(EventType.say, ["text": "Again"]))
        #expect(fake.spoken == ["Hello", "Again"])
    }
}
