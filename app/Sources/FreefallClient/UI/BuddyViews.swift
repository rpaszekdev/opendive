import AppKit
import SwiftUI

/// The Drop: Freefall's mark, a circle (r 9, centre 16,16 in a 28 pt box) with a
/// tangent point at (3, 3). The cursor is the mascot sprite now; the app's own
/// mark still uses this shape.
public struct DropShape: Shape {
    public init() {}
    public func path(in rect: CGRect) -> Path {
        let k = rect.width / 28
        func p(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: rect.minX + x * k, y: rect.minY + y * k) }
        var path = Path()
        path.move(to: p(3, 3))
        path.addLine(to: p(18.43, 7.34))
        let c = p(16, 16)
        let a0 = atan2(7.34 - 16, 18.43 - 16)
        let a1 = atan2(18.43 - 16, 7.34 - 16)
        path.addArc(center: c, radius: 9 * k, startAngle: .radians(a0), endAngle: .radians(a1), clockwise: false)
        path.closeSubpath()
        return path
    }
}

/// What a state adds to the mascot: pause bars, "!" or a check on a small coloured disc.
struct BuddyBadge: View {
    let state: BuddyState

    var color: Color? {
        switch state {
        case .waiting, .paused: return Theme.Palette.hold
        case .error: return Theme.Palette.cutaway
        case .done: return Theme.Palette.landed
        default: return nil
        }
    }

    var body: some View {
        if let color {
            ZStack {
                Circle().fill(color)
                Circle().stroke(.white, lineWidth: 1.2)
                Group {
                    switch state {
                    case .paused, .waiting:
                        HStack(spacing: 1.8) {
                            RoundedRectangle(cornerRadius: 0.7).frame(width: 1.9, height: 5.6)
                            RoundedRectangle(cornerRadius: 0.7).frame(width: 1.9, height: 5.6)
                        }
                    case .error:
                        Text("!").font(.system(size: 8.5, weight: .heavy))
                    default:
                        Image(systemName: "checkmark").font(.system(size: 6.5, weight: .heavy))
                    }
                }
                .foregroundStyle(.white)
            }
            .frame(width: 13, height: 13)
            .transition(.scale.combined(with: .opacity))
        }
    }
}

/// The companion: the yellow mascot with its state effects, `size` points
/// square, hotspot at 7% / 6% of it (`CursorGeometry.tip`). The effects were
/// laid out for 28 points and scale with it.
public struct BuddyView: View {
    public let state: BuddyState
    public var micLevel: Double = 0
    public var time: Double = 0
    public var breath: Double = 0
    public var burst: Double? = nil  // seconds since a done burst started
    public var size: CGFloat = 28

    public init(state: BuddyState, micLevel: Double = 0, time: Double = 0, breath: Double = 0, burst: Double? = nil,
                size: CGFloat = 28)
    {
        self.state = state
        self.micLevel = micLevel
        self.time = time
        self.breath = breath
        self.burst = burst
        self.size = size
    }

    public var body: some View {
        let reduce = Theme.Motion.reduce
        let k = size / 28
        let mid = CGPoint(x: size * 0.5, y: size * 0.52)  // the middle of the mascot's body
        ZStack {
            if state == .listening {
                let lv = micLevel
                Circle().stroke(Theme.Palette.marker, lineWidth: 1.6 * k)
                    .frame(width: 26 * k, height: 26 * k)
                    .scaleEffect(reduce ? 1.3 : 1 + lv * 0.9)
                    .opacity(reduce ? 0.2 + lv * 0.5 : 0.6)
                    .position(mid)
                if !reduce {
                    Circle().stroke(Theme.Palette.marker, lineWidth: 1.2 * k)
                        .frame(width: 26 * k, height: 26 * k)
                        .scaleEffect(1.3 + lv * 1.3)
                        .opacity(0.25)
                        .position(mid)
                }
            }
            if let b = burst, b < 0.6 {
                Circle().stroke(Theme.Palette.landed, lineWidth: 2 * k)
                    .frame(width: 26 * k, height: 26 * k)
                    .scaleEffect(0.6 + 1.6 * (b / 0.6))
                    .opacity(0.5 * (1 - b / 0.6))
                    .position(mid)
            }
            Image(nsImage: CursorSprite.image).resizable().interpolation(.high)
                .frame(width: size, height: size)
                // The site's two drop shadows, given there for a 40 px cursor.
                .shadow(color: Color(nsColor: NSColor(hex: 0x351803, alpha: 0.125)), radius: size / 40, y: 3 * size / 40)
                .shadow(color: Color(nsColor: NSColor(hex: 0x30290B, alpha: 0.13)), radius: 3.5 * size / 40, y: 7 * size / 40)
            BuddyBadge(state: state).scaleEffect(k).position(x: size * 0.8, y: size * 0.86)
        }
        .frame(width: size, height: size)
        .scaleEffect(1 + 0.035 * breath, anchor: UnitPoint(x: 0.5, y: 0.52))
        .offset(y: -1.5 * breath)
        .animation(.easeInOut(duration: Theme.Duration.fast), value: state)
        .accessibilityHidden(true)
    }
}

