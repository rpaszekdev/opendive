import AppKit
import SwiftUI

/// Transparent panel covering one screen at screen-saver level. Click-through
/// everywhere except over a pill (stop, cancel, now): `OverlayController`
/// turns mouse events on only while the pointer is over one. Never activates
/// Freefall. `sharingType = .none` keeps it out of ScreenCaptureKit unless the
/// user lets the model see Freefall.
final class OverlayPanel: NSPanel {
    let displayID: CGDirectDisplayID

    init(screen: NSScreen, displayID: CGDirectDisplayID) {
        self.displayID = displayID
        super.init(contentRect: screen.frame, styleMask: [.borderless, .nonactivatingPanel], backing: .buffered, defer: false)
        level = .screenSaver
        isOpaque = false
        backgroundColor = .clear
        hasShadow = false
        ignoresMouseEvents = true
        isReleasedWhenClosed = false
        hidesOnDeactivate = false
        becomesKeyOnlyIfNeeded = true
        collectionBehavior = [.canJoinAllSpaces, .stationary, .fullScreenAuxiliary, .ignoresCycle]
        sharingType = .none
        setFrame(screen.frame, display: false)
    }
    /// Drive mode lets clicks through this window only while it ignores mouse events.
    override var ignoresMouseEvents: Bool {
        didSet { OwnWindows.set(windowNumber, ignoresMouseEvents: ignoresMouseEvents) }
    }
    override var canBecomeKey: Bool { true }  // Return / Esc on the confirmation pill
    override var canBecomeMain: Bool { false }
}

struct PillFrameKey: PreferenceKey {
    static var defaultValue: CGRect = .null
    static func reduce(value: inout CGRect, nextValue: () -> CGRect) {
        let n = nextValue()
        if !n.isNull { value = n }
    }
}

/// Everything drawn on one screen: ink, trail, ripple, buddy, bubble, pill.
struct OverlayRootView: View {
    @ObservedObject var model: BuddyModel
    /// Quartz origin of this screen (global points, top-left).
    let origin: CGPoint
    let size: CGSize

    func local(_ p: CGPoint) -> CGPoint { CGPoint(x: p.x - origin.x, y: p.y - origin.y) }

    var body: some View {
        let pose = model.pose
        let tip = local(pose.tip)
        let center = CGPoint(x: tip.x + Theme.Buddy.tipToCenter.width, y: tip.y + Theme.Buddy.tipToCenter.height)
        let onThisScreen = CGRect(origin: .zero, size: size).insetBy(dx: -60, dy: -60).contains(tip)
        ZStack(alignment: .topLeading) {
            Color.clear
            if !model.ink.isEmpty { InkLayer(inks: model.ink, origin: origin, time: pose.time) }
            if !pose.lace.strokes.isEmpty && model.visible && model.presence > 0 {
                LaceLayer(lace: pose.lace, origin: origin).opacity(model.presence)
            }
            if model.visible && model.presence > 0 && onThisScreen {
                let side = Theme.Buddy.size, hot = UnitPoint(x: CursorGeometry.tip.x, y: CursorGeometry.tip.y)
                // Turned and squashed about the hotspot, so the tip stays on its target.
                BuddyView(state: model.state, micLevel: model.micLevel, time: pose.time, breath: pose.breath,
                          burst: model.burstStart.map { pose.time - $0 }, size: side)
                    .scaleEffect(pose.scale, anchor: hot)
                    .rotationEffect(.radians(pose.tilt), anchor: hot)
                    .position(x: tip.x - Theme.Buddy.tip.x + side / 2 + pose.shake, y: tip.y - Theme.Buddy.tip.y + side / 2)
                    .opacity(model.presence)
                    .allowsHitTesting(false)
                if let b = model.bubble, model.showing {
                    // Something is being shown: the words go to the foot of the screen, clear of it.
                    SpeechBubble(bubble: b, time: pose.time, tail: nil)
                        .frame(width: 620, height: 140, alignment: .bottom)
                        .position(x: size.width / 2, y: size.height - 96 - 70)
                        .allowsHitTesting(false)
                } else if let b = model.bubble {
                    let flip = center.x + 24 + 240 > size.width
                    let w: CGFloat = 264, h: CGFloat = 140
                    // Tail tip sits 16 pt from the body centre (bubble edge 24 pt).
                    let x = flip ? center.x - 16 - w / 2 : center.x + 16 + w / 2
                    SpeechBubble(bubble: b, time: pose.time, tail: flip ? .trailing : .leading)
                        .frame(width: w, height: h, alignment: flip ? .trailing : .leading)
                        .position(x: x, y: center.y)
                        .allowsHitTesting(false)
                }
                // Pill: centred on the body centre, its centre 22 pt + half height below it.
                PillContent(model: model, time: pose.time)
                    .background(GeometryReader { g in
                        Color.clear.preference(key: PillFrameKey.self, value: g.frame(in: .named("overlay")))
                    })
                    .frame(width: 600, height: 60)
                    .position(x: center.x, y: center.y + Theme.Buddy.pillGap + 15)
            }
        }
        .coordinateSpace(name: "overlay")
        .frame(width: size.width, height: size.height)
        .onPreferenceChange(PillFrameKey.self) { r in
            model.pillRect = r.isNull ? nil : r.offsetBy(dx: origin.x, dy: origin.y)
        }
        .accessibilityHidden(model.confirm == nil)
    }
}

