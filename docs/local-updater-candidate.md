# 本机一键更新（#516）

2026-12-10 用户确认简化：开发测试期不要求学习数据迁移、强制备份或专项数据保全验收；允许必要时手动重置测试数据。默认不主动删除浏览器记录。无需 GitHub Release 或独立发行工作流，旧发行历史保留。VPS、数学代码和普通 Git 工作区不受影响。

## 日常使用

- Mac：双击安装目录的「启动数学探索.command」。
- Windows：双击安装目录的「Start Math Explorer.cmd」。
- 维护页点击「检查更新」，有可用更新时关闭原学习页面，点击「立即更新」，成功后点击「打开数学探索」。
- 新版未通过 Required、网络失败或启动失败时继续使用旧版。需要恢复时点击「回退上一版本」。不需要手动 Git 命令或等维护者发布更新包。

## 一次性首装或旧控制器升级

准备 Python 3.11+，从可信的已合并 main 下载源代码并解压（或使用已更新的可信开发 checkout）。退出旧本机服务，保留旧安装目录，在源代码根目录执行以下命令。新安装目录必须不存在或为空，不覆盖旧安装。旧版更新器仍依赖 Release，因此本次要换用新控制器；以后更新直接在维护页完成。

Mac：

```sh
python3 scripts/updater_control.py install --root "$HOME/math-local-v2"
```

Windows PowerShell：

```powershell
py -3 scripts/updater_control.py install --root "$HOME\math-local-v2"
```

完成后双击新目录的启动脚本。保持原默认学习地址 127.0.0.1:43827。同一浏览器仍可能有以前的学习记录；若确有缓存或数据兼容问题，可在关闭其他学习页后手动清除该站点数据，不要求迁移或恢复测试记录。旧安装保留为首次换控制器的备用入口。

## 最小技术边界

- 固定 GitHub 仓库与 HTTPS codeload 的完整 commit SHA，核验当前 main 的 Required push workflow 和实际 required-checks job；只允许前向版本，明确回退走本机上一版本。
- 下载前后重查；仅选择源 ZIP 的 dist/ 与 scripts/server.py，通过现有安全路径、大小、摘要及隔离暂存检查。包摘要在本机计算，用于暂存完整性，不宣称独立发行签名。下载源代码 ZIP 可能比原发行包大。
- 复用独立控制器、版本目录、启动健康检查、回退、同源请求安全与现有 Chromium 缓存交接；不覆盖 Git 开发目录，不自动删除学习数据。不同内容不得复用同一个离线 release 标识，沿用项目现有 release 同步规范，不另设正式发行流程。
- 仅修改更新器时运行原有适用 Required 与 updater Mac/Windows/Linux 隔离测试、现有 Chromium 集成；不为每次普通数学代码更新增加发布工作流。实机结果另行标注，不以 CI 冒充。
- 历史实现及发行流程见 [旧版文档](https://github.com/runlinx-eng/math/blob/bc6933dbb9f0f8793ed83a2a69cda4c83175a553/docs/local-updater-candidate.md)。
