import CoreGraphics
import Foundation

/// Where things are on the cursor artwork, in sprite widths: the hotspot, and
/// from it the notch at the back where the lace is tied.
public enum CursorGeometry {
    public static let tip = CGPoint(x: 0.07, y: 0.06)
    public static let back = CGPoint(x: 0.51, y: 0.66)
    /// The way the artwork points when it is not turned: up and to the left.
    public static let rest = atan2(-Double(back.y), -Double(back.x))

    /// The notch of a cursor `size` wide with its tip at `tip`, turned `tilt` radians about the tip.
    public static func notch(tip: CGPoint, size: CGFloat, tilt: Double) -> CGPoint {
        let c = CGFloat(cos(tilt)), s = CGFloat(sin(tilt))
        return CGPoint(x: tip.x + size * (back.x * c - back.y * s), y: tip.y + size * (back.y * c + back.x * s))
    }
}

/// Turns the cursor so its tip leads the way it is going, as the site's
/// cursor does (shoelace.js). Angles are radians in screen coordinates
/// (Y down) and are never wrapped, so a turn does not jump at 180°.
/// Pure math, unit tested.
public struct Steering: Equatable, Sendable {
    /// The tip has to travel this far (points) before a turn is taken: slow
    /// drags still turn, and jitter at rest never spins the body.
    public static let minMove = 1.65

    public private(set) var tilt = 0.0
    var goal = 0.0
    var turnSign = 1.0
    var from: CGPoint?  // where the last bearing was taken

    public init() {}

    public var settled: Bool { tilt == goal }

    /// The tip is now at `p`. Standing still keeps the last bearing.
    public mutating func moved(to p: CGPoint) {
        guard let f = from else {
            from = p
            return
        }
        let dx = Double(p.x - f.x), dy = Double(p.y - f.y)
        guard hypot(dx, dy) >= Self.minMove else { return }
        steer(atan2(dy, dx))
        from = p
    }

    /// Point the tip along `angle`. With no angle it turns back to rest, for landing on a target.
    public mutating func steer(_ angle: Double = CursorGeometry.rest) {
        var step = Self.wrap(angle - CursorGeometry.rest - tilt)
        if .pi - abs(step) < 0.035 && Self.sign(step) != turnSign {
            step += turnSign * 2 * .pi  // straight back: both ways round are as short, so keep turning the same way
        } else if abs(step) > 0.06 {
            turnSign = Self.sign(step)
        }
        goal = tilt + step
    }

    /// The tip has landed at `p`: turn back to rest. The way it came in no longer counts, so the
    /// last step of a flight or of a ring cannot turn it again in the same frame.
    public mutating func land(at p: CGPoint) {
        from = p
        steer()
    }

    /// One frame of `dt` seconds: ease toward the goal, the same at any refresh rate, at most 0.033 rad per ms.
    public mutating func advance(dt: Double) {
        let ms = min(max(dt * 1000, 0), 52)
        let error = goal - tilt
        let turn = min(max(error * (1 - exp(-ms / 24)), -0.033 * ms), 0.033 * ms)
        tilt = abs(error - turn) < 0.004 ? goal : tilt + turn
    }

    static func wrap(_ a: Double) -> Double { atan2(sin(a), cos(a)) }
    static func sign(_ x: Double) -> Double { x > 0 ? 1 : (x < 0 ? -1 : 0) }
}

/// The squash when the cursor clicks: 1 → 0.81 → 1.05 → 1 in 270 ms.
public enum Tap {
    public static let duration = 0.27
    static let keys: [(at: Double, scale: Double)] = [(0, 1), (0.32, 0.81), (0.7, 1.05), (1, 1)]

    /// The cursor's scale `t` seconds after a tap.
    public static func scale(at t: Double) -> Double {
        guard t > 0, t < duration else { return 1 }
        let u = t / duration, p = u * u * (3 - 2 * u)  // ease in and out
        for i in 1..<keys.count where p <= keys[i].at {
            let a = keys[i - 1], b = keys[i]
            return a.scale + (b.scale - a.scale) * (p - a.at) / (b.at - a.at)
        }
        return 1
    }
}

/// The ring the cursor draws round a target: once round and a bit more, a
/// little uneven, like a marker in a hand. The site's oval, point for point.
public enum HandOval {
    /// Seconds the pen takes.
    public static let duration = 0.99
    static let segments = 144

    /// The ring's box for a target: a margin of 17 × 12 round it.
    public static func box(around target: CGRect) -> CGRect { target.insetBy(dx: -17, dy: -12) }

    /// A box the ring keeps its shape in: grown about its middle to at least 56 × 44.
    public static func fitted(_ box: CGRect) -> CGRect {
        box.insetBy(dx: min(0, (box.width - 56) / 2), dy: min(0, (box.height - 44) / 2))
    }

    /// Point `t` (0...1) of the ring in a box of `w` × `h`.
    public static func point(_ w: CGFloat, _ h: CGFloat, _ t: Double) -> CGPoint {
        let a = t * (2 * .pi + 0.91)
        // Round a wide thing (a field, a line of text) an oval would cut through its ends: the wider, the squarer.
        let square = min(max((Double(w / max(h, 1)) - 1.8) / 2.5, 0), 1) * 2
        func side(_ v: Double) -> Double { square < 0.01 ? v : tanh(square * v) / tanh(square) }
        let wobble = min(1, Double(min(w, h)) / 70)  // a small ring stays round
        let x = Double(w) / 2 + side(cos(a)) * (Double(w) / 2 - 5) + cos(a * 3 + 1) * 1.5 * wobble
        let y = Double(h) / 2 + side(sin(a)) * (Double(h) / 2 - 8) - cos(a) * 3 + sin(a * 4 - 0.4) * 0.9 * wobble + (t - 0.5) * 5
        return CGPoint(x: x, y: y)
    }

    /// How far round the pen is when `u` (0...1) of its time has passed: it hesitates slightly, as a hand does.
    public static func eased(_ u: Double) -> Double {
        let c = min(max(u, 0), 1)
        return c - sin(c * 2 * .pi) * 0.052
    }

    /// Where the pen is in `box` when `u` of its time has passed.
    public static func pen(in box: CGRect, progress u: Double) -> CGPoint {
        let p = point(box.width, box.height, eased(u))
        return CGPoint(x: box.minX + p.x, y: box.minY + p.y)
    }

    /// The line drawn so far in `box`.
    public static func stroke(in box: CGRect, progress u: Double) -> [CGPoint] {
        let end = eased(u)
        let n = max(1, Int((Double(segments) * end).rounded(.up)))
        return (0...n).map { i in
            let p = point(box.width, box.height, end * Double(i) / Double(n))
            return CGPoint(x: box.minX + p.x, y: box.minY + p.y)
        }
    }
}
