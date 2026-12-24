# 参与贡献 · Contributing

1. 从 main 新建分支，一次处理一个问题。请先查看 [开发说明](docs/DEVELOPMENT.md)。用 Node 24+ 运行 `npm test`，再用 `npm start` 检查中英文界面。无需安装依赖。
2. 修改名句时保留作者、作品、版本和来源。英文直接选英语作品。不要提交权属不清的图片、字体、录音或文字。随 PR 列出来源、许可和验证过程。
3. 测试时只用合成数据。禁止提交私照、录音、原始日志、签名、访问令牌或订单。安全问题按 [SECURITY.md](SECURITY.md) 处理。
4. PR 要说明影响范围、验证步骤和已知限制。请尊重贡献者，针对问题讨论。合并前请阅读 [CLA v1.0](CLA.md)，在自己的 PR 中明确同意 AGPL 社区发布和商业再许可。若涉及雇主或其他作者，请先获得相应授权。

1. Branch from main and keep each change focused. See the [developer guide](docs/DEVELOPMENT.md). With Node 24+, run `npm test`, then `npm start` and inspect both languages. No dependency installation is needed.
2. Keep author, work, source and edition for readings. Select English passages from English-language originals. Document rights and provenance for all new material.
3. Use synthetic fixtures only. Never include personal photos, recordings, raw logs, signing material, tokens or orders. Follow [SECURITY.md](SECURITY.md) for security reports.
4. Describe scope, verification and limits. Be respectful and discuss the work. Read [CLA v1.0](CLA.md) and explicitly accept the AGPL community grant and commercial relicensing terms in your PR before merging. Secure authorization from employers and coauthors where applicable.

改动发布源码后运行 `node tools/source.mjs` 并提交更新的源码包。维护者合并前须核对实际作者、第三方声明和授权记录。请勿仅凭 CI 勾选判定签约。

After source changes, run `node tools/source.mjs` and commit the refreshed bundle. Maintainers must check the authors, third-party notices and acceptance record before merge. A green check alone is insufficient.
