# 安全问题 · Security policy

请针对当前 main 和 2.2.x 报告。优先通过此仓库的 Security → Report a vulnerability 私下报告。如果按钮暂不可用，只开一个标题为“申请私密安全联系渠道”的空白 Issue，等待维护者提供私密渠道。不要在公开 Issue 或 PR 描述利用步骤、真实订单、照片、凭据、日志或用户数据。

For main and 2.2.x, use Security → Report a vulnerability if enabled. Otherwise open an issue titled “Request private security contact” with no sensitive details. Wait for a private channel. Keep reproduction details, credentials, user data, orders, photos and raw logs out of public issues and pull requests.

请在私下说明受影响版本、运行环境、风险和去除私人数据后的最小复现方法。维护者先确认范围，再修复、回归和协调披露。发现真实密钥外泄时，运营者应先停用并轮换相关密钥。

Privately include version, environment, impact and a minimal reproduction with synthetic data. Maintainers should triage, fix, retest and coordinate disclosure. Operators should revoke and rotate exposed secrets promptly.
