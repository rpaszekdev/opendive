import AppKit
import Combine
import QuartzCore
import SwiftUI

/// State of the companion and everything around it (label pill, bubble,
/// confirmation pill, ink). Positions are Quartz global points. Advanced at
/// 60 Hz by `OverlayController`; views read `pose` and the published fields.
public final class BuddyModel: ObservableObject {
    public struct Pose: Equatable {
        public var tip: CGPoint = .zero
        /// Radians about the tip: the cursor turns so its tip leads the way it is going.
        public var tilt: Double = 0
        public var scale: Double = 1
        public var breath: Double = 0  // 0...1
        /// The shoelace behind the cursor, in global points.
        public var lace = LaceShape.none
        public var shake: CGFloat = 0
        public var time: Double = 0
    }

    public struct Bubble: Equatable {
        public enum Style: Equatable { case transcript, say }
        public var text: String
        public var style: Style
        public var start: Double
        /// Characters visible at `time` (type-on 22 ms per char, capped 0.9 s).
        public func visible(at time: Double) -> Int {
            guard style == .say else { return text.count }
            let per = min(0.022, 0.9 / Double(max(1, text.count)))
            return min(text.count, max(0, Int((time - start) / per)))
        }
        public func expired(at time: Double) -> Bool {
            guard style == .say else { return false }
            let typed = min(0.9, 0.022 * Double(text.count))
            let words = Double(text.split(separator: " ").count)
            return time > start + typed + 3 + 0.04 * words + Theme.Duration.slow
        }
        public func opacity(at time: Double) -> Double {
            guard style == .say else { return 1 }
            let typed = min(0.9, 0.022 * Double(text.count))
            let words = Double(text.split(separator: " ").count)
            let fadeStart = start + max(typed + 3 + 0.04 * words, Telling.seconds(text) + 0.6)  // not before it is said
            return time < fadeStart ? 1 : max(0, 1 - (time - fadeStart) / Theme.Duration.slow)
        }
    }

    public struct Confirm: Equatable {
        public var id: String
        public var summary: String
        public var total: Double
        public var start: Double
        public var pausedFor: Double = 0
        public var hoverStart: Double?
        public func remaining(at time: Double) -> Double {
            let paused = pausedFor + (hoverStart.map { time - $0 } ?? 0)
            return max(0, total - (time - start - paused))
        }
    }

    /// A drawing on the overlay. Shapes: circle (the hand-drawn ring), rect
    /// (inspect), highlight, arrow (from `rect.origin` to `end`), label
    /// (a note that fills `rect`), text. Fades out over its last `fade` seconds.
    public struct Ink: Identifiable, Equatable {
        public var id = UUID()
        public var shape: String
        public var rect: CGRect  // global points
        public var color: Color
        public var until: Double
        public var text: String?
        /// Arrow head, global points.
        public var end: CGPoint?
        /// Draw only inside these rects (the target app's windows, global
        /// points); nil draws anywhere.
        public var clip: [CGRect]?
        public var fade: Double = 0.8
        /// When the cursor starts to draw it; nil is drawn whole at once. `.infinity`: another ring is drawn first.
        public var born: Double?
        /// A ring: what it is round. A note: the ring it belongs to.
        var target: CGRect?
        var about: UUID?
        /// A stroke of a drawing: the line the pen follows.
        var line: PenLine?
        /// Part of a drawing: a stroke, or the words in it.
        var drawn: Bool { line != nil || shape == "words" }
        /// How long the pen takes over it.
        var penSeconds: Double { line?.seconds ?? (shape == "words" ? 0.25 : HandOval.duration) }

        func pen(_ u: Double) -> CGPoint {
            if let line { return line.pen(u) }
            return shape == "words" ? CGPoint(x: rect.minX + rect.width * u, y: rect.maxY) : HandOval.pen(in: rect, progress: u)
        }

        public init(shape: String, rect: CGRect, color: Color, until: Double, text: String? = nil, end: CGPoint? = nil,
                    clip: [CGRect]? = nil, fade: Double = 0.8)
        {
            self.shape = shape
            self.rect = rect
            self.color = color
            self.until = until
            self.text = text
            self.end = end
            self.clip = clip
            self.fade = fade
        }

