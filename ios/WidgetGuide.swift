import SwiftUI

struct WidgetGuide: View {
    let page: CalendarPage
    let picture: Data
    @Environment(\.dismiss) private var dismiss
    var body: some View {
        NavigationStack {
            GeometryReader { g in
                let width = min(365, g.size.width - 36)
                let height = width * 158 / 338
                ScrollView {
                    VStack(spacing: 18) {
                        Text(localized("预览  ·  \(page.mo) 月 \(page.day) 日","Preview · \(page.month) \(page.day)"))
                            .font(.subheadline.weight(.medium)).foregroundStyle(.secondary)
                        sample(small: true).frame(width: height, height: height)
                        sample(small: false).frame(width: width, height: height)
                        VStack(alignment: .leading, spacing: 10) {
                            Text(localized("添加到主屏幕","Add to Home Screen")).font(.headline)
                            Text(localized("长按主屏幕空白处，轻点「编辑」和「添加小组件」。搜索「小栗日历」，滑动选择尺寸后添加。","Hold an empty area of the Home Screen, tap Edit, then Add Widget. Search for Pet Calendar and choose a size."))
                            Text(localized("小组件每天按本地日期显示小栗和名句。轻点它可以打开今天的日历。2027 年以外，预览同月同日的 2027 年日历。","The widget shows Pip and a quote each day. Tap for the corresponding day in 2027."))
                                .font(.footnote).foregroundStyle(.secondary)
                        }
                        .frame(width: width, alignment: .leading).padding(.top, 6)
                    }
                    .frame(maxWidth: .infinity).padding(.vertical, 20)
                }
            }
            .background(Color(red: 0.961, green: 0.933, blue: 0.895))
            .navigationTitle(localized("主屏幕小组件","Widgets"))
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button(localized("完成","Done")) { dismiss() } } }
        }.tint(Color(red: 0.68, green: 0.23, blue: 0.10))
    }
    private func sample(small: Bool) -> some View {
        FubaoCard(page: page, photo: picture, small: small)
            .background(FubaoPaper(month: page.mo))
            .clipShape(RoundedRectangle(cornerRadius: 23, style: .continuous))
            .shadow(color: .brown.opacity(0.09), radius: 4, y: 2)
            .accessibilityHint(small ? localized("小号预览","Small preview") : localized("中号预览","Medium preview"))
    }
}
