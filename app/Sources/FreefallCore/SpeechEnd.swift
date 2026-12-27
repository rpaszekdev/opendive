import Foundation

/// Tells from microphone levels (0...1, `AudioLevel`) when someone started to speak and when they
/// finished: a pause of `silence` seconds after speech. The room's own noise sets the bar.
public struct SpeechEnd {
    public enum Event: Equatable, Sendable { case none, started, ended }
    public static let silence = 1.2
    /// Speech is at least this loud, and this much above the room.
    static let minimum = 0.3, aboveRoom = 0.15

    /// How long a pause ends the speech. Longer when the speech model itself judges when someone has finished.
    public var pause = SpeechEnd.silence
    public private(set) var speaking = false
    var room = 1.0
    var lastLoud = 0.0

    public init() {}

    public mutating func feed(level: Double, at t: Double) -> Event {
        // The quietest moment so far, creeping up so that one silent buffer does not fix it for good.
        room = min(level, room + 0.002)
        let loud = level >= max(Self.minimum, room + Self.aboveRoom)
        if loud {
            lastLoud = t
            guard !speaking else { return .none }
            speaking = true
            return .started
        }
        guard speaking, t - lastLoud >= pause else { return .none }
        speaking = false
        return .ended
    }
}
