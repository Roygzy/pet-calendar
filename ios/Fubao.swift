import SwiftUI
import WidgetKit
import WebKit
import AVFoundation
import AppIntents
import UniformTypeIdentifiers

struct CalendarRoute {
    let token = UUID()
    let preview: Bool
}

@main
struct FubaoApp: App {
    @State private var route: CalendarRoute?
    var body: some Scene {
        WindowGroup {
            CalendarHost(route: route).ignoresSafeArea(.container, edges: .all).preferredColorScheme(.light)
                .onOpenURL { url in
                    guard url.scheme == "petcalendarcommunity27", let host = url.host,
                          ["today", "widgets"].contains(host) else { return }
                    route = CalendarRoute(preview: host == "widgets")
                }
                .onReceive(NotificationCenter.default.publisher(for: NSNotification.Name.NSSystemTimeZoneDidChange)) { _ in
                    WidgetCenter.shared.reloadTimelines(ofKind: FubaoDates.kind)
                }
        }
    }
}

struct CalendarHost: UIViewControllerRepresentable {
    let route: CalendarRoute?
    func makeUIViewController(context: Context) -> PhoneController { PhoneController() }
    func updateUIViewController(_ uiViewController: PhoneController, context: Context) {
        if let route { uiViewController.route(route) }
    }
    static func dismantleUIViewController(_ uiViewController: PhoneController, coordinator: ()) {
        uiViewController.detach()
    }
}

final class PhoneController: UIViewController, WKNavigationDelegate, WKUIDelegate {
    let root = Bundle.main.resourceURL!.appendingPathComponent("web",isDirectory:true)
    private var web: WKWebView!
    private var recorder: AVAudioRecorder?
    private let bridge = Bridge()
    private var handledRoute: UUID?
    private var queuedRoute: CalendarRoute?
    private var ready = false

    func route(_ request: CalendarRoute) {
        guard handledRoute != request.token else { return }
        queuedRoute = request
        openIfReady()
    }
    private func openIfReady() {
        guard ready, let request = queuedRoute, viewIfLoaded?.window != nil else { return }
        queuedRoute = nil
        handledRoute = request.token
        let open = { [weak self] in
            self?.web.evaluateJavaScript(request.preview ? "void previewWidget()" : "openTodayFromWidget()", completionHandler: nil)
        }
        if presentedViewController is UIHostingController<WidgetGuide> {
            dismiss(animated: false) { open() }
        } else { open() }
    }
    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        openIfReady()
    }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        ready = true
        openIfReady()
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.websiteDataStore = .default()
        config.userContentController.addScriptMessageHandler(bridge,contentWorld:.page,name:"fubaoIOS")
        bridge.owner = self
        web = WKWebView(frame:view.bounds, configuration:config)
        web.autoresizingMask = [.flexibleWidth,.flexibleHeight]
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        web.navigationDelegate = self
        web.uiDelegate = self
        web.isOpaque = false
        view.backgroundColor = UIColor(red:1, green:0.98, blue:0.945, alpha:1)
        view.addSubview(web)
        web.loadFileURL(root.appendingPathComponent("index.html"),allowingReadAccessTo:root)
    }
    func detach() {
        recorder?.stop()
        web?.configuration.userContentController.removeScriptMessageHandler(forName:"fubaoIOS",contentWorld:.page)
    }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        ready = false
        webView.reload()
    }
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy)->Void) {
        guard let u = action.request.url else { decisionHandler(.cancel);return }
        if u.isFileURL && u.standardizedFileURL.path.hasPrefix(root.path+"/") {
            decisionHandler(.allow)
        } else {
            decisionHandler(.cancel)
            if action.navigationType == .linkActivated && u.scheme == "https" { UIApplication.shared.open(u) }
        }
    }
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if navigationAction.navigationType == .linkActivated,let u=navigationAction.request.url,u.scheme=="https" {
            UIApplication.shared.open(u)
        }
        return nil
    }
    func receive(_ request:[String:Any],reply:@escaping(Any?,String?)->Void) {
        switch request["action"] as? String {
        case "readings":
            guard let text = request["pages"] as? String, let data = text.data(using: .utf8),
                  ReadingYear.decode(data) != nil, let url = ReadingYear.localURL
            else { reply(false,nil); return }
            do {
                _ = try ReadingYear.save(data, to: url)
                if let shared = ReadingYear.groupURL, try ReadingYear.save(data, to: shared) {
                    WidgetCenter.shared.reloadTimelines(ofKind: FubaoDates.kind)
                }
                reply(true,nil)
            } catch { reply(false,nil) }
        case "previewWidget":
            guard presentedViewController == nil,
                  let payload = request["page"] as? String, let bytes = payload.data(using: .utf8),
                  let page = try? JSONDecoder().decode(CalendarPage.self, from: bytes),
                  (1...12).contains(page.mo), (1...31).contains(page.day), (0...6).contains(page.dow),
                  let imageString = request["image"] as? String, let photo = Data(base64Encoded: imageString)
            else {reply(nil, localized("小组件预览暂不可用","Preview unavailable"));return}
            let guide = UIHostingController(rootView: WidgetGuide(page:page,picture:photo))
            guide.overrideUserInterfaceStyle = .light
            present(guide,animated:true)
            reply(true,nil)
        case "share":
            var items:[Any] = []
            if let text=request["text"] as? String,!text.isEmpty { items.append(text) }
            let folder=FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString,isDirectory:true)
            do {
                try FileManager.default.createDirectory(at:folder,withIntermediateDirectories:true)
                for f in request["files"] as? [[String:String]] ?? [] {
                    guard let name=f["name"],!name.contains("/"),
                          ["jpg","md","m4a","webm","zip","ics"].contains((name as NSString).pathExtension),
                          let bytes=Data(base64Encoded:f["data"] ?? ""),!bytes.isEmpty else {continue}
                    let file=folder.appendingPathComponent(name)
                    try bytes.write(to:file,options:.atomic)
                    if name.hasSuffix(".jpg"),let image=UIImage(data:bytes){items.append(image)}
                    else{items.append(file)}
                }
            } catch {reply(nil,error.localizedDescription);return}
            guard !items.isEmpty,presentedViewController==nil else{reply(nil,localized("无法分享","Cannot share"));return}
            let panel=UIActivityViewController(activityItems:items,applicationActivities:nil)
            panel.popoverPresentationController?.sourceView=view
            panel.popoverPresentationController?.sourceRect=CGRect(x:view.bounds.midX,y:view.bounds.midY,width:1,height:1)
            panel.completionWithItemsHandler={_,_,_,_ in try? FileManager.default.removeItem(at:folder)}
            present(panel,animated:true)
            reply(true,nil)
        case "record":
            guard recorder==nil else {reply(nil,localized("正在录音","Recording"));return}
            AVAudioApplication.requestRecordPermission { [weak self] allowed in
                DispatchQueue.main.async {
                    guard let self=self,allowed,UIApplication.shared.applicationState != .background else {
                        reply(nil,localized("请允许使用麦克风","Allow microphone access"));return
                    }
                    let audio=AVAudioSession.sharedInstance()
                    do {
                        try audio.setCategory(.playAndRecord,mode:.default,options:[.defaultToSpeaker])
                        try audio.setActive(true)
                        let file=FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString+".m4a")
                        let mic=try AVAudioRecorder(url:file,settings:[AVFormatIDKey:kAudioFormatMPEG4AAC,AVSampleRateKey:44100,AVNumberOfChannelsKey:1,AVEncoderBitRateKey:96000])
                        guard mic.record() else{throw CocoaError(.fileWriteUnknown)}
                        self.recorder=mic
                        reply(true,nil)
                    }catch{
                        self.resetAudio()
                        reply(nil,error.localizedDescription)
                    }
                }
            }
        case "stop":
            guard let mic=recorder else{reply(nil,localized("没有正在进行的录音","No recording"));return}
            recorder=nil;mic.stop();resetAudio()
            do{
                let data=try Data(contentsOf:mic.url)
                reply(data.base64EncodedString(),nil)
                try? FileManager.default.removeItem(at:mic.url)
            }catch{reply(nil,error.localizedDescription)}
        default:reply(nil,localized("不支持的操作","Unsupported"))
        }
    }
    private func resetAudio(){
        let audio=AVAudioSession.sharedInstance()
        try? audio.setActive(false,options:.notifyOthersOnDeactivation)
        try? audio.setCategory(.ambient)
    }
}