        public func opacity(at t: Double) -> Double {
            guard fade > 0 else { return t < until ? 1 : 0 }
            return max(0, min(1, (until - t) / fade))
        }

        func leaving(at t: Double) -> Bool { until - t <= fade }

        /// How much of it is drawn at `t`, 0...1.
        public func progress(at t: Double) -> Double {
            guard let born else { return 1 }
            return min(max((t - born) / penSeconds, 0), 1)
        }
    }

    /// How long arrows, highlights and points stay up (seconds), fading at the end.
    public static let guideInkSeconds = Showing.seconds

    @Published public var state: BuddyState = .idle
    @Published public var labelText: String = ""
    @Published public private(set) var pose = Pose()
    @Published public var bubble: Bubble?
    @Published public var confirm: Confirm?
    @Published public var micLevel: Double = 0
    @Published public var ink: [Ink] = []
    @Published public var visible = true
    /// The microphone is open for a request. The brain also calls its idle state "Listening".
    public var micOpen = false
    @Published public private(set) var burstStart: Double?

    public var followPointer = true
    /// The cursor is there only while it has something to do or to show; between requests nothing follows the pointer.
    public var hidesAtRest = false
    /// 0 (gone) ... 1 (there). Its marks and drawings do not depend on it.
    @Published public private(set) var presence = 1.0
    static let lingerSeconds = 0.8
    var lastBusy = -Double.infinity
    var asleep = false
    /// Global frame of the visible pill (for click routing), set by the view.
    public var pillRect: CGRect?
    public var onStop: (() -> Void)?
    public var onConfirm: ((String, Bool) -> Void)?

    var flight: Flight?
    /// Whether the cursor squashes when this flight lands: it does for a click, not for pointing.
    var tapOnLanding = true
    var tapAt: Double?
    /// The ring or stroke being drawn: the cursor rides the pen from `start` on.
    var pen: (ink: Ink, start: Double)?
    /// Rings and strokes waiting for the cursor to finish the one it is drawing.
    var rings: [UUID] = []
    var telling = Telling()
    var penScale = 1.0
    var steering = Steering()
    var lace = Lace()
    var landing: [(Double, () -> Void)] = []
    var velocity = CGPoint.zero
    var lastAdvance: Double = 0
    var lastStateChange: Double = 0
    var errorStart: Double?
    var stateReset: Double?
    var rawLevel: Double = 0

    public init() {
        let p = Displays.pointer
        pose.tip = CGPoint(x: p.x + Theme.Buddy.restOffset.width, y: p.y + Theme.Buddy.restOffset.height)
    }

    public static var now: Double { CACurrentMediaTime() }

    // MARK: - Commands from the session

    public func setLabel(_ label: String, detail: String? = nil) {
        let s = BuddyState(label: label)
        set(state: s, text: s == .working ? String((detail ?? label).prefix(28)) : (s == .idle ? "" : label))
    }

    public func set(state s: BuddyState, text: String? = nil) {
        let changed = s != state
        state = s
        labelText = text ?? s.word
        if changed {
            lastStateChange = Self.now
            Announcer.shared.announce("Freefall is \(labelText.isEmpty ? "idle" : labelText)")
        }
        errorStart = s == .error ? Self.now : nil
        if s == .done { burstStart = Self.now }
        stateReset = (s == .error || s == .done) ? Self.now + 4 : nil
        if s != .waiting, let c = confirm {
            // Never drop a pending confirmation silently: the brain is blocked
            // on the reply. Leaving the waiting state answers no.
            confirm = nil
            onConfirm?(c.id, false)
        }
    }

    public func showError(_ text: String) { set(state: .error, text: String(text.prefix(40))) }

    public func say(_ text: String) { bubble = Bubble(text: text, style: .say, start: Self.now) }
    public func transcript(_ text: String) { bubble = Bubble(text: text, style: .transcript, start: Self.now) }