/// The shoelace behind the cursor: a brown line with a yellow one on it, both
/// thinner and fainter toward the loose end.
struct LaceLayer: View {
    let lace: LaceShape
    let origin: CGPoint

    var body: some View {
        Canvas { ctx, _ in
            let passes: [(Color, Double, Double)] = [(Theme.Palette.laceShade, 3.85, 0.61), (Theme.Palette.lace, 2.45, 0.96)]
            for (color, width, opacity) in passes {
                for s in lace.strokes {
                    var p = Path()
                    p.move(to: CGPoint(x: s.from.x - origin.x, y: s.from.y - origin.y))
                    p.addQuadCurve(to: CGPoint(x: s.to.x - origin.x, y: s.to.y - origin.y),
                                   control: CGPoint(x: s.control.x - origin.x, y: s.control.y - origin.y))
                    ctx.stroke(p, with: .color(color.opacity(lace.alpha * s.strength * opacity)),
                               style: StrokeStyle(lineWidth: width * lace.weight * (0.23 + 0.77 * s.strength), lineCap: .round, lineJoin: .round))
                }
            }
        }
        .allowsHitTesting(false)
    }
}

/// All ink on one screen, drawn in one canvas. Shapes are clipped to their
/// `clip` rects (the target app's windows); labels are not, so a label next
/// to a window edge stays readable.
struct InkLayer: View {
    let inks: [BuddyModel.Ink]
    let origin: CGPoint
    let time: Double

    var body: some View {
        Canvas { ctx, _ in
            func written(_ i: BuddyModel.Ink) -> Bool { i.shape == "label" || i.shape == "words" }
            for ink in inks.filter({ !written($0) }) + inks.filter(written) {  // no line runs through words
                var c = ctx
                c.opacity = ink.opacity(at: time)
                let r = ink.rect.offsetBy(dx: -origin.x, dy: -origin.y)
                if let clip = ink.clip, ink.shape != "label" {
                    var p = Path()
                    for w in clip { p.addRect(w.offsetBy(dx: -origin.x, dy: -origin.y)) }
                    c.clip(to: p)
                }
                switch ink.shape {
                case "circle":  // the ring the cursor draws by hand, as far as the pen has got
                    var p = Path()
                    p.addLines(HandOval.stroke(in: r, progress: ink.progress(at: time)))
                    Self.marker(&c, p, Theme.Palette.marker, width: 4.2)
                case "stroke":
                    guard let line = ink.line, time >= ink.born ?? 0 else { continue }
                    var p = Path()
                    p.addLines(line.drawn(ink.progress(at: time)).map { CGPoint(x: $0.x - origin.x, y: $0.y - origin.y) })
                    Self.marker(&c, p, ink.color, width: 4.2)
                case "words":
                    c.opacity *= ink.progress(at: time)
                    Self.hand(&c, ink.text ?? "", at: CGPoint(x: r.midX, y: r.midY), anchor: .center)
                case "highlight":
                    let p = Path(roundedRect: r.insetBy(dx: -3, dy: -3), cornerRadius: 6)
                    c.fill(p, with: .color(ink.color.opacity(0.14)))
                    Self.marker(&c, p, ink.color, width: 2.5)
                case "arrow":
                    guard let e = ink.end else { continue }
                    Self.arrow(&c, from: r.origin, to: CGPoint(x: e.x - origin.x, y: e.y - origin.y), color: ink.color)
                case "label":
                    Self.note(&c, ink.text ?? "", in: r, progress: ink.progress(at: time))
                case "text":
                    Self.hand(&c, ink.text ?? "", at: CGPoint(x: r.midX, y: r.midY), anchor: .center)
                default:  // rect (inspect)
                    Self.marker(&c, Path(roundedRect: r, cornerRadius: 6), ink.color, width: 2, dash: [6, 4])
                }
            }
        }
        .allowsHitTesting(false)
    }

