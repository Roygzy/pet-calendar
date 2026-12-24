import SwiftUI
import ImageIO

private extension Color {
    init(rgb: Int) {
        self.init(.sRGB, red: Double(rgb >> 16) / 255, green: Double(rgb >> 8 & 255) / 255,
                  blue: Double(rgb & 255) / 255, opacity: 1)
    }
}
struct FubaoPaper: View {
    let month: Int
    var body: some View {
        let tint = [0xFFDEC2, 0xFFDCD5, 0xE0EACE, 0xFBD9D9, 0xD4EADD, 0xD9F1EA,
                    0xDCE9FB, 0xFFE3A9, 0xFFE6C4, 0xFBD7B3, 0xF9D7D1, 0xFBDAC2][month - 1]
        LinearGradient(colors: [Color(rgb: 0xFFFAF1), Color(rgb: 0xFFFDF8), Color(rgb: tint)],
                       startPoint: .bottomLeading, endPoint: .topTrailing)
    }
}

struct FubaoCard: View {
    let page: CalendarPage
    let photo: Data?
    let small: Bool
    var useSystemInk = false
    private var ink: Color { useSystemInk ? .primary : Color(rgb: 0x422C20) }
    private var warm: Color { useSystemInk ? .primary : Color(rgb: 0xB44022) }
    private var muted: Color { useSystemInk ? .secondary : Color(rgb: 0x80593E) }

    private var portrait: some View {
        GeometryReader { g in
            let s = min(g.size.width, g.size.height)
            ZStack {
                if !useSystemInk {
                    Circle().fill(Color.white.opacity(0.58)).padding(s * 0.045)
                    Circle().stroke(Color(rgb: 0xCD7950).opacity(0.23), lineWidth: 1)
                        .padding(s * 0.025)
                }
                if let photo,
                   let source = CGImageSourceCreateWithData(photo as CFData, nil),
                   let raster = CGImageSourceCreateImageAtIndex(source, 0, nil) {
                    Image(decorative: raster, scale: 1, orientation: .up)
                        .resizable().interpolation(.high).scaledToFit()
                        .padding(s * 0.025)
                        .blendMode(useSystemInk ? .normal : .multiply)
                } else {
                    Image(systemName: "pawprint.fill").font(.system(size: s * 0.44)).foregroundStyle(warm)
                }

            }
            .frame(width: s, height: s)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
    }

    private func quotation(size: CGFloat, centered: Bool) -> some View {
        let chars = Array(page.q)
        let breaks = chars.indices.filter { "，；。！？".contains(chars[$0]) && $0 > 1 && $0 < chars.count - 3 }
        let best = breaks.min { abs(2 * ($0 + 1) - chars.count) < abs(2 * ($1 + 1) - chars.count) }
        var text = page.q
        if chars.count > 9, let best, max(best + 1, chars.count - best - 1) <= 11 {
            text = String(chars.prefix(best + 1)) + "\n" + String(chars.dropFirst(best + 1))
        }
        return Text(verbatim: text).font(.system(size: size, weight: .semibold, design: .serif))
            .lineSpacing(1.6).multilineTextAlignment(centered ? .center : .leading)
            .lineLimit(page.isEnglish ? 4 : 3).minimumScaleFactor(page.isEnglish ? 0.56 : 0.72).allowsTightening(true)
            .foregroundStyle(ink)
    }

    private func compact(_ u: CGFloat) -> some View {
        VStack(spacing: 3*u) {
            HStack(spacing: 0) {
                VStack(spacing: 0) {
                    Text(verbatim: page.isEnglish ? page.month : "\(page.mo)月").font(.system(size: 13*u, weight: .semibold)).foregroundStyle(ink)
                    Text(verbatim: String(format: "%02d", page.day))
                        .font(.custom("Baskerville-SemiBold", fixedSize: 37*u)).foregroundStyle(warm)
                        .frame(height: 39*u)
                    Text(verbatim: "2027").font(.system(size: 11.5*u, weight: .medium)).foregroundStyle(muted)
                }.frame(width: 46*u).padding(.leading, 11*u)
                portrait.padding(.trailing, 7*u)
            }
            .frame(maxHeight: .infinity)
            quotation(size: page.q.count > 19 ? 13.1*u : 14.4*u, centered: true)
                .frame(maxWidth: .infinity, minHeight: 34*u, maxHeight: (page.q.count > 19 ? 50 : 39)*u)
                .padding(.horizontal, 12*u)
        }
        .padding(.top, 9*u).padding(.bottom, 12*u)
    }

    private func regular(_ u: CGFloat) -> some View {
        HStack(spacing: 2*u) {
            VStack(alignment: .leading, spacing: 2*u) {
                HStack(spacing: 8*u) {
                    Text(verbatim: String(format: "%02d", page.day))
                        .font(.custom("Baskerville-SemiBold", fixedSize: 46*u))
                        .foregroundStyle(warm).frame(height: 47*u)
                    VStack(alignment: .leading, spacing: 2*u) {
                        Text(verbatim: page.isEnglish ? "\(page.month) 2027" : "2027 年 \(page.mo) 月").font(.system(size: 12*u, weight: .medium))
                        Text(verbatim: (page.isEnglish ? "" : "星期")+page.weekday).font(.system(size: 13*u, weight: .semibold))
                    }.foregroundStyle(ink)
                }
                Spacer(minLength: 1)
                quotation(size: (page.q.count > 20 ? 15.5 : 17.5)*u, centered: false)
                    .frame(maxWidth: .infinity, alignment: .leading)
                Spacer(minLength: 1)
                Text(verbatim: page.source)
                    .font(.system(size: 11.8*u, weight: .medium))
                    .lineLimit(2).minimumScaleFactor(0.82).foregroundStyle(muted)
            }.padding(.vertical, 14*u).padding(.leading, 18*u)
            portrait.frame(width: 150*u,height: 150*u).padding(.trailing, 9*u)
        }
    }

    var body: some View {
        GeometryReader { g in
            let u = min(g.size.height/158, g.size.width/(small ? 158 : 338))
            Group {
                if small { compact(u) } else { regular(u) }
            }.frame(width: g.size.width, height: g.size.height)
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("\(page.fullDate)。\(page.q) \(page.source)")
        .accessibilityHint(Text(localized("打开小栗日历","Open calendar")))
    }
}

