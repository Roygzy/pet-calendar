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