    public func requestConfirm(id: String, summary: String, countdown: Double) {
        confirm = Confirm(id: id, summary: summary, total: max(1, countdown), start: Self.now)
        set(state: .waiting, text: "Waiting for you")
        Announcer.shared.announce("Freefall wants to \(summary.lowercased()) in \(Int(countdown)) seconds", high: true)
    }

    public func answerConfirm(_ approved: Bool) {
        guard let c = confirm else { return }
        confirm = nil
        onConfirm?(c.id, approved)
        set(state: approved ? .working : .idle)
    }

    public func hoverConfirm(_ inside: Bool) {
        guard var c = confirm else { return }
        let t = Self.now
        if inside, c.hoverStart == nil { c.hoverStart = t }
        if !inside, let h = c.hoverStart { c.pausedFor += t - h; c.hoverStart = nil }
        confirm = c
    }

    public func setMicLevel(_ level: Double) { rawLevel = min(1, max(0, level)) }

    public func draw(_ i: Ink) {
        var i = i
        if i.shape == "circle" || i.drawn {
            if !i.drawn { i.rect = HandOval.fitted(i.rect) }
            // The cursor draws the ring itself when the ring lasts long enough to watch: it flies to where the
            // line starts, then rides the pen. A brief ring (a 0.9 s "found it" mark) is shown whole instead,
            // or it would fade before the pen got round.
            if i.drawn || i.until - Self.now >= Self.ringWatchSeconds + i.fade {
                if pen != nil {  // one at a time: it finishes the ring it is on
                    i.born = .infinity
                    rings.append(i.id)
                } else {
                    i.born = startPen(i)
                    holdUntil = i.drawn ? Self.handsOff(i, born: i.born) : i.until  // it stays by its ring until the ring goes
                }
            }
        }
        ink.append(i)
        if ink.count > 120 { ink.removeFirst(ink.count - 120) }
    }

    /// Send the cursor off to draw a ring or a stroke. When it starts, or nil with Reduce Motion: it is there, and the line too, at once.
    private func startPen(_ i: Ink, hop: Bool = false) -> Double? {
        let from = pose.tip, to = i.pen(0)
        fly(to: to, tap: false)
        guard !Theme.Motion.reduce else { return nil }
        if hop { flight?.duration = Drawing.hop(hypot(to.x - from.x, to.y - from.y)) }
        let start = Self.now + (flight?.duration ?? 0)
        pen = (i, start)
        return start
    }

    /// After the last stroke the cursor stays a moment, then goes back to the pointer: a drawing stays up on its own.
    private static func handsOff(_ i: Ink, born: Double?) -> Double { (born ?? now) + i.penSeconds + 0.8 }

    /// The next waiting ring or stroke. All rings and their notes, or the whole drawing, stay until this one has been up as long as they were to be.
    private func nextRing() {
        guard !rings.isEmpty else { return }
        let id = rings.removeFirst()
        guard let next = ink.first(where: { $0.id == id }) else { return }
        let born = startPen(next, hop: next.drawn)
        let until = (born ?? Self.now) + next.penSeconds + (next.drawn ? Drawing.seconds(words: ink.filter { $0.shape == "words" }.count) : Showing.seconds)
        ink = ink.map { i in
            guard next.drawn ? i.drawn : (i.target != nil || i.about != nil) else { return i }
            var i = i
            if i.id == id || i.about == id { i.born = born }
            i.until = max(i.until, until)
            return i
        }
        holdUntil = next.drawn ? Self.handsOff(next, born: born) : until
    }

    /// The cursor goes back to following the pointer.
    func letGo() {
        holdUntil = nil
        pen = nil
        velocity = .zero  // it starts after the pointer from rest, not with the speed it had before it was held
    }

    /// The longest the cursor needs to reach a ring and draw it.
    static let ringWatchSeconds = Theme.Buddy.flightDuration(.greatestFiniteMagnitude) + HandOval.duration

    /// Esc, and a new request: every drawing goes at once, and what was still to be told.
    public func clearInk() {
        telling = Telling()
        wipe()
    }

    /// `clear`: the drawings go, and the explanation goes on.
    func wipe() {
        if !ink.isEmpty { ink.removeAll() }
        rings = []
        letGo()
    }

