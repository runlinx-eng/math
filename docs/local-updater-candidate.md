# Issue #516 — 本机更新隔离基础（候选）

当前阶段仅实现纯版本判定及更新包暂存；未接入运行中的本地服务、设置界面、下载或安装。原启动方式、学习数据及 VPS 不变。

## 包合同 v1（候选）
- JSON 清单字段仅 schema=1、repository=runlinx-eng/math、commit（40 位小写十六进制 SHA）、size（正整数）、sha256（64 位小写十六进制）。清单由未来的可信发布解析层提供；SHA-256 校验完整性，不等同签名或真实性证明。
- ZIP 仅包含相对于包根的 dist/ 中普通文件和 scripts/server.py。不包含目录记录、符号链接、用户数据或 Git 目录。必需文件检查只是最低烟测，正式发布须确认完整文件清单和资源依赖。大小和文件数上限为暂定保护值，须用真实发行包验证。
- 版本判定只接受与当前 main 和独立验证 SHA 一致的包。verified 参数必须来自未来的可信解析层，不得取自网页请求；本模块没有验证 GitHub Actions 或发布签名，不作反回退保证。
- stage_package 接收本地下载完成的文件，仅写入调用方控制的专用私有暂存目录。先流式复制及核验长度/摘要，再检查 ZIP 路径、类型、大小和重名冲突，最后解包；成功返回独立 payload 路径，调用方负责后续清理。不执行包内代码，不移动运行版本。
- 测试使用合成 ZIP 和旧版本哨兵；不接触真实浏览器数据。运行：python3 -m unittest discover -s tests -p test_updater.py -v

## 下一阶段
1. 实际 main/Required SHA 可信解析、发布包生成及完整资源清单，确定真实性与回滚防护策略。
2. 固定来源 HTTPS 下载，限制重定向、字节、时间和失败行为；验证真实包在 Mac/Windows 的尺寸及路径兼容。
3. 独立安装目录、稳定监管程序、崩溃安全的切换/回退；不得覆盖 Git 工作区。
4. 本机维护入口及同源授权请求；真实 Chromium 的同一 origin/profile、SW 更新及旧记录/备份保全。
5. 通过适用 Required 和独立实机验收后才可正式启用。当前代码不构成可更新的软件。

## 第二阶段：固定 GitHub 来源与候选包（待验）
- 新增 updater_remote.py：固定仓库 API，查询 main、比较已安装 SHA 的前向祖先关系，核对当前 main 的 Required push workflow 及实际 required-checks job。拒绝旧 SHA、失败/未完成最新 run、分叉/降级、缺失验证。网络/限流异常由未来界面处理，不能阻断学习启动。
- 正式候选包约定为非 draft、非 prerelease 的 GitHub Release，tag 为 local-update-<完整 SHA>，必须是指向当前已验证 main 的轻量 tag；仅接受 manifest.json、math-explorer.zip，要求 GitHub API 返回 uploaded、精确 size 和 sha256 digest，并与清单交叉验证。没有对应 release 显示等待发布。本阶段不创建 release、不变更仓库发布权限，也不声称 SHA256 等同独立签名。信任边界仍为 GitHub HTTPS 与仓库发布权限；生产启用前须决定签名/防回退/发布授权。
- Transport 不接受外部输入 URL、token、任意跳转或 HTTP。API 禁重定向；release 下载仅可转至预设 GitHub CDN。限制 JSON、包字节数、socket timeout 与读循环 deadline（非硬实时绝对上限）；失败清理私有临时文件。重新检查 release 后仅调用隔离暂存，不执行程序或替换安装。
- build_local_update.py 从精确 Git commit 导出所有已跟踪 dist/ 与 scripts/server.py，拒绝非普通文件及遗漏，忽略 dirty/untracked 工作区，生成包和清单并实测暂存。CI 三平台跑合成测试、Linux 额外构建真实 checkout 候选；未正式发布。完整资源依赖、实际 Mac/Windows 安装、签名及发布权限仍待核验。
- 手工候选构建（仅本地文件）：python3 scripts/build_local_update.py --commit <40位SHA> --output <新的输出目录>。运行测试：python3 -m unittest discover -s tests -p 'test_updater*.py' -v。
- 下一阶段：正式候选发布决策与发行包来源实证、独立安装目录/稳定监管/回退；之后接本机 UI 和真实浏览器数据保全。当前模块尚未用于运行中的产品。