    /// A marker line: a darker edge under the colour, so yellow also reads on a white page.
    static func marker(_ c: inout GraphicsContext, _ p: Path, _ color: Color, width: CGFloat, dash: [CGFloat] = []) {
        let style = { (w: CGFloat) in StrokeStyle(lineWidth: w, lineCap: .round, lineJoin: .round, dash: dash) }
        c.stroke(p, with: .color(Theme.Palette.markerShade), style: style(width + 1.3))
        c.stroke(p, with: .color(color), style: style(width))
    }

    /// A line and two barbs, as a marker draws an arrow.
    static func arrow(_ c: inout GraphicsContext, from a: CGPoint, to b: CGPoint, color: Color) {
        let angle = atan2(b.y - a.y, b.x - a.x), head: CGFloat = 14
        var p = Path()
        p.move(to: a)
        p.addLine(to: b)
        for side: CGFloat in [-1, 1] {
            let barb = angle + side * .pi / 7
            p.move(to: CGPoint(x: b.x - cos(barb) * head, y: b.y - sin(barb) * head))
            p.addLine(to: b)
        }
        marker(&c, p, color, width: 3.2)
    }

    /// Handwriting in night blue with a white edge round every letter, so it
    /// reads on a light app and on a dark one. On the site it is the same hand
    /// with a white glow.
    static func hand(_ c: inout GraphicsContext, _ text: String, at p: CGPoint, anchor: UnitPoint, tilt: Angle = .zero) {
        guard !text.isEmpty else { return }
        let words = Text(text).font(Theme.Typography.hand(24))
        let ink = c.resolve(words.foregroundColor(Theme.Palette.night)), edge = c.resolve(words.foregroundColor(.white))
        var g = c
        g.translateBy(x: p.x, y: p.y)
        g.rotate(by: tilt)
        var glow = g
        glow.addFilter(.shadow(color: .white, radius: 3))
        glow.draw(edge, at: .zero, anchor: anchor)
        for i in 0..<8 {  // the edge: the same words in white, a point and a half out, all round
            let a = Double(i) * .pi / 4
            g.draw(edge, at: CGPoint(x: cos(a) * 1.5, y: sin(a) * 1.5), anchor: anchor)
        }
        g.draw(ink, at: .zero, anchor: anchor)
    }

    /// The note the cursor holds: handwriting on yellow paper, so it reads on any app, light, dark or a photo.
    /// It pops up as the ring is being closed.
    static func note(_ c: inout GraphicsContext, _ text: String, in r: CGRect, progress: Double) {
        let u = min(max((progress - 0.55) / 0.2, 0), 1)
        guard u > 0 else { return }
        c.opacity *= u
        c.translateBy(x: r.minX, y: r.maxY)  // it grows out of the corner by the cursor
        c.rotate(by: .degrees(-1.5))
        c.scaleBy(x: 0.85 + 0.15 * u, y: 0.85 + 0.15 * u)
        let paper = Path(roundedRect: CGRect(x: 0, y: -r.height, width: r.width, height: r.height), cornerRadius: 9)
        var under = c
        under.addFilter(.shadow(color: Theme.Palette.night.opacity(0.32), radius: 5, y: 2))
        under.fill(paper, with: .color(Theme.Palette.warm))
        c.stroke(paper, with: .color(Theme.Palette.markerShade), lineWidth: 1)
        let pad = Showing.notePadding
        c.draw(Text(text).font(Theme.Typography.hand(Showing.noteFont)).foregroundColor(Theme.Palette.night),
               in: CGRect(x: pad.width, y: pad.height - r.height, width: r.width - 2 * pad.width, height: r.height))
    }
}