    /// While set and in the future, the companion stays where it landed
    /// instead of following the pointer (a Guide point).
    public internal(set) var holdUntil: Double?

    /// Guide: fly to a target and stay there for `hold` seconds. The user's
    /// real pointer never moves: only the overlay does.
    public func point(to target: CGPoint, hold: Double = BuddyModel.guideInkSeconds) {
        fly(to: target, tap: false)
        holdUntil = Self.now + hold + (flight?.duration ?? 0)
    }

    /// Fly the tip to a global point; `then` runs 50 ms after landing (the
    /// click). `tap` is the squash on landing: yes for a click, no for pointing.
    public func fly(to target: CGPoint, tap: Bool = true, then: (() -> Void)? = nil) {
        if asleep { wake(by: Displays.pointer) }
        let t = Self.now
        holdUntil = nil
        pen = nil
        velocity = .zero
        tapOnLanding = tap
        if Theme.Motion.reduce {
            pose.tip = target
            flight = nil
            if let then { landing.append((t + 0.15, then)) }
            return
        }
        flight = Flight.plan(from: pose.tip, to: target, at: t)
        if let then, let f = flight { landing.append((f.startTime + f.duration + 0.05, then)) }
    }

    /// Async variant for the executor: returns once the Drop has landed.
    public func flyAndLand(to target: CGPoint) async {
        await withCheckedContinuation { (c: CheckedContinuation<Void, Never>) in
            DispatchQueue.main.async { self.fly(to: target) { c.resume() } }
        }
    }

    // MARK: - Frame step

    /// Whether the cursor has a reason to be on the screen.
    func busy(at t: Double) -> Bool {
        if flight != nil || pen != nil || !rings.isEmpty || telling.until != nil || bubble != nil || confirm != nil { return true }
        if let h = holdUntil, t < h { return true }
        return state == .paused ? t - lastStateChange < 4 : state != .idle
    }

    /// It comes back beside the pointer, not where it was last seen.
    private func wake(by pointer: CGPoint) {
        asleep = false
        velocity = .zero
        lace.clear()
        steering = Steering()
        pose.tip = CGPoint(x: pointer.x + Theme.Buddy.restOffset.width, y: pointer.y + Theme.Buddy.restOffset.height)
    }

    private func advancePresence(now t: Double, dt: Double) {
        if !hidesAtRest || busy(at: t) { lastBusy = t }
        let goal = t - lastBusy < Self.lingerSeconds ? 1.0 : 0
        guard presence != goal else { return }
        let p = presence + (goal - presence) * (1 - exp(-dt / 0.09))
        presence = Theme.Motion.reduce || abs(goal - p) < 0.02 ? goal : p
    }

