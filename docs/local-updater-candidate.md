# Issue #516 — 本机更新隔离基础（候选）

候选已增加版本判定、固定来源下载、隔离暂存及托管版本切换。尚未接入现有启动入口、生产更新界面或正式发布。原启动方式、学习数据及 VPS 不变。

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

## 第二阶段：固定 GitHub 来源与候选包（ce0039d5 三平台与 Required 通过）
- 新增 updater_remote.py：固定仓库 API，查询 main、比较已安装 SHA 的前向祖先关系，核对当前 main 的 Required push workflow 及实际 required-checks job。拒绝旧 SHA、失败/未完成最新 run、分叉/降级、缺失验证。网络/限流异常由未来界面处理，不能阻断学习启动。
- 正式候选包约定为非 draft、非 prerelease 的 GitHub Release，tag 为 local-update-<完整 SHA>，必须是指向当前已验证 main 的轻量 tag；仅接受 manifest.json、math-explorer.zip，要求 GitHub API 返回 uploaded、精确 size 和 sha256 digest，并与清单交叉验证。没有对应 release 显示等待发布。本阶段不创建 release、不变更仓库发布权限，也不声称 SHA256 等同独立签名。信任边界仍为 GitHub HTTPS 与仓库发布权限；生产启用前须决定签名/防回退/发布授权。
- Transport 不接受外部输入 URL、token、任意跳转或 HTTP。API 禁重定向；release 下载仅可转至预设 GitHub CDN。限制 JSON、包字节数、socket timeout 与读循环 deadline（非硬实时绝对上限）；失败清理私有临时文件。重新检查 release 后仅调用隔离暂存，不执行程序或替换安装。
- build_local_update.py 从精确 Git commit 导出所有已跟踪 dist/ 与 scripts/server.py，拒绝非普通文件及遗漏，忽略 dirty/untracked 工作区，生成包和清单并实测暂存。CI 三平台跑合成测试、Linux 额外构建真实 checkout 候选；未正式发布。完整资源依赖、实际 Mac/Windows 安装、签名及发布权限仍待核验。
- 手工候选构建（仅本地文件）：python3 scripts/build_local_update.py --commit <40位SHA> --output <新的输出目录>。运行测试：python3 -m unittest discover -s tests -p 'test_updater*.py' -v。
- 下一阶段：正式候选发布决策与发行包来源实证、独立安装目录/稳定监管/回退；之后接本机 UI 和真实浏览器数据保全。当前模块尚未用于运行中的产品。

## 第三阶段：独立托管版本及回退（待验）
- updater_install.py / updater_child.py 是独立稳定控制层候选，保持在发行 payload 外。没有接入当前启动脚本或浏览器 API。初始化仅允许 Git 工作树外的空专用目录。versions/ 为独立槽位，staging/ 为专用暂存，state.json 以同目录临时文件、fsync、原子 replace 保存 active/previous；不原地覆盖运行目录或访问浏览器数据。禁止另一个控制器同时持有安装锁。
- 仅信任同一控制器的已校验暂存结果，adopt 不接受外部任意目录。启动实际版本的 scripts/server.py，校验本机 /health 的 app、version、精确 project_root 及自有进程仍活着，成功才提交版本指针。保持同一端口，绝不停止其他监听程序。版本启动失败或指针写入失败重启旧版；当前版本下次启动失败时尝试保留的上一版本；手工回退也须重新验证健康。
- 子进程使用私有 stdin 管道监控控制器，EOF 退出；控制器仅可结束自身创建的进程。旧槽位保留，暂不实现自动删除。原子状态替换和管道监控不是任意断电、磁盘损坏或恶意本机进程的完整防护；尚未验证真实浏览器资源/SW 同版本与持续学习现场、启动后的长期稳定性，不以 /health 代替产品验收。
- 测试用合成包、真实 server.py 子进程及临时端口，覆盖重复控制器、开发目录拒绝、外部 payload 拒绝、真实同端口切换和手动回退、候选启动失败、状态写入失败、重启恢复、端口冲突、管道 EOF 退出；未涉及真实用户数据。CI 继续三平台运行，不改变 Required。
- 后续：确定正式发布/真实性政策及稳定控制器首装与更新兼容规则，接入受授权的本机维护入口与安全的后台执行队列，浏览器更新前保存现场、切换后验证准确资源 release 及同一 origin/profile 记录逐值保全。现有本机启动方式及 VPS 不变。

