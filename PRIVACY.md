# 数据流 · Data flow

## 本机 · Local use

免费照片模式在设备里缩放图片并排版。宠物、画作、文字和录音保存在本机应用或浏览器存储中。读者只隔离选句偏好，共用手记、录音、涂写和宠物。没有内置分析或广告 SDK。选择外部出处会访问第三方网站。打开在线版本会向站点请求静态文件。配置服务后可能请求价格。

Local photo mode resizes pictures and composes pages on the device. The app uses browser or app storage for pets, drawings, text and audio. Reader profiles separate reading preferences only. There is no bundled analytics or advertising SDK. Source links visit third-party sites. Loading a hosted copy retrieves its files from that host. A configured service may receive price queries.

## 选择分享或生成 · Sharing and optional services

- 全年壁纸含宠物图像、昵称及每日一句。分享单页可能包含涂写。分享手记或录音前请检查接收方。iOS 可选共享容器仅同步日历日期、句子和出处。
- Annual exports include pet images, names and selected readings. Individual pages can include drawings. Check the recipient before sharing notes or recordings. Optional iOS widget sync shares only dates, quotations and sources.
- 模拟订单仅在本机服务中处理。正式订单会联系运营者的服务和支付商，用户确认并完成付款后的图像生成会发送缩放后的照片给服务端和模型提供方。当前服务端在 SQLite 中保存订单索引、输入摘要和生成结果约 24 小时，启动及运行期间清理过期项。备份、第三方留存和支付记录由相应运营者管理。
- Demo orders use a local process. Live checkout contacts the operator and payment processor. Rendering after consent and payment sends resized photos to the server and model provider. SQLite holds order metadata, input digests and results for about 24 hours. Expired records are purged on startup and periodically. Backups, provider retention and payment records follow their operators’ policies.
- 清理应用数据前请先导出。删除本机记录不会删除已发送的副本。托管方须另行说明身份、联系渠道、处理目的、服务商、保存周期和删除途径。详见 [服务说明](SERVICE.md)。
- Export before clearing local storage. Clearing the app does not recall shared copies. Each operator must document contacts, purposes, processors, retention and deletion for their own deployment. See the [service guide](SERVICE.md).

## 鸿蒙、日历与分享 · HarmonyOS, calendars and sharing

鸿蒙应用从包内加载日历，录音时请求麦克风权限。用户选定的接收应用可见分享的图片或文件。分享图会显示当日宠物（可能是你的照片）和名句，不带手记、录音或涂写。安卓与鸿蒙的分享功能会在私有缓存保留临时图片，后续使用时清理超过一天的临时文件。系统日历文件仅含节日和节气。没有微信登录或自动发布。

The HarmonyOS app loads bundled calendar files and asks for microphone access for recording. Apps you select can read shared content. The square card includes the pet, which may be your photo, and the daily reading. It omits notes, recordings and sketches. Android and HarmonyOS use a private cache for sharing and clean up temporary files over a day old on subsequent use. Calendar files contain only festivals and solar terms. There is no WeChat login or automatic posting.