@MainActor final class Bridge:NSObject, WKScriptMessageHandlerWithReply {
    weak var owner:PhoneController?
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage, replyHandler: @escaping (Any?,String?)->Void) {
        guard let owner=owner,message.frameInfo.isMainFrame,let u=message.frameInfo.request.url,
              u.isFileURL,u.standardizedFileURL.path==owner.root.appendingPathComponent("index.html").standardizedFileURL.path,
              let request=message.body as? [String:Any] else{replyHandler(nil,localized("无效请求","Invalid request"));return}
        owner.receive(request,reply:replyHandler)
    }
}

// Configure this action in a personal time-of-day automation before Set Wallpaper.
struct TodayWallpaper:AppIntent {
    static var title:LocalizedStringResource = "Pet wallpaper · 今日小栗壁纸"
    static var description=IntentDescription("Get today’s wallpaper. 获取今日壁纸。")
    static var openAppWhenRun:Bool = false
    @MainActor func perform() async throws -> some IntentResult & ReturnsValue<IntentFile> {
        let name = FubaoDates.key(on: Date())
        guard let url=Bundle.main.url(forResource:name,withExtension:"jpg",subdirectory:"Days"),
              let json=Bundle.main.url(forResource:englishUI ? "english":"calendar",withExtension:"json",subdirectory:"Days"),
              let day=ReadingYear.read(ReadingYear.localURL)?[name] ?? ReadingYear.read(json)?[name],
              let photo=UIImage(contentsOfFile:url.path) else{throw CocoaError(.fileNoSuchFile)}
        let format=UIGraphicsImageRendererFormat()
        format.scale=3
        let data=UIGraphicsImageRenderer(size:CGSize(width:430,height:932),format:format).jpegData(withCompressionQuality:0.91) { ctx in
            UIColor(red:1,green:0.98,blue:0.93,alpha:1).setFill()
            ctx.fill(CGRect(x:0,y:0,width:430,height:932))
            photo.draw(in:CGRect(x:40,y:225,width:350,height:350),blendMode:.multiply,alpha:1)
            func line(_ s:String,_ y:CGFloat,_ size:CGFloat){
                let p=NSMutableParagraphStyle();p.alignment = .center
                (s as NSString).draw(in:CGRect(x:26,y:y,width:378,height:120),withAttributes:[.font:UIFont.systemFont(ofSize:size,weight:.medium),.foregroundColor:UIColor.brown,.paragraphStyle:p])
            }
            line(day.fullDate,608,18);line(day.q,658,21);line(day.source,789,15)
        }
        return .result(value:IntentFile(data:data,filename:name+".jpg",type:.jpeg))
    }
}