## 第三阶段跨平台修复（待重验）
- e27f52d 的 Required 成功，Linux 25/25；Windows 5 项在尚未启动子进程的端口预探测 connect(timeout=0.3) 超时；macOS 5 项在子进程健康探测超时，原日志不足以确定根因。不能把这两平台算作通过。
- 移除启动前的 connect 推断，让实际子进程绑定端口；Windows 托管子进程使用 SO_EXCLUSIVEADDRUSE，拒绝与已有 listener 共用端口。父控制器用直接数字 loopback HTTP，校验随机私有探测标记、原 app/version/root 与自身子进程状态；不能接受别的服务的普通 health。新增普通 health 不泄露探测标记及故障启动日志回归。
- 捕获子进程无缓冲日志及最后连接异常，失败收尾后保留有限尾部诊断；原有9项隔离回退用例保留，不延长测试期限或跳过真实服务器验收。macOS 原因仍待新 CI 证据；Windows 独占端口的重启兼容亦须实测。

## 第三阶段第二轮跨平台定位与修复（待重验）
- 15b63e1 的 Required 47614164233 成功，但 updater 47614164225 Linux 通过、macOS 和 Windows 各6项失败。两平台子进程日志均到达 server.main；Mac 仍 timeout，Windows 子进程退出码 3221225477（0xC0000005）。前一轮没有解决问题，不算通过。
- Python HTTPServer.server_bind 会在 TCP bind 后调用 socket.getfqdn(host)，可能触发 socket.gethostbyaddr；本机固定 IPv4 loopback 并不需要此解析。托管路径改用 TCPServer.server_bind 并显式填写 HTTP server_name/server_port，保留 Windows 独占端口与私有探测标记验证。正常 server.py / 学习界面不改。故障原因仍须以新实机 CI 对照确认，不能把该疑点当成已证实的根因。
- 新增实际 server 模块的禁止 reverse DNS 注入用例；继续保留所有27项测试。加入独立 updater_diagnostics.py 在各平台分别运行真实数值 TCP 子进程与未修改 server.py 的 getfqdn 前后诊断；为托管子进程补 bind/listen 阶段、原生异常 faulthandler 与启动期间线程栈。诊断不替换原门禁，不忽略原失败、不开启发布。

## 第三阶段第三轮：Windows 字符编码和退出故障（待重验）
- 9b98b97 的 Required 47614646817 成功；updater 47614646881 的 macOS 28/28 与 Linux 28/28 通过，Windows 21/28（7 项失败）。Mac 原版 server.py 对照的线程栈明确停在 socket.getfqdn -> HTTPServer.server_bind；数字 TCP 对照成功，托管路径绕过 DNS 后测试通过，确认这轮 Mac 启动问题原因。
- Windows 日志显示数字 TCP bind/listen 成功；原版 server.py 对照和托管子进程均在第74行打印中文启动信息时产生 cp1252 UnicodeEncodeError，托管退出还触发 _enter_buffered_busy（stdin BufferedReader 锁与 daemon watchdog），进程退出码 0xC0000005。数字 TCP echo 首次对照也未完整成功，不能据此宣称 Windows 网络已验证。
- 托管子进程以 -X utf8 启动，显式把重定向 stdout/stderr 设为 UTF-8；watchdog 使用 os.read，不获取 BufferedReader 锁；专用子进程正常返回/异常路径记录诊断与明确退出码，再使用 os._exit 退出，避免和阻塞 watchdog 一起进入解释器 finalization。原版 server.py、学习数据与启动入口不改。
- 新增实际中文启动日志、异常中文日志/退出码检查，保留全部28项现行用例（新增后30项）与 EOF 退出、独占端口、切换回退等断言。诊断数字 echo 处理 TCP 分段和提前断连，并增加 Windows 原版 server.py + UTF-8 对照，不改变诊断非门禁性质。不扩大既有启动测试时限。新 HEAD 尚未验证，Windows 同端口重绑及剩余连接行为待实证；不合并、不推进 UI、不发布。