    public func advance(pointer: CGPoint, now t: Double = BuddyModel.now) {
        let dt = lastAdvance == 0 ? 1.0 / 60 : min(0.05, t - lastAdvance)
        lastAdvance = t
        tellOn(now: t)
        advancePresence(now: t, dt: dt)
        if presence == 0, landing.isEmpty, !ink.contains(where: { $0.progress(at: t) < 1 || $0.leaving(at: t) }) {
            asleep = true  // nothing moves (a finished drawing may be up): publish nothing, so nothing is redrawn
            return
        }
        if asleep { wake(by: pointer) }
        var p = pose
        p.time = t
        // mic level: 40 ms attack, 180 ms release
        let tau = rawLevel > micLevel ? 0.04 : 0.18
        let lv = micLevel + (rawLevel - micLevel) * (1 - exp(-dt / tau))
        if abs(lv - micLevel) > 0.002 { micLevel = lv }

        var base = 1.0  // the flight's own swell; the tap and the pen scale it further below
        var riding = false
        if let f = flight {
            let pz = f.pose(at: t)  // its tilt is not used: the heading comes from the movement itself
            p.tip = pz.point
            base = pz.scale
            if f.finished(at: t) {
                flight = nil
                base = 1
                steering.land(at: p.tip)  // landed: turn back to rest, tip on the target
                if tapOnLanding { tapAt = t }
            }
        } else if let job = pen, t >= job.start {
            let u = (t - job.start) / job.ink.penSeconds
            p.tip = job.ink.pen(min(u, 1))
            riding = u < 1
            if !riding {
                pen = nil
                steering.land(at: p.tip)
            }
        } else if followPointer && state != .working && state != .waiting && !(holdUntil.map { t < $0 } ?? false) {
            // Critically-damped-ish spring toward pointer + rest offset.
            let target = CGPoint(x: pointer.x + Theme.Buddy.restOffset.width, y: pointer.y + Theme.Buddy.restOffset.height)
            let k = 120.0, damp = 2 * sqrt(k) * 0.72
            let ax = k * (target.x - p.tip.x) - damp * velocity.x
            let ay = k * (target.y - p.tip.y) - damp * velocity.y
            velocity = CGPoint(x: velocity.x + ax * dt, y: velocity.y + ay * dt)
            p.tip = CGPoint(x: p.tip.x + velocity.x * dt, y: p.tip.y + velocity.y * dt)
        }
        if Theme.Motion.reduce {  // no turning, no lace, no squash
            steering = Steering()
            lace.clear()
            p.tilt = 0
            p.lace = .none
            p.scale = 1
        } else {
            steering.moved(to: p.tip)
            steering.advance(dt: dt)
            p.tilt = steering.tilt
            let size = Double(Theme.Buddy.size)
            let notch = CursorGeometry.notch(tip: p.tip, size: Theme.Buddy.size, tilt: p.tilt)
            lace.track(tip: p.tip, notch: notch, now: t)
            p.lace = lace.shape(now: t, notch: notch, length: riding ? Theme.Buddy.laceLengthDrawing : Theme.Buddy.laceLength,
                                size: size)
            penScale += ((riding ? Theme.Buddy.drawingScale : 1) - penScale) * (1 - exp(-dt / 0.07))
            p.scale = base * penScale * Tap.scale(at: t - (tapAt ?? -.infinity))
        }
        // landing callbacks
        if !landing.isEmpty {
            let due = landing.filter { $0.0 <= t }
            landing.removeAll { $0.0 <= t }
            due.forEach { $0.1() }
        }
        // idle breathing 2 s after the last state change
        if !Theme.Motion.reduce, flight == nil, t - lastStateChange > 2 {
            p.breath = (1 - cos(2 * .pi * (t - lastStateChange - 2) / Theme.Buddy.breathPeriod)) / 2
        } else {
            p.breath = 0
        }
        // error shake: 3 cycles, 6 pt, 0.4 s
        if let e = errorStart, t - e < 0.4, !Theme.Motion.reduce {
            p.shake = 6 * sin((t - e) / 0.4 * 3 * 2 * .pi) * (1 - (t - e) / 0.4)
        } else {
            p.shake = 0
        }
        if let r = stateReset, t > r { stateReset = nil; set(state: .idle, text: "") }
        if let b = bubble, b.expired(at: t) { bubble = nil }
        if let c = confirm, c.remaining(at: t) <= 0 { answerConfirm(false) }  // time-out means no
        if ink.contains(where: { $0.until < t }) { ink.removeAll { $0.until < t } }
        if let h = holdUntil, t >= h { holdUntil = nil; velocity = .zero }
        if let tap = tapAt, t - tap > Tap.duration { tapAt = nil }
        if let b = burstStart, t - b > 0.7 { burstStart = nil }
        pose = p
        if pen == nil, flight == nil { nextRing() }
    }
}

/// VoiceOver announcements, throttled to one per 1.5 s (high priority skips the throttle).
public final class Announcer {
    public static let shared = Announcer()
    var last: Double = 0
    public func announce(_ text: String, high: Bool = false) {
        let t = CACurrentMediaTime()
        guard high || t - last > 1.5 else { return }
        last = t
        let priority: NSAccessibilityPriorityLevel = high ? .high : .medium
        NSAccessibility.post(element: NSApp as Any, notification: .announcementRequested,
                             userInfo: [.announcement: text, .priority: priority.rawValue])
    }
}
