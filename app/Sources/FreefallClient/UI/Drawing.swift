import CoreGraphics
import Foundation
import FreefallCore

/// The cursor's own pen: a drawing over the screen, one stroke per `draw` line, each drawn as you watch.
public enum Drawing {
    /// How long a finished drawing stays up: longer when there are words in it to read. A click, a scroll,
    /// Esc and opening the ask box wipe it sooner.
    static func seconds(words: Int) -> Double { 5 + Double(words) }
    /// The hop from the end of one stroke to the start of the next: a quick lift of the pen, not a flight.
    static func hop(_ distance: CGFloat) -> Double { min(max(Double(distance) / 2600, 0.07), 0.22) }

    /// The line the pen follows, in global points. Nil for words: they are written in one go.
    static func pen(for stroke: DrawStroke, to global: (Int, Int) -> CGPoint) -> PenLine? {
        func dots(_ v: [Int]) -> [CGPoint] { stride(from: 0, to: v.count - 1, by: 2).map { global(v[$0], v[$0 + 1]) } }
        switch stroke {
        case .line(let v): return PenLine(dots(v))
        case .curve(let v): return PenLine(smooth(dots(v)))
        case .oval(let x, let y, let rx, let ry):
            let n = 64
            return PenLine((0...n).map { i in
                let a = Double(i) / Double(n) * 2 * .pi - .pi / 2
                return global(x + Int((cos(a) * Double(rx)).rounded()), y + Int((sin(a) * Double(ry)).rounded()))
            })
        case .arrow(let v):
            let p = dots(v), a = p[0], b = p[1], back = atan2(a.y - b.y, a.x - b.x)
            let head = min(16, hypot(a.x - b.x, a.y - b.y) / 2)
            let barbs = [-0.45, 0.45].map { CGPoint(x: b.x + cos(back + $0) * head, y: b.y + sin(back + $0) * head) }
            return PenLine([a, b, barbs[0], b, barbs[1]])
        case .text: return nil
        }
    }

    /// A smooth line through the points (Catmull-Rom). It closes smoothly when the first point is repeated.
    static func smooth(_ p: [CGPoint]) -> [CGPoint] {
        guard p.count > 2 else { return p }
        let closed = p.first == p.last
        let q = [closed ? p[p.count - 2] : p[0]] + p + [closed ? p[1] : p[p.count - 1]]
        let steps = 12
        var out: [CGPoint] = []
        for i in 1..<(q.count - 2) {
            for k in 0..<steps {
                let t = CGFloat(k) / CGFloat(steps)
                func at(_ v: (CGPoint) -> CGFloat) -> CGFloat {
                    let a = v(q[i - 1]), b = v(q[i]), c = v(q[i + 1]), d = v(q[i + 2])
                    let linear = (c - a) * t, square = (2 * a - 5 * b + 4 * c - d) * t * t, cube = (3 * b - a - 3 * c + d) * t * t * t
                    return (2 * b + linear + square + cube) / 2
                }
                out.append(CGPoint(x: at { $0.x }, y: at { $0.y }))
            }
        }
        return out + [p[p.count - 1]]
    }
}

/// A line and how far along it the pen is at any moment.
public struct PenLine: Equatable, Sendable {
    let points: [CGPoint]
    /// The way from the start to each point.
    let reach: [CGFloat]

    init(_ points: [CGPoint]) {
        self.points = points
        var sum: CGFloat = 0
        reach = points.indices.map { i in
            if i > 0 { sum += hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y) }
            return sum
        }
    }

    var length: CGFloat { reach.last ?? 0 }
    /// As a hand draws: a long line faster than a short one, none slow to watch.
    var seconds: Double { min(max(Double(length) / 1900, 0.1), 0.6) }

    var box: CGRect {
        guard let f = points.first else { return .zero }
        return points.dropFirst().reduce(CGRect(origin: f, size: .zero)) { $0.union(CGRect(origin: $1, size: .zero)) }
    }

    /// Where the pen is when `u` (0...1) of the way is done.
    func pen(_ u: Double) -> CGPoint { drawn(u).last ?? .zero }

    /// The part drawn when `u` of the way is done.
    func drawn(_ u: Double) -> [CGPoint] {
        guard u < 1, points.count > 1 else { return points }
        let far = length * CGFloat(max(u, 0))
        let next = reach.firstIndex { $0 > far } ?? points.count - 1
        guard next > 0 else { return Array(points.prefix(1)) }
        let a = points[next - 1], b = points[next], span = reach[next] - reach[next - 1]
        let t = span > 0 ? (far - reach[next - 1]) / span : 1
        return Array(points[..<next]) + [CGPoint(x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t)]
    }
}