## 第四阶段：本机更新入口（候选，待验）
- 92a15cc 的 Mac/Windows/Linux 30项测试（47615094541）及 Required（47615094516）均成功。启动和回退模块据此继续开发。
- 新增独立托管控制器 updater_control.py 与极简维护页面 updater_ui.py。选择独立 loopback 端口承载页面和接口，学习应用仍在原 127.0.0.1:43827；这样更新期间页面仍能显示状态，不修改学习地图、SW、用户存储或原 Git 开发入口。维护页提供打开数学探索、当前/最新/上一版本、检查更新、立即更新、回退和明确结果；启动不联网。所有动作均需显式点击，更新/回退要求用户先保存、导出备份并关闭学习页面，不承诺自动保存未提交现场。
- 严格 Host/Origin、随机每进程令牌、JSON POST、固定动作和目标版本、串行执行、无 CORS、CSP/防嵌入；网络错误和拒绝不会执行任意命令。只在独立托管模式有入口，不在 VPS 静态页面添加按钮。旧代码与学习浏览器 origin 保持不变。
- 首装是候选工程命令，仅从可信本地包与可信完整 commit SHA 初始化空专用目录；复制稳定控制器及双击启动脚本到安装目录，运行实际版本并打开维护页。不会迁移或覆盖已有 Git 工作区。现有正常启动方式仍可用。维护页本身是托管版本的入口，不在学习地图上增加控件。旧服务占用43827时仍需用户明确退出旧服务。
- 候选安装示例（仅在独立验收环境，未正式上线）：在已确认可信且含控制器代码的 checkout 根目录执行 python3 scripts/build_local_update.py --commit "$(git rev-parse HEAD)" --output /tmp/math-candidate-516，随后 python3 scripts/updater_control.py init --root "$HOME/math-install-candidate-516" --package-dir /tmp/math-candidate-516 --commit "$(git rev-parse HEAD)"。双击新目录中的启动数学探索.command 或 Start Math Explorer.cmd；默认保持原学习 origin，隔离测试时用 controller/updater_control.py run --port <独立端口> --open 与独立浏览器 profile。Python 3.11+。不得拿任意下载包作为可信首装。
- 新增4组实际 HTTP 控制器测试：独立初始化、请求安全/拒绝、真实同端口旧新切换与回退、下载/启动失败保护，远端用合成 GitHub 响应，未做真实 Release 下载。现有30项均保留。实际浏览器学习数据、SW release 混用防护及正式发行包发布/真实性仍是生产门槛；不启动自动发布，不合并 Draft，不声称当前已有正式用户入口。

## 第五阶段：真实浏览器整体验收（待验）
- 849e647 的三平台34项及 Required 47619354702 / 47619354632 成功。
- 维护页“打开数学探索”先进入同一学习 origin 的只读版本交接页面，校验实际 server /health、版本槽位、预期 release worker 激活且完整，再进入原 #space。避免更新后旧 Service Worker 把缓存中的旧 JS 和新页面混合；交接失败显示重试，不清除学习记录或强制清空 SW/缓存。仅托管启动新增路由，原 server.py/数学页面/学习记录不改。相同离线标识只允许 dist 内容完全一致，防止缓存身份复用。更新和回退仍要求先关闭学习页。
- 新增同 release 不同 dist 拒绝测试（Python 三平台共35组），新增 Linux Chromium 集成：以 d97de314 / bdcb1e3c 两个确切历史 Git commit 生成真实 ZIP、通过模拟 GitHub 响应进行实际维护按钮点击、真实进程同端口切换、真实 SW、原生学习尝试/保存解释/草稿/导出备份逐值比较、离线重新加载及回退。仅模拟远端 API/资产传输，没有模拟包内容、学习交互或 SW。保留此前全部检查；不声称通过，最新 HEAD CI 待验。
- GitHub 尚未建立正式 release，真实 HTTPS 下载、正式发布策略及用户 Mac/Windows 实际安装尚未验收。候选控制器仍在独立 Draft，不修改正式启动或主线。

