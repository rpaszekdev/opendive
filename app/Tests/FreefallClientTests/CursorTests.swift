import AppKit
import CoreGraphics
import Foundation
import SwiftUI
import Testing
@testable import FreefallClient

/// The cursor's look and motion, ported from the site (shoelace.js, app.js):
/// it turns its tip the way it goes, trails a short lace, squashes on a click
/// and draws a ring by hand. Offline: pure math and the model on a made-up clock.
@Suite struct CursorTests {
    func settle(_ s: inout Steering, seconds: Double = 1) {
        for _ in 0..<Int(seconds * 60) { s.advance(dt: 1.0 / 60) }
    }

    /// Drag the cursor along +x at `speed` points a second, 120 frames a second; the notch is 10 pt behind the tip.
    func drag(_ lace: inout Lace, speed: CGFloat, seconds: Double) -> (tip: CGPoint, now: Double) {
        var t = 0.0, x: CGFloat = 0
        lace.track(tip: .zero, notch: CGPoint(x: -10, y: 0), now: 0)
        for _ in 0..<Int(seconds * 120) {
            t += 1.0 / 120
            x += speed / 120
            lace.track(tip: CGPoint(x: x, y: 0), notch: CGPoint(x: x - 10, y: 0), now: t)
        }
        return (CGPoint(x: x, y: 0), t)
    }

    // MARK: Steering

    @Test func theTipLeadsTheWayItIsGoing() {
        var s = Steering()
        s.moved(to: .zero)
        s.moved(to: CGPoint(x: 50, y: 0))  // to the right
        settle(&s)
        // Turned by `tilt`, the way the artwork points (rest) is now the way it travels.
        #expect(abs(Steering.wrap(CursorGeometry.rest + s.tilt)) < 0.01)
        s.moved(to: CGPoint(x: 50, y: 80))  // then down the screen
        settle(&s)
        #expect(abs(Steering.wrap(CursorGeometry.rest + s.tilt - .pi / 2)) < 0.01)
    }

    @Test func jitterAtRestDoesNotTurnIt() {
        var s = Steering()
        s.moved(to: .zero)
        for i in 0..<200 { s.moved(to: CGPoint(x: i % 2 == 0 ? 0.8 : 0, y: 0.5)) }  // never 1.65 pt from where the bearing was taken
        settle(&s)
        #expect(s.tilt == 0)
    }

    @Test func aTurnIsEasedAndNeverFasterThanItsLimit() {
        var s = Steering()
        s.steer(CursorGeometry.rest + 3)  // nearly straight back
        var last = s.tilt, fastest = 0.0
        for _ in 0..<240 {
            s.advance(dt: 1.0 / 120)
            fastest = max(fastest, abs(s.tilt - last))
            last = s.tilt
        }
        #expect(fastest <= 0.033 * (1000.0 / 120) + 1e-9)
        #expect(abs(s.tilt - 3) < 1e-9 && s.settled)
    }

    @Test func straightBackKeepsTurningTheSameWay() {
        var s = Steering()
        s.steer(CursorGeometry.rest - 1)  // a turn to the left
        settle(&s)
        // Now a heading a hair short of straight behind: the short way round is to the right,
        // but flipping direction at the seam would make the cursor twitch.
        s.steer(CursorGeometry.rest - 1 + .pi - 0.01)
        settle(&s, seconds: 2)
        #expect(abs(s.tilt - (-1 - .pi - 0.01)) < 1e-9)
    }

    @Test func landingTurnsBackToRest() {
        var s = Steering()
        s.moved(to: .zero)
        s.moved(to: CGPoint(x: 40, y: 10))
        settle(&s)
        #expect(s.tilt != 0)
        s.steer()
        settle(&s)
        #expect(abs(Steering.wrap(s.tilt)) < 1e-9)
    }

    @Test func aLongLastStepDoesNotUndoTheLanding() {
        var s = Steering()
        s.moved(to: .zero)
        s.moved(to: CGPoint(x: 40, y: 10))
        settle(&s)
        let end = CGPoint(x: 60, y: 40)  // the last step before landing is a long one, as at the end of a ring
        s.land(at: end)
        s.moved(to: end)  // the same frame's bookkeeping
        settle(&s)
        #expect(abs(Steering.wrap(s.tilt)) < 1e-9)
    }

    @Test func theNotchSwingsRoundTheTip() {
        let tip = CGPoint(x: 100, y: 100)
        let rest = CursorGeometry.notch(tip: tip, size: 40, tilt: 0)
        #expect(abs(rest.x - 120.4) < 1e-9 && abs(rest.y - 126.4) < 1e-9)  // 51% and 66% of 40 from the tip
        let turned = CursorGeometry.notch(tip: tip, size: 40, tilt: .pi)
        #expect(abs(turned.x - 79.6) < 1e-9 && abs(turned.y - 73.6) < 1e-9)
    }

    // MARK: Tap

