import Foundation

var englishUI: Bool { !(Locale.preferredLanguages.first ?? "en").hasPrefix("zh") }
func localized(_ zh:String,_ en:String)->String { englishUI ? en : zh }

struct CalendarPage: Codable {
    let mo: Int
    let day: Int
    let dow: Int
    let q: String
    let source: String

    var isEnglish: Bool { !q.unicodeScalars.contains { (0x3400...0x9FFF).contains(Int($0.value)) } }
    var month: String { "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(separator:" ").map(String.init)[mo-1] }
    var weekday: String { isEnglish ? ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][dow] : ["一", "二", "三", "四", "五", "六", "日"][dow] }
    var fullDate: String { isEnglish ? "\(weekday), \(month) \(day), 2027" : "2027 年 \(mo) 月 \(day) 日，星期\(weekday)" }
    static let first = englishUI
        ? CalendarPage(mo: 1, day: 1, dow: 4, q: "Nothing great was ever achieved without enthusiasm.", source: "Ralph Waldo Emerson · Circles")
        : CalendarPage(mo: 1, day: 1, dow: 4, q: "长风破浪会有时，直挂云帆济沧海。", source: "李白《行路难·其一》")
}

enum FubaoDates {
    static let kind = "FubaoCalendarDaily"
    static var local: Calendar {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = .autoupdatingCurrent
        return c
    }
    static func key(on date: Date, calendar: Calendar = local) -> String {
        let m = calendar.component(.month, from: date)
        let d = calendar.component(.day, from: date)
        return String(format: "%02d-%02d", m, m == 2 ? min(d, 28) : d)
    }

    // Construct each new local midnight with Calendar, including across DST changes.
    static func schedule(from now: Date, calendar: Calendar = local) -> [Date] {
        let start = calendar.startOfDay(for: now)
        return [now] + (1...7).compactMap { offset in
            calendar.date(byAdding: .day, value: offset, to: start).map { calendar.startOfDay(for: $0) }
        }
    }
}


// Only the current calendar text crosses to WidgetKit. No profile names, photos or diary data.
enum ReadingYear {
    static let filename = "selected-readings-2027.json"
    static var groupURL: URL? {
        guard let name = Bundle.main.object(forInfoDictionaryKey: "ReadingGroup") as? String,
              name.hasPrefix("group.") else { return nil }
        return FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: name)?
            .appendingPathComponent(filename)
    }
    static var localURL: URL? {
        FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask).first?
            .appendingPathComponent(filename)
    }
    static func decode(_ data: Data) -> [String:CalendarPage]? {
        guard data.count < 400_000,
              let pages = try? JSONDecoder().decode([String:CalendarPage].self, from: data),
              pages.count == 365 else { return nil }
        var weekday = 4 // Friday, 1 January 2027
        for (month, length) in [31,28,31,30,31,30,31,31,30,31,30,31].enumerated() {
            for d in 1...length {
                let key = String(format: "%02d-%02d", month+1, d)
                guard let p = pages[key], p.mo == month+1, p.day == d, p.dow == weekday,
                      !p.q.isEmpty, !p.source.isEmpty, p.q.count <= 256, p.source.count <= 180
                    else { return nil }
                weekday = (weekday + 1) % 7
            }
        }
        return pages
    }
    static func read(_ url: URL?) -> [String:CalendarPage]? {
        guard let url, let data = try? Data(contentsOf: url) else { return nil }
        return decode(data)
    }
    static func save(_ data: Data, to url: URL) throws -> Bool {
        if (try? Data(contentsOf: url)) == data { return false }
        try FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
        try data.write(to: url, options: .atomic)
        return true
    }
}

