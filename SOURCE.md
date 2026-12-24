# 对应源码与部署 · Corresponding source

## 获取 · Access

主界面底部选择「源码」，免费下载当前版本的源代码 ZIP 或查阅完整许可证，无需注册、付款和上传照片。压缩包可离线导出。连接远程生成服务后，该页面也显示相应服务的源码链接。Node 服务器提供不需要令牌的 GET /source.zip 和 GET /license。API 响应通过 Link 响应头提示位置。

Choose **Source** in the bottom navigation to export this version’s corresponding source ZIP for free and read the license. No account, payment or photos are required. The download works offline. When a generation endpoint is configured the panel also links to its service source. The Node server provides public GET /source.zip and GET /license endpoints and advertises them in Link response headers.

## 重建 · Rebuild

完整 Git 仓库含预生成的演示素材。内置 ZIP 提供维护用源文件和生成脚本，省去可自动生成的插画、应用图标、音频文件、源码包本身和文档截图。解压进入 pet-calendar 目录，使用 Node 24 及以上版本和 macOS 上的 Swift、WebKit 重新生成素材。然后依照 [构建说明](README.md) 编译。系统编解码器差异可能影响图像字节。

The full Git tree ships with generated art. The embedded ZIP contains preferred editable sources and build scripts. It omits reproducible images, icons, audio bundles, itself and documentation screenshots. Extract it into a clean folder, enter pet-calendar and use Node 24+ and macOS with Swift and WebKit for asset generation. See [build instructions](README.en.md). Image bytes may vary by encoder.

```sh
node tools/source.mjs
swift tools/art/build.swift
node tools/art/audio.mjs
node --test tests/*.test.mjs
node server/app.mjs
```

## 修改与再部署 · Modified deployments

1. 修改时记录版本和变动日期。核对 [清单](tools/source-files.txt)，新增必要的源码、依赖、构建和安装脚本。确认其中不含密钥、订单、日志、个人数据、私有配置和签名文件。清单以外的文件不会自动纳入。
2. 从干净检出运行 `node tools/source.mjs` 生成 web/source-bundle.js，运行 `node tools/source.mjs --check` 并提交。本地快照需要与实际服务器和客户端版本一致。切勿在已写入凭据的工作区生成。正式模式在内置包与清单文件不一致时拒绝启动。
3. 保留醒目的免费源码入口，反向代理将 /source.zip 和 /license 转给相应服务，确保远程用户不需登录即可取得修改版对应源码。独立服务和客户端版本各自提供对应源码。分发二进制时另行核对 AGPL 第 6 条及适用的安装信息义务。参阅 [许可全文](LICENSE)。

1. Document changes and dates. Audit [the manifest](tools/source-files.txt) for all required sources, dependencies, build and installation scripts. Files outside it are not picked up automatically. Never add credentials, orders, logs, private configuration, personal data or signing keys.
2. On a clean checkout run `node tools/source.mjs`, then `node tools/source.mjs --check` and commit web/source-bundle.js. Never generate it in a tree with embedded credentials. Live mode rejects stale listed sources.
3. Keep the free source offer prominent. Forward /source.zip and /license to the appropriate backend without authentication. Each modified client or service must offer the corresponding sources for the version in use. For binary distribution also review section 6, including installation information where applicable. See the [license text](LICENSE).