    @Test func aTapSquashesThenOvershootsThenRests() {
        #expect(Tap.scale(at: -0.1) == 1 && Tap.scale(at: 0) == 1 && Tap.scale(at: Tap.duration) == 1 && Tap.scale(at: 5) == 1)
        let samples = stride(from: 0.0, through: Tap.duration, by: 0.005).map { Tap.scale(at: $0) }
        let low = samples.min() ?? 1, high = samples.max() ?? 1
        #expect(abs(low - 0.81) < 0.02 && abs(high - 1.05) < 0.02)
        #expect((samples.firstIndex(of: low) ?? 0) < (samples.firstIndex(of: high) ?? 0))
    }

    // MARK: Lace

    @Test func theLaceFollowsThePathAndIsNoLongerThanAsked() {
        var lace = Lace()
        let end = drag(&lace, speed: 900, seconds: 0.4)
        let shape = lace.shape(now: end.now, notch: CGPoint(x: end.tip.x - 10, y: 0), length: 88, size: 40)
        #expect(shape.strokes.count > 4 && abs(shape.alpha - 1) < 1e-9 && shape.weight == 0.8)
        guard let first = shape.strokes.first, let last = shape.strokes.last else { return }
        #expect(abs(first.from.x - (end.tip.x - 10)) < 1e-6)  // tied to the notch
        let length = first.from.x - last.to.x
        #expect(length > 70 && length <= 88 + 1e-6)  // behind the cursor, as long as asked and no longer
        #expect(first.strength > 0.9 && last.strength < 0.35)  // thinner and fainter toward the loose end
        #expect(shape.strokes.allSatisfy { abs($0.from.y) < 1e-9 && abs($0.to.y) < 1e-9 })  // on the path it took
    }

    @Test func theLaceIsNoLongerThanTheWayTravelled() {
        var lace = Lace()
        let end = drag(&lace, speed: 600, seconds: 0.05)  // a hop of 30 pt
        let shape = lace.shape(now: end.now, notch: CGPoint(x: end.tip.x - 10, y: 0), length: 88, size: 40)
        guard let first = shape.strokes.first, let last = shape.strokes.last else {
            #expect(Bool(false))
            return
        }
        #expect(first.from.x - last.to.x <= 30 * 1.08 + 1e-6)
        // The tip stands still and only the notch swings round it (a turn on the spot): no lace at all.
        var still = Lace()
        for i in 0..<60 {
            let a = Double(i) / 10
            still.track(tip: .zero, notch: CGPoint(x: 20 * cos(a), y: 20 * sin(a)), now: Double(i) / 60)
        }
        #expect(still.shape(now: 1, notch: CGPoint(x: 20, y: 0), length: 88, size: 40).strokes.isEmpty)
    }

    @Test func theLaceFadesWhenTheCursorStops() {
        var lace = Lace()
        let end = drag(&lace, speed: 900, seconds: 0.3)
        let notch = CGPoint(x: end.tip.x - 10, y: 0)
        func alpha(after seconds: Double) -> Double {
            var l = lace
            var t = end.now
            while t < end.now + seconds {
                t += 1.0 / 120
                l.track(tip: end.tip, notch: notch, now: t)
            }
            return l.shape(now: t, notch: notch, length: 88, size: 40).alpha
        }
        #expect(alpha(after: 0.03) > 0.99)
        #expect(alpha(after: 0.15) > 0.2 && alpha(after: 0.15) < 0.8)
        #expect(alpha(after: 0.3) == 0)  // gone 275 ms after the last movement
    }

    // MARK: The ring

    @Test func theRingGoesOnceRoundAndABitInsideItsBox() {
        let box = CGRect(x: 100, y: 200, width: 160, height: 60)
        let line = HandOval.stroke(in: box, progress: 1)
        #expect(line.count == 145)
        #expect(line.allSatisfy { box.contains($0) })
        // It starts at the right-hand side and goes down the screen first.
        #expect(line[0].x > box.midX + 60 && line[10].y > line[0].y)
        // Half the time is half the line, and the pen is at its end.
        let half = HandOval.stroke(in: box, progress: 0.5)
        #expect(half.count == 73 && half.last == HandOval.pen(in: box, progress: 0.5))
        #expect(HandOval.stroke(in: box, progress: 0).count == 2)
        #expect(HandOval.eased(0) == 0 && abs(HandOval.eased(1) - 1) < 1e-12 && HandOval.eased(7) == HandOval.eased(1))
    }

    @Test func aSmallRingIsGrownAboutItsMiddle() {
        #expect(HandOval.fitted(CGRect(x: 90, y: 90, width: 20, height: 20)) == CGRect(x: 72, y: 78, width: 56, height: 44))
        let big = CGRect(x: 0, y: 0, width: 300, height: 80)
        #expect(HandOval.fitted(big) == big && HandOval.box(around: big) == CGRect(x: -17, y: -12, width: 334, height: 104))
    }

    // MARK: The model, on a made-up clock