## 第五阶段重复验收修复（待验）
- 348a4ba 的独立 updater run 47619887555 全部成功：三平台35项；Linux真实 Chromium 7个验收点（学习记录及备份升级前后同SHA、离线、回退均通过）。但 Required run 47619887558 的 targeted job 145988450417 在已完成正常升级及离线后，回退重开页面等待 /#space 超时；Required失败，不可发布。尚无法确认该次具体根因。
- 托管交接页改为 /health?open=1&version=<SHA>，利用现有 worker 对 /health 路径的明确网络直通合同，避免缓存交接文档。版本化 /sw.js?release=... 请求仅允许当前槽位的离线版本名，拒绝旧 worker 自动更新 URL 获取当前槽位的不同版本脚本（409），正确版本直接返回无缓存脚本。普通 /health、学习地址和普通 Git 启动不变。
- 在原90秒交接期限内处理旧 worker 自动更新与明确注册竞争；始终要求正确 worker URL、激活/控制状态和完整缓存，不清空学习数据/缓存、不减少断言。新增1项实际服务端交接及过期 worker URL拒绝测试，总36组；浏览器增加三次过期 worker 请求拒绝检查，实际地图 ready 断言及失败时 URL、worker state、缓存和页面文字诊断。独立与 Required 两条浏览器路径都保留。新 HEAD 尚未通过，不将上述风险修复冒充已定位原超时根因。

## 第六阶段：正式发行包准备（待验）
- d907866 的 Required 47620390745（含独立 targeted Chromium）和 updater 47620391152（三平台36项、独立真实 Chromium）均成功。此前回退超时未在这两次重验复现；不是对所有环境零故障的承诺。
- 新增仅 main 人工确认触发的 Publish Math Explorer local update workflow。选择当前准确 SHA，要求同一 SHA 的正式 push Required 以及 local updater 的最近一次 main push 或手动检查全部成功（三平台和真实 Chromium）；构建并暂存验证精确 Git tree 包，创建唯一轻量 tag 与 draft Release，交叉核对两个上传资产的 GitHub digest/size 后重新核对 main 与检查，再公开。已有 tag 不移动、不覆盖资产、不自动删除失败草稿；失败需维护者核对。发布后以匿名客户端使用真实 HTTPS 查询、下载、校验并暂存同一 SHA，失败记录为失败而不是静默宣布发布成功。若发布时 main 已变化，客户端继续拒绝过期候选。只发布本机更新，VPS 和普通 Git 开发入口不变。
- 采用固定公开仓库 GitHub HTTPS、仓库发布权限、准确 commit/tag/CI 与 GitHub asset SHA-256 作为 v1 信任边界；不宣称独立密码学签名，也不能抵御仓库权限被完全攻陷。客户端不存储或发送 token。发行流程令牌只供仓库维护 workflow 使用。
- CI Linux 构建后保留未公开的候选包 artifact（仅验收用途；PR merge checkout SHA 不等于已授权 main 正式发行）。新增3项发布门禁/摘要/失败不写入测试，总39项，原36项和真实浏览器检查不减。该工作流尚未实际 dispatch，不能宣称真实发行成功。
- 用户 Mac 实机验收应在独立 worktree/安装目录/浏览器 profile/端口上先确认维护页面和打开学习，不覆盖已有安装。参照 README；只有后续 main 正式包存在后才能实际测试从 GitHub 更新。当前 Draft 未合并，当前 GitHub 无 Releases。