/// Capsule under the buddy: state dot, word, stop button.
public struct LabelPill: View {
    public let state: BuddyState
    public let text: String
    public var time: Double = 0
    public var onStop: () -> Void

    public init(state: BuddyState, text: String, time: Double = 0, onStop: @escaping () -> Void) {
        self.state = state
        self.text = text
        self.time = time
        self.onStop = onStop
    }

    public var body: some View {
        HStack(spacing: 7) {
            Circle().fill(state.dot).frame(width: 6, height: 6)
                .opacity(state == .listening ? 0.55 + 0.45 * cos(2 * .pi * time / 1.2) : 1)
            labelText
            Button(action: onStop) {
                ZStack {
                    Circle().fill(Theme.Palette.ink.opacity(0.10))
                    RoundedRectangle(cornerRadius: 1.5).fill(Theme.Palette.ink).frame(width: 7, height: 7)
                }
                .frame(width: 18, height: 18)
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Stop task")
        }
        .padding(.leading, 10)
        .padding(.trailing, 4)
        .frame(height: 26)
        .overlaySurface(Capsule())
        .fixedSize()
        .accessibilityElement(children: .combine)
        .accessibilityLabel("Freefall, \(text)")
    }

    @ViewBuilder var labelText: some View {
        let t = Text(text).font(Theme.Typography.label).foregroundStyle(Theme.Palette.ink)
        if state == .thinking && !Theme.Motion.reduce {
            let phase = time.truncatingRemainder(dividingBy: 1.1) / 1.1
            t.overlay(
                LinearGradient(stops: [.init(color: .clear, location: max(0, phase - 0.25)),
                                       .init(color: Theme.Palette.sky, location: phase),
                                       .init(color: .clear, location: min(1, phase + 0.25))],
                               startPoint: .leading, endPoint: .trailing)
                    .mask(t)
            )
        } else {
            t.contentTransition(.interpolate)
        }
    }
}

/// Countdown ring + summary + Cancel / Now. Replaces the label pill.
public struct ConfirmPill: View {
    public let summary: String
    public let remaining: Double
    public let total: Double
    public var hovering = false
    public var onApprove: () -> Void
    public var onCancel: () -> Void

    public init(summary: String, remaining: Double, total: Double, hovering: Bool = false,
                onApprove: @escaping () -> Void, onCancel: @escaping () -> Void)
    {
        self.summary = summary
        self.remaining = remaining
        self.total = total
        self.hovering = hovering
        self.onApprove = onApprove
        self.onCancel = onCancel
    }