    @Test func theSpriteDecodes() {
        let rep = CursorSprite.image.representations.first
        #expect(rep?.pixelsWide == CursorSprite.pixels && rep?.pixelsHigh == CursorSprite.pixels)
    }

    @Test func aClickSquashesOnLandingAndPointingDoesNot() {
        guard !Theme.Motion.reduce else { return }
        let m = BuddyModel()
        m.followPointer = false
        let target = CGPoint(x: m.pose.tip.x + 300, y: m.pose.tip.y + 40)
        var t = BuddyModel.now
        /// Runs the clock for 2.5 s: the smallest scale seen, the most it turned, whether a lace showed.
        func run() -> (smallest: Double, turned: Double, laced: Bool) {
            var smallest = 1.0, turned = 0.0, laced = false
            for _ in 0..<150 {
                t += 1.0 / 60
                m.advance(pointer: .zero, now: t)
                smallest = min(smallest, m.pose.scale)
                turned = max(turned, abs(Steering.wrap(m.pose.tilt)))
                laced = laced || !m.pose.lace.strokes.isEmpty
            }
            return (smallest, turned, laced)
        }
        m.fly(to: target)
        let click = run()
        #expect(abs(m.pose.tip.x - target.x) < 0.01 && abs(m.pose.tip.y - target.y) < 0.01)
        #expect(click.smallest < 0.85)  // the squash
        #expect(click.turned > 0.5 && click.laced)  // it turned into the flight and trailed its lace
        #expect(abs(Steering.wrap(m.pose.tilt)) < 0.01 && m.pose.lace.strokes.isEmpty && m.pose.scale == 1)  // and came to rest
        m.point(to: CGPoint(x: target.x - 200, y: target.y))
        #expect(run().smallest >= 1)  // pointing only shows: no squash
    }

    @Test func theCursorDrawsTheRingItself() {
        guard !Theme.Motion.reduce else { return }
        let m = BuddyModel()
        m.followPointer = false
        let box = CGRect(x: m.pose.tip.x + 200, y: m.pose.tip.y - 30, width: 160, height: 60)
        m.draw(.init(shape: "circle", rect: box, color: .yellow, until: BuddyModel.now + 6))
        guard let ink = m.ink.first, let born = ink.born else {
            #expect(Bool(false))
            return
        }
        #expect(ink.progress(at: born) == 0 && ink.progress(at: born + HandOval.duration + 0.001) == 1)
        var t = BuddyModel.now
        while t < born + HandOval.duration / 2 {
            t += 1.0 / 60
            m.advance(pointer: .zero, now: t)
        }
        let pen = HandOval.pen(in: box, progress: (t - born) / HandOval.duration)
        #expect(abs(m.pose.tip.x - pen.x) < 1e-6 && abs(m.pose.tip.y - pen.y) < 1e-6)  // the tip is the pen
        #expect(m.pose.scale < 0.85)  // smaller while it draws, so the ring stays clear
        while t < born + HandOval.duration + 0.6 {
            t += 1.0 / 60
            m.advance(pointer: .zero, now: t)
        }
        #expect(m.pen == nil && abs(m.pose.scale - 1) < 0.01)
        #expect(abs(Steering.wrap(m.pose.tilt)) < 0.01)  // back at rest by its ring, not left turned along the line's tail
        m.clearInk()
        #expect(m.ink.isEmpty)
    }

    @Test func aBriefRingIsShownWhole() {
        let m = BuddyModel()
        m.followPointer = false
        let at = m.pose.tip
        // The live agent's "found it" mark lasts 0.9 s: less than the flight and the pen need.
        m.draw(.init(shape: "circle", rect: CGRect(x: at.x + 300, y: at.y, width: 28, height: 28), color: .yellow, until: BuddyModel.now + 0.9))
        guard let ink = m.ink.first else {
            #expect(Bool(false))
            return
        }
        #expect(ink.born == nil && ink.progress(at: BuddyModel.now) == 1)  // whole at once
        #expect(m.pen == nil && m.holdUntil == nil)
        m.advance(pointer: .zero, now: BuddyModel.now + 0.2)
        #expect(m.pose.tip == at)  // and the cursor stays where it is
    }

    /// Between requests nothing follows the pointer; the cursor comes back for work and goes again after it.
    @Test func hidesWhenThereIsNothingToDo() {
        let m = BuddyModel()
        m.hidesAtRest = true
        var t = BuddyModel.now
        func run(_ seconds: Double) { let end = t + seconds; while t < end { t += 1.0 / 60; m.advance(pointer: .zero, now: t) } }
        run(2)
        #expect(m.presence == 0 && m.asleep)
        let still = m.pose
        run(1)
        #expect(m.pose == still)  // asleep: nothing is redrawn
        m.setLabel("Working", detail: "Pressing Search")
        run(1)
        #expect(m.presence == 1 && !m.asleep)
        m.setLabel("Idle")
        run(5)
        #expect(m.presence == 0)
        m.hidesAtRest = false
        run(1)
        #expect(m.presence == 1)
    }
}
