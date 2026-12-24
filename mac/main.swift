import AppKit
import WebKit
import UniformTypeIdentifiers

final class CalendarWindow:NSWindow { override var canBecomeKey:Bool { true } }
let app=NSApplication.shared
final class Host:NSObject,NSApplicationDelegate,WKNavigationDelegate,WKUIDelegate,WKScriptMessageHandlerWithReply {
    var window:NSWindow!
    var root=Bundle.main.resourceURL!.appendingPathComponent("web")
    var page:WKWebView!
    var previous:NSRect?
    func applicationDidFinishLaunching(_ notification:Notification){
        let config=WKWebViewConfiguration()
        config.userContentController.addScriptMessageHandler(self,contentWorld:.page,name:"macSave")
        page=WKWebView(frame:.zero,configuration:config)
        page.navigationDelegate=self;page.uiDelegate=self
        window=CalendarWindow(contentRect:NSRect(x:0,y:0,width:1100,height:750),styleMask:[.titled,.closable,.resizable,.miniaturizable],backing:.buffered,defer:false)
        window.title="Pet Calendar 2027 · 小栗日历"
        window.minSize=NSSize(width:375,height:660)
        window.contentView=page;window.center()
        let menu=NSMenu()
        func group(_ title:String)->NSMenu{
            let m=NSMenu(title:title)
            let item=NSMenuItem();item.submenu=m;menu.addItem(item);return m
        }
        let m=group("Pet Calendar")
        m.addItem(withTitle:"Desktop / Window · 桌面 / 窗口",action:#selector(toggleDesktop),keyEquivalent:"d").target=self
        m.addItem(withTitle:"Quit · 退出",action:#selector(NSApplication.terminate(_:)),keyEquivalent:"q")
        let edit=group("Edit · 编辑")
        for (title,key,action) in [("Cut · 剪切","x","cut:"),("Copy · 复制","c","copy:"),("Paste · 粘贴","v","paste:"),("Select All · 全选","a","selectAll:"),("Undo · 撤销","z","undo:")] {
            edit.addItem(withTitle:title,action:Selector((action)),keyEquivalent:key)
        }
        app.mainMenu=menu
        window.isReleasedWhenClosed=false;window.makeKeyAndOrderFront(nil)
        app.activate(ignoringOtherApps:true)
        page.loadFileURL(root.appendingPathComponent("index.html"),allowingReadAccessTo:root)
    }
    @objc func toggleDesktop(){
        if let frame=previous {
            window.level = .normal
            window.styleMask=[.titled,.closable,.resizable,.miniaturizable]
            window.collectionBehavior = []
            window.setFrame(frame,display:true)
            previous=nil;window.makeKeyAndOrderFront(nil)
        }else if let screen=window.screen,!window.styleMask.contains(.fullScreen){
            previous=window.frame
            window.styleMask = [.borderless]
            window.collectionBehavior = [.canJoinAllSpaces,.stationary,.ignoresCycle]
            window.level=NSWindow.Level(rawValue:Int(CGWindowLevelForKey(.desktopWindow))+1)
            window.setFrame(screen.visibleFrame,display:true)
            window.orderFront(nil)
        }
    }
    func applicationShouldHandleReopen(_ sender:NSApplication,hasVisibleWindows flag:Bool)->Bool{
        if previous != nil{toggleDesktop()};window.makeKeyAndOrderFront(nil);return true
    }
    func applicationShouldTerminateAfterLastWindowClosed(_ sender:NSApplication)->Bool{true}
    func webView(_ webView:WKWebView,runOpenPanelWith parameters:WKOpenPanelParameters,initiatedByFrame frame:WKFrameInfo,completionHandler:@escaping ([URL]?)->Void){
        let p=NSOpenPanel();p.allowedContentTypes=[.image];p.allowsMultipleSelection=true
        p.beginSheetModal(for:window){result in completionHandler(result == .OK ? p.urls : nil)}
    }
    func webView(_ webView:WKWebView,decidePolicyFor action:WKNavigationAction,decisionHandler:@escaping (WKNavigationActionPolicy)->Void){
        if let u=action.request.url,u.isFileURL,u.standardizedFileURL.path==root.appendingPathComponent("index.html").path{decisionHandler(.allow);return}
        if action.navigationType == .linkActivated,let u=action.request.url,u.scheme=="https"{NSWorkspace.shared.open(u)}
        decisionHandler(.cancel)
    }
    func userContentController(_ controller:WKUserContentController,didReceive message:WKScriptMessage,replyHandler:@escaping(Any?,String?)->Void){
        guard message.frameInfo.isMainFrame,message.frameInfo.request.url?.isFileURL==true,
              let f=message.body as? [String:String],let name=f["name"],!name.contains("/"),
              let data=Data(base64Encoded:f["data"] ?? ""),!data.isEmpty else{replyHandler(nil,"Invalid file");return}
        let p=NSSavePanel();p.nameFieldStringValue=name
        p.beginSheetModal(for:window){result in
            do{if result == .OK,let url=p.url{try data.write(to:url,options:.atomic)};replyHandler(true,nil)}
            catch{replyHandler(nil,error.localizedDescription)}
        }
    }
}
let host=Host();app.setActivationPolicy(.regular);app.delegate=host;app.run()