struct PillContent: View {
    @ObservedObject var model: BuddyModel
    let time: Double
    var body: some View {
        Group {
            if let c = model.confirm {
                ConfirmPill(summary: c.summary, remaining: c.remaining(at: time), total: c.total, hovering: c.hoverStart != nil,
                            onApprove: { model.answerConfirm(true) }, onCancel: { model.answerConfirm(false) })
                    .onHover { model.hoverConfirm($0) }
            } else if model.state != .idle && !model.labelText.isEmpty && !(model.showing && (model.state == .done || model.telling.until != nil)) {
                LabelPill(state: model.state, text: model.labelText, time: time, onStop: { model.onStop?() })
            }
        }
        .animation(Theme.Motion.snappy, value: model.state)
    }
}

/// Owns the overlay windows and steps the model at 60 Hz.
public final class OverlayController {
    public let model: BuddyModel
    var panels: [OverlayPanel] = []
    var timer: Timer?
    var observer: NSObjectProtocol?

    public init(model: BuddyModel = BuddyModel()) {
        self.model = model
    }

    public func show() {
        rebuild()
        timer?.invalidate()
        let t = Timer(timeInterval: 1.0 / 60, repeats: true) { [weak self] _ in self?.step() }
        RunLoop.main.add(t, forMode: .common)
        timer = t
        if observer == nil {
            observer = NotificationCenter.default.addObserver(
                forName: NSApplication.didChangeScreenParametersNotification, object: nil, queue: .main
            ) { [weak self] _ in self?.rebuild() }
        }
    }

    public func hide() {
        timer?.invalidate()
        timer = nil
        panels.forEach { $0.orderOut(nil) }
        OwnWindows.setTakingClicks([])
    }

    /// Let the model see Freefall: include the overlay in screen capture.
    public func setVisibleToCapture(_ on: Bool) {
        visibleToCapture = on
        panels.forEach { $0.sharingType = on ? .readOnly : .none }
    }

    /// True when the user lets the model see Freefall: then anything on the
    /// pill can reach the model through a frame.
    public private(set) var visibleToCapture = false

    /// Window numbers to exclude from capture by id (belt and braces).
    public var windowNumbers: [Int] { panels.map(\.windowNumber) }

    func rebuild() {
        for p in panels {
            p.orderOut(nil)
            OwnWindows.set(p.windowNumber, ignoresMouseEvents: false)  // the number may go to another window of ours
        }
        panels = NSScreen.screens.map { screen in
            let id = (screen.deviceDescription[NSDeviceDescriptionKey("NSScreenNumber")] as? NSNumber)?.uint32Value ?? CGMainDisplayID()
            let p = OverlayPanel(screen: screen, displayID: id)
            let b = CGDisplayBounds(id)
            let host = NSHostingView(rootView: OverlayRootView(model: model, origin: b.origin, size: b.size))
            p.contentView = host
            p.orderFrontRegardless()
            OwnWindows.set(p.windowNumber, ignoresMouseEvents: p.ignoresMouseEvents)
            return p
        }
    }

    func step() {
        let pointer = Displays.pointer
        model.advance(pointer: pointer)
        // Clicks pass through except over a pill.
        let pill = model.pillRect?.insetBy(dx: -2, dy: -2)
        // The pill takes clicks once the pointer reaches it, so drive mode
        // treats it as a window on top even while the panel lets clicks through.
        OwnWindows.setTakingClicks(pill.map { [$0] } ?? [])
        let overPill = pill?.contains(pointer) ?? false
        for p in panels where p.ignoresMouseEvents == overPill {
            p.ignoresMouseEvents = !overPill
        }
    }
}
