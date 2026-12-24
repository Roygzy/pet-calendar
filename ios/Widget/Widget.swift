import WidgetKit
import SwiftUI

struct FubaoEntry: TimelineEntry {
    let date: Date
    let page: CalendarPage
    let image: Data?
}

struct DailyProvider: TimelineProvider {
    static let pages: [String: CalendarPage] = {
        guard let u = Bundle.main.url(forResource: englishUI ? "english" : "calendar", withExtension: "json", subdirectory: "Days"),
              let data = try? Data(contentsOf: u) else { return [:] }
        return (try? JSONDecoder().decode([String: CalendarPage].self, from: data)) ?? [:]
    }()

    private func entry(at date: Date, readings: [String:CalendarPage]? = nil) -> FubaoEntry {
        let key = FubaoDates.key(on: date)
        let file = Bundle.main.url(forResource: key, withExtension: "jpg", subdirectory: "Days")
        return FubaoEntry(date: date, page: readings?[key] ?? Self.pages[key] ?? .first,
                          image: file.flatMap { try? Data(contentsOf: $0) })
    }
    func placeholder(in context: Context) -> FubaoEntry { entry(at: Date()) }
    func getSnapshot(in context: Context, completion: @escaping (FubaoEntry) -> Void) {
        completion(entry(at: Date(), readings: ReadingYear.read(ReadingYear.groupURL)))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<FubaoEntry>) -> Void) {
        let saved = ReadingYear.read(ReadingYear.groupURL)
        let entries = FubaoDates.schedule(from: Date()).map { entry(at: $0, readings: saved) }
        // Leave one spare entry in case the next timeline arrives late.
        completion(Timeline(entries: entries, policy: .after(entries[max(0, entries.count - 2)].date)))
    }
}

struct FubaoEntryView: View {
    @Environment(\.widgetFamily) private var family
    @Environment(\.widgetRenderingMode) private var rendering
    @Environment(\.showsWidgetContainerBackground) private var showsBackground
    let entry: FubaoEntry
    var body: some View {
        FubaoCard(page: entry.page, photo: entry.image, small: family == .systemSmall,
                  useSystemInk: rendering != .fullColor || !showsBackground)
            .containerBackground(for: .widget) { FubaoPaper(month: entry.page.mo) }
            .widgetURL(URL(string: "petcalendarcommunity27://today"))
    }
}

@main
struct FubaoDailyWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: FubaoDates.kind, provider: DailyProvider()) { entry in
            FubaoEntryView(entry: entry)
        }
        .configurationDisplayName(Text(localized("小栗日历","Pet Calendar")))
        .description(Text(localized("每天一幅小栗插画，一句名言。轻点打开今天的日历。","Daily Pip art and words. Tap to open today.")))
        .supportedFamilies([.systemSmall, .systemMedium])
        .contentMarginsDisabled()
    }
}

