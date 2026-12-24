# 开发说明 · Development

| 位置 / Path | 用途 / Role |
| --- | --- |
| web | 四端共用的界面、涂写、声音、手记和全年导出 / Shared UI, drawing, audio, journal and exports |
| web/reading-core.js | 阅读库和排期 / Quote selection and scheduling |
| web/reading.js | 读者、单日换句和原生同步 / Profiles, daily swaps and native bridge |
| server | 本地静态站点和可选订单服务 / Local static server and optional orders |
| android · mac · windows · ios | 原生入口和平台桥接 / Native hosts and bridges |
| tools/art | 社区版插画和音频生成器 / Community asset generators |
| tests | Node 测试，订单只使用模拟服务 / Node tests using payment and image fixtures |

## 运行与验证 · Local checks

```sh
node --version
npm test
npm start
```

Node 24+ 即可。仅监听回环地址。默认端口 8788，可通过 PORT 改写。打开 [本机界面](http://127.0.0.1:8788/)，检查语言、风格、换句、画笔和橡皮擦、手记和两种壁纸尺寸。平台脚本及签名条件见 [README](../README.md)。默认服务不接收付费订单。

Use Node 24+. The server binds to loopback. Set PORT to override 8788. Open [the calendar](http://127.0.0.1:8788/), check both languages, styles, swaps, pen, eraser, journal and both wallpaper shapes. See the [build guide](../README.en.md) for platform requirements. Paid orders are disabled by default.

## 重建小栗素材 · Rebuild Pip assets

已附生成结果，平时无需运行。修改 [绘图源码](../tools/art/pip.js) 后，在有 Swift 和 WebKit 的 macOS 上执行下面第一条命令。第二条使用 Node 合成声音。运行会改写插画、动作帧、图标、小组件 JPEG 和声音。编码器和渲染器版本可能导致输出字节不同。

Generated files are checked in. Run the first command on macOS with Swift and WebKit after editing [Pip](../tools/art/pip.js). The second synthesizes the sounds using Node. Rebuilding overwrites day images, frames, icons, widget JPEGs and audio. Renderer and encoder versions can change the bytes.

```sh
swift tools/art/build.swift
node tools/art/audio.mjs
npm test
```

更新语库后同步 ios/Widget/Days 下两份 JSON。修改 Web 文件后给 web/sw.js 中的缓存标识换版本。发布前只分发干净提交。测试密钥和生产密钥分开保存。

Update both JSON files in ios/Widget/Days when changing the default schedule. Bump the cache key in web/sw.js after changing Web assets. Distribute clean commits and keep test and production signing keys separate.