    public var body: some View {
        let secs = Int(remaining.rounded(.up))
        HStack(spacing: 8) {
            ZStack {
                Circle().stroke(hovering ? Theme.Palette.hold.opacity(0.2) : Theme.Palette.ink.opacity(0.12), lineWidth: 2.2)
                Circle().trim(from: 0, to: total > 0 ? remaining / total : 0)
                    .stroke(Theme.Palette.hold, style: StrokeStyle(lineWidth: 2.2, lineCap: .round))
                    .rotationEffect(.degrees(-90))
                Text("\(secs)").font(Theme.Typography.monoStrong).foregroundStyle(Theme.Palette.ink)
            }
            .frame(width: 22, height: 22)
            Text(summary).font(Theme.Typography.label).foregroundStyle(Theme.Palette.ink).lineLimit(1)
            Text("in \(secs) s").font(Theme.Typography.callout.monospacedDigit()).foregroundStyle(Theme.Palette.ink2)
            Rectangle().fill(Theme.Palette.hairlineStrong).frame(width: 0.5, height: 18)
            Button("Cancel", action: onCancel)
                .buttonStyle(PillTextButton(color: Theme.Palette.ink, filled: true))
                .keyboardShortcut(.cancelAction)
            Button("Now", action: onApprove)
                .buttonStyle(PillTextButton(color: Theme.Palette.canopy, filled: false))
                .keyboardShortcut(.defaultAction)
        }
        .padding(.leading, 6)
        .padding(.trailing, 6)
        .frame(height: 34)
        .overlaySurface(Capsule())
        .fixedSize()
        .accessibilityElement(children: .contain)
        .accessibilityLabel("Freefall wants to \(summary.lowercased()) in \(secs) seconds")
        .accessibilityAction(named: "Cancel", onCancel)
        .accessibilityAction(named: "Do it now", onApprove)
    }
}

struct PillTextButton: ButtonStyle {
    let color: Color
    let filled: Bool
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(Theme.Typography.label)
            .foregroundStyle(color)
            .padding(.horizontal, 9)
            .frame(height: 22)
            .background(Capsule().fill(filled ? Theme.Palette.ink.opacity(configuration.isPressed ? 0.14 : 0.07) : .clear))
            .contentShape(Capsule())
    }
}

/// Rounded bubble with a tail toward the buddy.
public struct BubbleShape: Shape {
    /// The side the tail is on; nil has none.
    public var tail: HorizontalEdge?
    public func path(in r: CGRect) -> Path {
        let length: CGFloat = tail == nil ? 0 : 8
        let rect = CGRect(x: tail == .leading ? r.minX + length : r.minX, y: r.minY, width: r.width - length, height: r.height)
        var p = Path(roundedRect: rect, cornerRadius: min(Theme.Radius.bubble, rect.height / 2), style: .continuous)
        let cy = r.midY
        if tail == .leading {
            p.move(to: CGPoint(x: rect.minX + 1, y: cy - 5))
            p.addQuadCurve(to: CGPoint(x: r.minX, y: cy), control: CGPoint(x: rect.minX - 2, y: cy - 1))
            p.addQuadCurve(to: CGPoint(x: rect.minX + 1, y: cy + 5), control: CGPoint(x: rect.minX - 2, y: cy + 1))
        } else if tail == .trailing {
            p.move(to: CGPoint(x: rect.maxX - 1, y: cy - 5))
            p.addQuadCurve(to: CGPoint(x: r.maxX, y: cy), control: CGPoint(x: rect.maxX + 2, y: cy - 1))
            p.addQuadCurve(to: CGPoint(x: rect.maxX - 1, y: cy + 5), control: CGPoint(x: rect.maxX + 2, y: cy + 1))
        }
        return p
    }
}

public struct SpeechBubble: View {
    public let bubble: BuddyModel.Bubble
    public let time: Double
    public let tail: HorizontalEdge?

    public var body: some View {
        let shown = String(bubble.text.prefix(bubble.visible(at: time)))
        HStack(spacing: 1) {
            ZStack(alignment: .topLeading) {
                if tail == nil { Text(bubble.text).hidden() }  // as wide as it will get, so it does not grow while it types
                Text(shown)
            }
                .font(tail == nil ? .system(size: 18, weight: .medium) : Theme.Typography.bubble)  // the caption of a drawing
                .foregroundStyle(bubble.style == .transcript ? Theme.Palette.ink2 : Theme.Palette.ink)
            if bubble.style == .transcript {
                Rectangle().fill(Theme.Palette.canopy).frame(width: 1.5, height: 15)
                    .opacity(time.truncatingRemainder(dividingBy: 1) < 0.5 ? 1 : 0)
            }
        }
        .lineLimit(4)
        .frame(maxWidth: tail == nil ? nil : 240 - 24, alignment: .leading)
        .fixedSize(horizontal: false, vertical: true)
        .padding(.vertical, 9)
        .padding(.leading, 12 + (tail == .leading ? 8 : 0))
        .padding(.trailing, 12 + (tail == .trailing ? 8 : 0))
        .overlaySurface(BubbleShape(tail: tail))
        .opacity(bubble.opacity(at: time))
        .offset(y: -4 * (1 - bubble.opacity(at: time)))
        .accessibilityHidden(true)
    }
}
