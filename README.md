# Pet Calendar · 爱宠日历 2027

[English](README.en.md) · [服务与成本 / Service & costs](SERVICE.md) · [授权与来源 / Credits](NOTICE.md) · [贡献 / Contribute](CONTRIBUTING.md) · [隐私 / Privacy](PRIVACY.md) · [安全 / Security](SECURITY.md)

把自己的宠物照片做成一整年的日历。挑选喜欢的诗句和格言，每天画几笔、写手记，或把 365 张壁纸打包送人。社区版默认使用小栗（Pip）和本地合成的声音。也可以直接选自己的照片，免费功能无需账号或服务密钥。

## 下载与安装 · v2.3.0

[English downloads & setup](README.en.md) · [立即打开在线日历](https://roygzy.github.io/pet-calendar/) · [全部发行文件](https://github.com/Roygzy/pet-calendar/releases/tag/v2.3.0) · [SHA-256 校验值](https://github.com/Roygzy/pet-calendar/releases/download/v2.3.0/SHA256SUMS.txt)

| 设备 | 获取日历 | 安装及首次启动 |
| --- | --- | --- |
| **Mac** · macOS 14+ | [下载通用 DMG](https://github.com/Roygzy/pet-calendar/releases/download/v2.3.0/PetCalendar-2.3.0-macOS-universal.dmg) | 支持 Apple 芯片和 Intel。打开磁盘映像，把 **Pet Calendar Community** 拖进「应用程序」，弹出映像后从「应用程序」打开。 |
| **Windows 10 / 11** · x64 | [下载安装程序](https://github.com/Roygzy/pet-calendar/releases/download/v2.3.0/PetCalendar-2.3.0-Windows-x64-Setup.exe) · [免安装 ZIP](https://github.com/Roygzy/pet-calendar/releases/download/v2.3.0/PetCalendar-2.3.0-Windows-x64.zip) | 需要 Edge 或 Chrome。运行安装程序，选择语言，完成后从桌面或开始菜单启动。免安装版请先解压，再运行 `PetCalendar-2027.exe`。 |
| **鸿蒙** · 手机和平板 | [浏览器打开](https://roygzy.github.io/pet-calendar/) · [开发者 HAP](https://github.com/Roygzy/pet-calendar/releases/download/v2.3.0/PetCalendar-2.3.0-HarmonyOS-unsigned.hap) | 普通用户用系统浏览器打开。HAP 未签名，仅供开发调试。见下方鸿蒙说明。 |
| **iPhone / iPad** | [在 Safari 中打开](https://roygzy.github.io/pet-calendar/) | 用 Safari 打开，点「分享」→「添加到主屏幕」。若显示「作为 Web App 打开」，请开启，再点「添加」。从主屏幕图标启动。 |
| **Android 9+** | [下载已签名 APK](https://github.com/Roygzy/pet-calendar/releases/download/v2.3.0/PetCalendar-2.3.0-Android.apk) | 请更新 Android System WebView，在「下载」中打开 APK 并安装。仅当你确认下载来源且系统允许时，为本次使用的浏览器或文件管理器授权安装。完成后可关闭该授权。 |

<a href="https://roygzy.github.io/pet-calendar/"><img src="docs/iphone-qr.png" width="138" alt="扫码在手机上打开小栗日历" /></a>

**扫码在手机上打开。** iPhone 请用 Safari。首次从主屏幕启动时保持联网，直到「更多」底部显示「离线资源已就绪」。[Apple 安装说明](https://support.apple.com/zh-cn/guide/iphone/iphea86e5236/ios)

**安装提示**　Mac 版使用本地临时签名，尚未通过 Apple 公证。Windows 版尚无发布者数字签名，系统可能提示未知发布者。只从本项目下载，并核对上面的校验值。若 Mac 阻止打开，请参阅 [Apple 官方指引](https://support.apple.com/zh-cn/102445)。请保留系统防护，受管理设备可直接使用网页版。

**iOS 原生版仅供开发者。** [下载未签名 IPA](https://github.com/Roygzy/pet-calendar/releases/download/v2.3.0/PetCalendar-2.3.0-iOS-unsigned.ipa) 适用于 iOS 17+ 真机，包含小组件，无法点击直接安装。需用自己的 Apple 团队和描述文件为 App 与扩展签名。建议下载 [同版本 Xcode 源码](https://github.com/Roygzy/pet-calendar/archive/refs/tags/v2.3.0.zip) 并按下方说明构建。主屏幕 Web App 不包含原生小组件和快捷指令。

## 鸿蒙与国内手机

| 使用环境 | 推荐方式 |
| --- | --- |
| **HarmonyOS NEXT / HarmonyOS 5 及以上** | 用华为浏览器打开[在线日历](https://roygzy.github.io/pet-calendar/)，收藏页面。首次加载后，在「更多」查看离线状态。只有浏览器提供「添加到桌面」时才可创建快捷方式。不支持 APK 的系统请使用此入口。 |
| **支持安装 APK 的华为设备、小米、OPPO、vivo 等** | 使用[签名 APK](https://github.com/Roygzy/pet-calendar/releases/download/v2.3.0/PetCalendar-2.3.0-Android.apk)。需要系统允许安装 Android 应用和较新的 WebView。免费功能不依赖 Google Play 服务。 |
| **微信内打开** | 可浏览日历，点右上角分享图标 →「微信分享图」→ 长按保存。下载文件或录音受限时，点微信右上角「…」选择在系统浏览器打开。 |
| **鸿蒙开发者** | [未签名 HAP](https://github.com/Roygzy/pet-calendar/releases/download/v2.3.0/PetCalendar-2.3.0-HarmonyOS-unsigned.hap) 适用于 API 12+ 的手机与平板工程。真机需华为签名和匹配的 Profile，无法从网页直接安装。当前未上架华为应用市场。见[构建与签名](#鸿蒙工程)。 |

**2027 农历和节气**　点击月份下的农历，或打开「更多 → 农历、节气与节日」。中文默认显示，英文可以单独开启。点节日可跳到当天，也可把[中文日历文件](https://github.com/Roygzy/pet-calendar/releases/download/v2.3.0/PetCalendar-2027-zh.ics)或[英文日历文件](https://github.com/Roygzy/pet-calendar/releases/download/v2.3.0/PetCalendar-2027-en.ics)导入支持 iCalendar 的应用。37 个全天事件包含 24 节气和 13 个节日，按中国标准时间对应的日期编排，不含调休安排或个人内容。数据核对自[香港天文台 2027 年对照表](https://www.hko.gov.hk/tc/gts/time/calendar/pdf/files/2027.pdf)。

**分享给亲友**　「微信分享图」生成 1080 × 1080 图片，只含当天宠物、日期、名句和出处。点击系统分享，选择微信等已安装且可用的应用。也可先保存图片，再到聊天窗口或朋友圈选择。没有绑定微信账号或接入微信 SDK。网页版与各个应用的数据分开保存。

**访问 GitHub 较慢时**　可由可信的亲友转交已校验的安装文件。站点管理员可下载[静态站点 ZIP](https://github.com/Roygzy/pet-calendar/releases/download/v2.3.0/PetCalendar-2.3.0-Web.zip)，解压到独立 HTTPS 站点或子目录，使用默认首页 `index.html`。首次访问需要联网，之后以「离线资源已就绪」为准。包内含全部本地日历资源，无需外部 CDN。请保留源码入口、许可证和第三方声明。没有单独的中国大陆镜像。

## 第一次使用

1. 轻点、滑动或长按小栗，体验轻弹、抚摸和抓挠。用顶部滑杆分别设置音乐和音效。Mac 按 ⌘D 切换桌面和窗口模式，按 ⌘Q 退出。
2. 点名句下的风格或「换一句」。点「涂写」画画，点「手记」写字或录音。仅在录音时需要麦克风权限。
3. 点「我的宠物」选择 2 至 3 张照片制作自己的日历。右上角「分享」可保存单张壁纸或生成全年 ZIP。GitHub Pages 版默认只在本机处理照片，未连接付费服务。
4. 「更多」→ English 可切换界面。不同设备、浏览器和应用的数据独立保存。卸载或清理数据前请先导出。

## 开源与商业授权

© 2026 Pet Calendar contributors · [GNU AGPL 第 3 版](LICENSE) · AGPL-3.0-only

本项目允许遵守 AGPL 的商业使用和收费，在法律允许范围内不提供担保。分发修改版及通过网络向用户提供交互式修改版时，请按许可提供相应源码。应用底部「源码」可免费导出，服务端提供 /source.zip。详见 [源码与部署](SOURCE.md)。

若需要不同的闭源分发或托管权利，可与具备权利的许可方另行签署[商业许可](COMMERCIAL.md)。[贡献者协议](CLA.md)适用于提交上游的贡献。[品牌声明](BRAND.md)说明产品版福宝素材的边界。第三方诗词数据保留上游 MIT 声明，详见 [来源](NOTICE.md)。

<p align="center">
  <img src="docs/home.png" alt="小栗日历一月一日" width="270" />
  <img src="docs/styles.png" alt="选择温情和诗意两种风格" width="270" />
</p>

## 两步试用

安装 Node.js 24 或更新版本，在仓库根目录运行

```sh
node server/app.mjs
```

打开 [本机日历](http://127.0.0.1:8788/)。无需下载 npm 依赖。默认以离线模式启动，收费服务关闭。服务端的支付和模型接入用于自行部署，正式运营前请阅读 [服务说明](SERVICE.md)。


小栗日历 2.3.0 是一套可以在本机使用的双语日历。小栗版有 365 幅程序生成的小栗插画。自定义版可以使用自己的宠物照片，或连接收费服务生成 10 个不同姿态，用每日花饰、配色、日期和名句排成全年 365 页。五个平台共用 web 目录中的界面、内容和导出逻辑。

## 选择自己的每日一句

1. 点名句下的风格标签，或打开「更多 → 每日一句 · 选风格」。可以单选或混合励志与行动、格言与警句、人生哲思、温情与陪伴、诗意与自然。先看当天预览，再点「应用到全年」。点「取消」会放弃本次偏好修改。
2. 中文库有 376 条，英文库有 402 条。默认各选 365 条，全年无重复。选定风格少于 365 条时，读完一轮后循环，界面会显示条数。点「重排全年」可以重新随机排序。更换风格、重排和恢复默认会清空该读者当前语言的单日替换。
3. 只想改手头的这一天，点「换一句」。点正文查看出处和手记提示，也能「恢复当天原句」。手动替换优先挑选日历里没有用过的句子。全年搜索、单张图片、分享手记和全年壁纸都会使用当前编排。已导出的文件保持原样。
4. 同一设备可「添加读者」，按读者和语言在本机分别保存风格、顺序和单日选择。新读者获得新的随机顺序。读者之间共用手记、录音、涂写和宠物，个人偏好不提供隐私隔离。清除应用数据会删除偏好。
5. 在「更多」切换语言。英文内容选自英语原作和传统英语谚语，每条有英文思考题和查阅链接。中文保留原有出处、解读、部分原文和 39 个外部链接。查阅外部版本需要联网，切换风格和抽句离线免费，不调用模型。

## 制作第一套日历

1. 在「我的宠物」输入昵称，选择同一只宠物的 2 至 3 张照片，建议正面和侧面各一张。单张不超过 20 MB。选用清晰、主体居中、背景简单且没有人物和住址的照片。
2. 点「免费制作照片版」。图像只在设备里处理。日历在同一设备上保留小栗和最近一只自定义宠物，换宠物前请先导出旧版。点「使用小栗」可来回切换。
3. 轻点、滑动、长按可与宠物互动。小栗有专属动作和合成提示音，自定义宠物使用光环、粒子、提示文字和音符。音量可单独调节，涂写可撤销、擦除、清空。桌面端鼠标移到右侧滑杆图标可打开互动与声音。
4. 「更多」里点 English 切换语言。选好读者和名句风格，确认预览后应用到全年。
5. 点右上角分享，选手机竖屏或电脑横屏，再点「生成全年壁纸 ZIP」。请保持窗口打开，进度到 365 后点「保存或分享 ZIP」。Android 使用系统文件保存器，之后可在文件管理器分享。手机竖图 860 × 1864，电脑横图 1920 × 1080，以日期命名。
6. 全年 ZIP 不含手记、语音、涂写和订单。免费照片版会显示昵称和处理后的照片，AI 版会显示昵称和生成的图画。当天壁纸可带涂写。单独分享手记时包含手记正文。录音从当天条目逐个导出。卸载或清除数据可能丢失本机记录。

日历以设备的月日预览 2027 同一天，遇 2 月 29 日取 2 月 28 日。停留在今天会自动跟随日期，翻看旧日期后点「今天」恢复。系统壁纸文件本身是静态的，互动在应用里进行。

## iPhone 小组件同步

主应用和 Widget 扩展默认各有中英文日历，按系统语言显示。要让小组件跟随应用的选句，在 Xcode 的两个目标中添加 App Groups 能力，选择同一个已注册的群组，在工程的 Build Settings 中新增 READING_APP_GROUP 并填写该群组标识。应用仅共享当前日历的日期、句子和出处。WidgetKit 安排刷新时间。未配置群组时，小组件使用内置日历，应用和壁纸快捷指令仍可使用自选内容。

## 平台说明

- Windows 用独立的浏览器配置打开日历，使用本机地址 127.0.0.1 和端口 45237。关闭窗口即可退出。启动器不更改系统壁纸，不安装后台服务。
- Mac 社区版与原应用独立安装，原有数据和全局快捷键不会自动迁移。
- iPhone 原生版请打开 `ios/Fubao.xcodeproj`，设置自己的 `FUBAO_APP_ID`，为主应用与小组件选择同一开发团队，然后选择 iPhone 运行。小组件和「今日小栗壁纸」快捷指令使用小栗，自定义爱宠可在应用内查看和导出。

## 构建

无需安装 npm 包。以下命令在项目根目录执行，输出默认写到 build。可用 OUT 设置绝对输出路径。脚本要求 POSIX shell、zip 及相应编译工具。

```sh
node --test tests/*.test.mjs
sh tools/installer.sh
sh tools/dmg.sh
sh tools/android.sh
sh tools/ios-package.sh
```

- Windows 脚本使用 Go 交叉编译，在 Go 1.27.5 验证。Windows 安装程序另需 NSIS 3（含简体中文语言包）。Apple 平台需要 macOS、Xcode 和命令行工具。
- Android 脚本需要 JDK 17、Android SDK 35、Build Tools 35。将 JAVA_HOME、ANDROID_JAR、BT、KEYSTORE 分别设为 JDK 目录、android.jar 文件、构建工具目录和自己的签名文件的绝对路径。通过安全环境注入 KS_PASS，密钥库仅含一把同密码的签名密钥。测试和生产签名分开管理。
- iPhone 工程相对引用上一级 web 目录，解压时保留完整目录结构。设备未签名构建不能直接安装。苹果设备上的系统相册、文件选择器和分享表单语言由系统决定。

## 开发资料

[目录结构和素材重建](docs/DEVELOPMENT.md) · [更新记录](CHANGELOG.md) · [贡献指南](CONTRIBUTING.md)

## 鸿蒙工程

在项目根目录执行 `sh tools/harmony.sh --prepare`，再用 DevEco Studio 打开 `harmony` 目录。修改网页后先运行 `node tools/source.mjs`，再执行准备命令同步资源。命令行构建需 Node 24、JDK 17 和[鸿蒙命令行工具](https://developer.huawei.com/consumer/cn/doc/harmonyos-guides-V13/ide-commandline-get-V13/)。确保 ohpm 和 hvigorw 在 PATH 中，设置 DEVECO_SDK_HOME 指向工具下的 sdk，运行 `sh tools/harmony.sh`。若工具内置的 Node 版本较低，将 CALENDAR_NODE 设为 Node 24 的绝对路径。

手机和平板应用用 ArkTS 和 ArkWeb 加载包内资源。仅当用户选择录音时申请麦克风权限，使用系统文件保存器和分享面板。真机调试请使用自己的唯一包名、开发团队及[匹配设备的调试签名](https://developer.huawei.com/consumer/cn/doc/app/agc-help-add-debugprofile-0000001914423102/)。商店分发另需发布签名和审核。密钥与签名配置请保存在仓库外。CI 使用带固定 SHA-256 的第三方镜像工具链，产物不含 SDK。自行构建可使用华为官方工具。

运行 `sh tools/site.sh` 可生成静态 ZIP 和两种语言的 .ics 文件。启用站点离线功能需要 HTTPS。
