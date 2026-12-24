# 收费服务 · Paid portrait service

## 本地体验 / Local demo

```sh
MODE=demo node server/app.mjs
```

[打开本机日历](http://127.0.0.1:8788/) → 我的宠物 → 选图 → 勾选授权 → 模拟订单。演示只在回环地址运行，照片发至本机进程，返回的是照片副本。没有真实扣款或模型调用。关闭进程会清空模拟订单。默认 MODE=offline 禁止创建付费订单。

Open [the local calendar](http://127.0.0.1:8788/), choose My pet, select photos, review consent and simulate an order. Demo mode sends resized images to the loopback process and returns copies. No external AI or payment calls are made. Restarting clears demo orders. The default offline mode rejects orders.

## 一套的价格 / One calendar

| 项目 / Item | RMB |
| --- | ---: |
| 每张成本示例 / Example cost per image | 0.20 |
| 10 张模型成本 / 10 outputs | 2.00 |
| 100% 成本加价 / 100% markup | 2.00 |
| 标价 / Order total | **4.00** |
| 系统标价上限 / Product cap | 5.00 |

示例按每张 20 分假设。运营者须按[实际模型价格](https://help.aliyun.com/zh/model-studio/model-pricing)和所在地区账单调整。定价使用人民币分，输入单价高于 25 分会阻止启动。每单最多 10 个姿态，每个只发一次请求，每次 n=1，不自动重试。首张取 2 至 3 张参考，后续以第一张插画和一张照片为参考，减少输入并尽量保留特征。关闭提示词改写。客户端按日期离线渲染。单价和输出质量需正式试单复核。未扣除手续费、税费、服务器、存储、客服、失败赔付前，模型成本口径毛利率 50%。不承诺实际净利润。

This example assumes 20 fen per image. Check [provider pricing](https://help.aliyun.com/zh/model-studio/model-pricing) for your region. The server uses integer fen and rejects configurations above 25 fen per image. Verify prices before enabling sales. Ten individual requests each allow a single image. The first uses two or three reference views. Later requests pair the first portrait with one photo. Prompt extension is off. The client composes 365 pages locally. A 100% markup on model cost gives 50% gross margin before payment fees, operations, taxes, refunds and storage. Actual profit is unverified.

## 部署 / Deployment

1. 使用具备 CNY 收款条件的商户，核对商户地区、最低交易金额、手续费、结算货币和 4 元实收可行性。当前适配 [Stripe Checkout](https://docs.stripe.com/api/checkout/sessions/create) 和[阿里云百炼北京区图像编辑](https://help.aliyun.com/zh/model-studio/qwen-image-edit-api)。没有接入微信、支付宝直连或应用商店内购。
2. 将 server/.env.example 的字段注入受保护的服务进程。PUBLIC_ORIGIN 填 HTTPS 根域名，不带末尾斜线。DB_FILE 在静态目录、源码目录以外。配置北京区 WORKSPACE_ID、DASHSCOPE_API_KEY 和商户 STRIPE_SECRET_KEY。凭据不要写入网页、App、日志或代码库。
3. 正式模式 MODE=live 使用真实密钥，会发生实际费用。单实例 Node 24 服务在回环地址监听。HTTPS 反向代理转发根目录与 /api/，允许 3.5 MB 请求体和至少 220 秒后端等待。禁用请求正文与授权头日志。在入口按用户限流，按账单给服务商设置独立预算告警。
4. 客户端在「我的宠物 → 生成服务设置」输入该可信域名。浏览器同源访问时自动发现。确认报价，勾选授权，创建订单，打开支付页后回原设备继续订单。请在建单后 24 小时内完成。
5. 服务端查验会话、订单、金额、币种、生产环境、支付和完成状态。支付回跳不能解锁生成。照片在设备端压缩成 768 × 768 JPEG，原始文件、昵称、日记和语音不会发给模型。服务不写入输入照片。SQLite 保存订单索引、照片摘要和生成图，约 24 小时后由运行中的服务清理，重启也会清理过期项。支付方与模型方的记录另按其政策核对。待办照片暂存于原设备，完成或主动清除订单时删除。
6. 同一订单重试会返回已完成的结果。状态不明时保留锁，凭订单号前 12 位与支付记录核对。不要直接重置计数或让用户再次付款。正式运营前补齐支付通知、对账、超时退款、客服、内容审核、隐私和素材授权、应用商店支付方案与签名，完成有授权的真实小额试单。目前没有自动退款或跨设备订单恢复。

Use one Node 24 process behind an HTTPS reverse proxy. Supply environment variables from server/.env.example privately. Keep the database outside the source and web roots. PUBLIC_ORIGIN is the exact HTTPS origin. Configure the Beijing workspace, DashScope key and eligible Stripe merchant. Confirm [CNY presentment and minimums](https://docs.stripe.com/currencies), actual fees and settlement before taking payments. Live mode uses real credentials and incurs real costs. Allow 3.5 MB requests and at least 220 seconds upstream. Disable body and authorization logging. Add per-user rate limits and provider budget alerts.

Use My pet → Generation service to connect trusted packaged clients. Hosted clients use their own origin. After checkout return to the original device and resume within 24 hours. Server verification checks payment, session, amount, reference, currency and completion. Redirects never grant access. The service receives resized JPEGs only after payment, keeps no source images on disk and stores order metadata, input fingerprints and outputs in SQLite for around 24 hours. Expiration runs every minute and on startup. Check third-party retention separately. Pending photos are removed locally on completion or explicit clearing.

Completed slots are reusable. Ambiguous failures lock the slot for review. Match the displayed reference prefix against merchant records. Before launch implement reconciliation, payment notifications, refunds and support, device testing, store-specific billing, moderation, privacy and release signing. Current code does not include native store billing, direct WeChat or Alipay integrations, automatic refunds or order migration. Validate real transactions only with authorization.

## 在线服务源码 · Hosted source

上线前请阅读 [对应源码部署说明](SOURCE.md)。不要在代理层拦截 /source.zip 与 /license。请用无登录的新会话从源码入口验证实际下载，并确认版本与部署一致。收费订单不影响源码访问。生产机密应通过环境变量注入，禁止写入静态文件。

Follow the [source deployment guide](SOURCE.md). Pass through /source.zip and /license. Verify the download as a signed-out visitor and check that it matches the deployment. No purchase is needed for source. Supply production secrets via environment variables outside the static tree.
