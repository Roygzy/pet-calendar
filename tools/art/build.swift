// Run from repository root on macOS: swift tools/art/build.swift
import AppKit
import WebKit
let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let config = WKWebViewConfiguration()
config.websiteDataStore = .nonPersistent()
let web = WKWebView(frame: CGRect(x:0,y:0,width:512,height:512),configuration:config)
let root = URL(fileURLWithPath:FileManager.default.currentDirectoryPath)
func read(_ path: String) -> String {
    try! String(contentsOf:root.appendingPathComponent(path), encoding:.utf8)
}
func write(_ path:String, _ data: Data) {
    try! data.write(to:root.appendingPathComponent(path),options:.atomic)
}
func js(_ source:String,_ done:@escaping (Any)->Void) {
    web.callAsyncJavaScript(source,arguments:[:],in:nil,in:.page) { result in
        switch result {
        case .success(let value): done(value)
        case .failure(let error): print(error);exit(1)
        }
    }
}
func decoded(_ value:String) -> Data {
    Data(base64Encoded:String(value.split(separator:",")[1]))!
}
func json(_ value:Any) -> String {
    String(data:try! JSONSerialization.data(withJSONObject:value,options:[.sortedKeys,.withoutEscapingSlashes]),encoding:.utf8)!
}
func chunk(_ type:String, _ data:Data) -> Data {
    var n = UInt32(data.count+8).bigEndian
    return Data(type.utf8)+Data(bytes:&n,count:4)+data
}
func icons() {
    let sizes=[16,32,64,128,180,192,256,512,1024]
    js("return \(sizes).map(s=>window.draw(1,s,-1,true))") { result in
        var blocks=Data()
        let codes=[16:"icp4",32:"icp5",64:"icp6",128:"ic07",256:"ic08",512:"ic09",1024:"ic10"]
        for (s,uri) in zip(sizes,result as! [String]) {
            let data=decoded(uri)
            if let code=codes[s] { blocks.append(chunk(code,data)) }
            if [180,192,512,1024].contains(s) { write("web/media/icon\(s).png",data) }
            if s==1024 { write("ios/Assets.xcassets/AppIcon.appiconset/icon.png",data) }
        }
        write("mac/Fubao.icns",chunk("icns",blocks))
        print("365 days, 48 frames and app icons prepared")
        exit(0)
    }
}
func month(_ m:Int) {
    if m>12 {
        js("return Array.from({length:48},(_,i)=>window.draw(0,320,i))") { result in
            write("web/art/poses.js",Data("const poses=\(json(result))\n".utf8))
            icons()
        }
        return
    }
    js("return window.calendar.filter(x=>x.mo===\(m)).map(d=>[String(d.tile),d.date.slice(5),window.draw(d.seq-1)])") { result in
        var art=[String:String]()
        for row in result as! [[String]] {
            art[row[0]]=row[2]
            write("ios/Widget/Days/\(row[1]).jpg",decoded(row[2]))
        }
        write("web/art/m\(m).js",Data("Object.assign(art,\(json(art)))\n".utf8))
        month(m+1)
    }
}
web.loadHTMLString("<!doctype html><title>Calendar art</title>",baseURL:nil)
DispatchQueue.main.asyncAfter(deadline:.now()+0.5) {
    js(read("web/days.js")+"\n"+read("tools/art/pip.js")+"\nwindow.draw=portrait;window.calendar=days;return days.length") { count in
        precondition(count as? Int == 365)
        month(1)
    }
}
DispatchQueue.main.asyncAfter(deadline:.now()+120) { exit(2) }
app.run()
