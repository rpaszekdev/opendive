import CoreGraphics
import Foundation

/// One piece of the lace, ready to stroke: a quadratic curve and how strong it
/// is there (1 at the cursor, 0 at the loose end), which sets width and opacity.
public struct LaceStroke: Equatable, Sendable {
    public var from: CGPoint
    public var control: CGPoint
    public var to: CGPoint
    public var strength: Double
}

/// The lace as it is drawn this frame.
public struct LaceShape: Equatable, Sendable {
    public var strokes: [LaceStroke] = []
    /// Opacity of the whole lace: it fades when the cursor stops, and in when it starts.
    public var alpha = 0.0
    /// Line weight for the cursor's size.
    public var weight = 1.0
    public static let none = LaceShape()
}

/// The short shoelace that trails from the notch at the cursor's back: the
/// path the notch really took in the last quarter second, cut to a length,
/// tapered and faded. Ported from the site's shoelace.js. Pure math, unit
/// tested. Times are seconds, positions are global points.
public struct Lace: Sendable {
    /// How long the lace remembers where the notch was.
    public static let memory = 0.265
    static let maxSamples = 180
    static let maxLength = 272.0

    struct Sample {
        var point: CGPoint
        var time: Double
    }

    var trail: [Sample] = []
    var travel: [(time: Double, d: Double)] = []  // the tip's odometer over time
    var odometer = 0.0
    var movedAt = -Double.infinity
    var lastTip: CGPoint?
    var lastNotch: CGPoint?

    public init() {}

    public mutating func clear() { self = Lace() }

    /// Once a frame: where the tip and the notch are now.
    public mutating func track(tip: CGPoint, notch: CGPoint, now: Double) {
        if let last = lastTip {
            let dist = Double(hypot(tip.x - last.x, tip.y - last.y))
            if dist > 0.001 {
                if now - movedAt > Self.memory {  // a new gesture: do not tie it to the last one
                    travel.removeAll()
                    trail.removeAll()
                }
                if travel.isEmpty {
                    travel.append((now - 0.016, odometer))
                    if let n = lastNotch { sample(n, now - 0.016) }
                }
                odometer += dist
                travel.append((now, odometer))
                movedAt = now
            }
        }
        lastTip = tip
        lastNotch = notch
        sample(notch, now)
        while travel.count > 1 && travel[1].time < now - Self.memory { travel.removeFirst() }
    }

    mutating func sample(_ p: CGPoint, _ now: Double) {
        if let last = trail.last {
            if hypot(last.point.x - p.x, last.point.y - p.y) < 0.45 { return }
            if now - last.time > Self.memory { trail.removeAll() }
        }
        trail.append(Sample(point: p, time: now))
        while trail.count > 2 && (trail[1].time < now - Self.memory || trail.count > Self.maxSamples) { trail.removeFirst() }
    }

    /// The lace to draw now, from the notch back along its path. `length` is
    /// the longest it gets (points), `size` the cursor's width.
    public func shape(now: Double, notch: CGPoint, length: Double, size: Double) -> LaceShape {
        let idle = now - movedAt
        let fade = 1 - min(max((idle - 0.048) / 0.225, 0), 1)
        guard fade > 0, length > 0, trail.count >= 2 else { return .none }
        // Turning on the spot must not paint a loop: the lace is no longer than the tip has travelled.
        let distance = odometer - (travel.first?.d ?? odometer)
        let limit = min(Self.maxLength, length, distance * 1.08) * pow(fade, 0.78)
        var points: [(p: CGPoint, d: Double)] = [(notch, 0)]
        var total = 0.0
        var i = trail.count - 1
        // Walk back by arc length; the last link is trimmed, not snapped to a sample.
        while i >= 0 && total < limit {
            let node = trail[i], a = points[points.count - 1].p
            let dx = Double(node.point.x - a.x), dy = Double(node.point.y - a.y)
            let dist = hypot(dx, dy)
            i -= 1
            if dist < 1.6 { continue }
            var maxAge = 1.0
            if i + 2 < trail.count, node.time < now - Self.memory {
                let next = trail[i + 2]
                maxAge = min(max((next.time - now + Self.memory) / max(1e-6, next.time - node.time), 0), 1)
            }
            let ratio = min(1, (limit - total) / dist, maxAge)
            let n = max(1, Int((dist * ratio / 4).rounded(.up)))
            for j in 1...n {
                let t = ratio * Double(j) / Double(n)
                points.append((CGPoint(x: a.x + CGFloat(dx * t), y: a.y + CGFloat(dy * t)), total + dist * t))
            }
            total += dist * ratio
            if maxAge < 1 { break }
        }
        guard total >= 2, points.count >= 2 else { return .none }
        var strokes: [LaceStroke] = []
        strokes.reserveCapacity(points.count - 1)
        for k in 1..<points.count {
            let a = points[k - 1], b = points[k], c = k + 1 < points.count ? points[k + 1] : b
            let strength = max(0, 1 - (a.d + b.d) * 0.5 / total).squareRoot()
            let from = k == 1 ? a.p : Self.mid(a.p, b.p)
            strokes.append(LaceStroke(from: from, control: b.p, to: Self.mid(b.p, c.p), strength: strength))
        }
        return LaceShape(strokes: strokes, alpha: fade * min(max(total / 16, 0), 1), weight: min(max(size / 50, 0.78), 1.18))
    }

    static func mid(_ a: CGPoint, _ b: CGPoint) -> CGPoint { CGPoint(x: (a.x + b.x) / 2, y: (a.y + b.y) / 2) }
}
