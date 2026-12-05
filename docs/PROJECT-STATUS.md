# 数学项目状态与仓库治理

**快照日期：** 2026-12-04
**正式产品基线：** `main@303dfe1b10e0acdb8a3fa16abc696bfd8b801738`（V55 正式地图；2026-12-01 题库整改基线仍为 `58122b1286fda3b030cd5188b62903e003759c49`）
**仓库：** [runlinx-eng/math](https://github.com/runlinx-eng/math)

## 1. 当前成果

本阶段数学产品工程收尾完成，转入正常维护。保留单一 3D 知识空间、探索／学习／足迹、现有数学教具、判题、反馈、记录、备份与离线兼容。停止扩展逐题固定教学文案，不重复开发既有能力。

| 项目 | 已交付／盘点数量 |
|---|---:|
| 数学知识及思维节点 | 587 |
| 原始数学关系 | 1,223 |
| 原生学习题 | 1,996 |
| 关联学习任务 | 1,552 |
| 五至六年级主线工程整改 | 400/400 |
| 第三学段拓展静态盘点 | 470/470 |

400/400 是工程合同与台账覆盖，不是 400 道题均由儿童验收；470/470 是静态建档，仍有 3 条复杂控件风险线索（`datavocab:0`、`datasummary:0`、`datasummary:1`），不能当作已确诊缺陷。

[最后一批 #489](https://github.com/runlinx-eng/math/pull/489#issuecomment-7301275208) 的正式 main 独立 Required / fallback 成功；Node 2498/2498、真实 Chromium 三视图启动/状态隔离 20 项、备份安全 44 项通过。候选与 main tree 一致；候选的定向浏览器证据与用户最后三页截图确认可复用，不宣称 main 又运行了完整浏览器矩阵。11 月 30 日用户已有实际纠错、学习记录持久化等验收，不重复安排全面验收。儿童长期学习效果、全题库体验及特殊设备场景尚未全面验证。

### V55 星杯地图阶段结案（2026-12-04）

V55 星杯正式地图由 #494 合入，2026-12-04 用户明确确认体验验收通过，#493 已结案；历史版本依赖审计与保留/归档方案登记为 [#495](https://github.com/runlinx-eng/math/issues/495)，未授权删除。

[#494](https://github.com/runlinx-eng/math/pull/494) 的工程证据：587 个节点坐标指纹、1,223 条源关系复核，45 项布局等检查、45 项实际 Chromium 地图检查、126 项原工作台检查通过。合并后 main 独立 [Required](https://github.com/runlinx-eng/math/actions/runs/47169414518) 与 [P9 fallback](https://github.com/runlinx-eng/math/actions/runs/47169414459) 成功；完整浏览器矩阵未重新运行。用户验收记录见 [#493](https://github.com/runlinx-eng/math/issues/493#issuecomment-7393921796)。保留 V53/V54 明确版本入口、旧学习数据与兼容；本次不扩大为儿童教学效果验收，未核实本机/VPS 实际版本，不部署。

[#497](https://github.com/runlinx-eng/math/pull/497#issuecomment-7395011796) 完成暂停现场保护、足迹课程切换、旧版返回 V55 与长期离线/升级/备份维护修复。最终候选七组验收通过，合并后正式产品 `303dfe1b` 与候选 tree 一致；独立 [Required](https://github.com/runlinx-eng/math/actions/runs/47221853659) 及 [P9 fallback](https://github.com/runlinx-eng/math/actions/runs/47221853662) 均成功。主线未重跑完整浏览器矩阵。复用已确认的 V55 用户验收，不再次安排全量验收；数学内容、判题和历史记录兼容不变。

[#495 只读审计与决策依据](https://github.com/runlinx-eng/math/issues/495#issuecomment-7395011188)：保留 V55 唯一正式维护目标、V53/V54 等历史恢复兼容及共用运行/数据生成代码；根目录 47 个 HTML/JS/CSS 文件已核对直接文本引用，非全仓动态依赖证明。两个独立实验合计约占 dist 跟踪文件大小的 18.66%，旧 V1 app.js 仅约 0.27%。优先决定独立实验是否归档；不为版本数或微小体积收益移除共享代码。涉及现有入口、离线能力或删除的动作须用户确认，并完成全仓检出扫描、缓存升级与历史恢复验证。现阶段未删除、未部署。

### #508 V55 减负与性能优化（2026-12-05，候选待 Mac 终验）

唯一待验收候选为 [#511](https://github.com/runlinx-eng/math/pull/511)。已合并主线为 `953399950952f9bfeea2a17c0fd6474d547c7362`（#513 标签样式、独立 Required 与 P9 fallback 均通过）。本次同步保留该规则、原五步导览退役及等价布局提速；组合发布身份为 `math-explorer-star-cup-layout-fast-guide-retired-label-opacity-20261205`。旧候选 `84639cae7f204739c64a28809929fe8b7dabef3b` 的 CI tree `39b14ba3e354bf933537bc90466cbe7ab2d719df` 及下面的测试/性能证据仅归属于旧基线；新候选须按最新 HEAD 再验。独立提速 #512 与诊断 #510 保留为证据，不单独合并。只退役五步导览及专属元数据，保留其它学习内容、历史布局、数学关系及原浮点碰撞规则。

[Required 47522758618](https://github.com/runlinx-eng/math/actions/runs/47522758618) 与其余八个适用工作流全部通过；2506 项 Node、21 项来源合同、50 项 Node + 28 项 Chromium 严格布局比较、四条真实同源持久浏览器升级共 96 项通过。实际旧导览、问题、答题、离线重启和继续答题已验证；不把自动化通过表述为全题库、完整手动浏览器矩阵或儿童验收。

[最终 A/B 47522758703](https://github.com/runlinx-eng/math/actions/runs/47522758703) 固定原主线产品基准：冷启动 1233.9→920.0ms，刷新 1785.8→1483.4ms，完整离线缓存后刷新 1759.3→1377.6ms，断网重开 1782.0→1583.5ms；搜索至题 2515.0→2514.9ms，不宣称入题提速。5 轮 HTTP、3 轮 SW 场景中位数，Linux Chromium 而非 Mac。最初共享进程布局校验差异未复现、根因未确定；后续保留精确对比门槛。

**Mac 安全终验：** 在独立 worktree 明确拉取 #511 分支，并检出其新一轮 CI 通过的准确提交，用 `python3 scripts/server.py --port 43828 --open` 启动（若该端口占用，选择空闲端口），打开 `http://127.0.0.1:43828/#space`。不同端口的浏览器记录独立，不覆盖原 43827，不清缓存、不重置或移动原本机工作区；新端口初始没有原学习记录是正常的。必要时从原端口导出备份，再在新端口导入副本；不得把测试记录反向写入原端口。检查全景无旧导览入口、悬停/选中与直线关系、关联标签 30% 不透明度、查找/筛选、进入题目/暂停/返回/继续、足迹及备份副本、刷新或断网重开。若任一项有问题，保留原服务及记录并反馈；未获用户实机确认和合并许可前不合并、不部署。终验后归档独立候选及诊断，登记正式 main 及其独立回归，再结案 #508。

## 2. 后续开发与维护

- [#378 数学产品维护](https://github.com/runlinx-eng/math/issues/378)：只处理确实影响学习的数学错误、操作、检查、反馈、继续或记录问题。优先核实上述 3 条拓展风险；确诊才修，不重开 400 道主线整改。
- [#490 本地 AI 数学助教](https://github.com/runlinx-eng/math/issues/490)：先证明可靠的中文数学引导，再决定是否接入；不把模型接入作为已经完成的数学产品的前置条件。#491 A0 预检仍是开放 Draft。仓库已有 13 项预检单测和正式候选 Required 成功，但未收录完整 Windows A0 可复现收据。12 月 1 日项目对话中的 Windows 基座/LoRA 对照试用显示：两者能直接解代表方程，LoRA 在学生错误前提下可能顺错，中性问法可以正确；解释能力也不稳定，有限同类方程的程序拦错验证不能代表全库。该信息是已报告的本机试用结果，不等于仓库独立可复现验收；完整模型版本、配置、记录和评估仍待汇总。不能单凭模型会解题就认定适合担任助教；A0/A1 仍需验证，未获学校或儿童教学效果证明。现阶段不接入生产页面，不把未验证模型视为已通过。
- [#377 视觉维护](https://github.com/runlinx-eng/math/issues/377)：保留现有六类语义与前三态，第四态禁用；暂停非阻塞微观视觉精修和局部遮挡整改，只在实际妨碍使用时处理。旧 #70 等历史视觉任务已归并。
- [#386 独立教研](https://github.com/runlinx-eng/math/issues/386)：原始资料与当前题目质量对照调查，先审计不修复；不把工程绿灯当作教学效果。#19–#22 独立教研验收继续保留。

## 3. 当前开放 Issue（12 个）

以下为 2026-12-04 实际开放 Issue 清单，按职责分类，不代表开启新的开发。本轮原 12 个开放 Issue 已逐项添加标签并回读核实；用户随后确认 #141 以 not planned 关闭，移除其 blocked 标签。随后 #493 开立并在 V55 用户验收后关闭，新登记 #495；现余 12 个开放 Issue：3 个 active、9 个 deferred。

| Issue | 处理方向 | 已应用标签 |
|---|---|---|
| [#378](https://github.com/runlinx-eng/math/issues/378) | 数学真实缺陷维护 | `status:active`, `type:math`, `priority:p1` |
| [#490](https://github.com/runlinx-eng/math/issues/490) | 本地助教能力验证 | `status:active`, `type:ai`, `priority:p1` |
| [#386](https://github.com/runlinx-eng/math/issues/386) | 独立教研对照审计，不启动返工 | `status:active`, `type:research`, `priority:p1` |
| [#495](https://github.com/runlinx-eng/math/issues/495) | 历史版本依赖审计与归档方案，先只读审计、用户决定 | `status:deferred`, `type:ux`, `priority:p2` |
| [#377](https://github.com/runlinx-eng/math/issues/377) | 长期视觉维护，专项设计后置 | `status:deferred`, `type:ux`, `priority:p2` |
| [#180](https://github.com/runlinx-eng/math/issues/180) | 离线模块重载根因保留，仅实际阻塞时处理 | `status:deferred`, `type:infrastructure`, `priority:p2` |
| [#207](https://github.com/runlinx-eng/math/issues/207) | Mac 本地轻量模式暂停，现有运行方式不变 | `status:deferred`, `type:infrastructure`, `priority:p2` |
| [#63](https://github.com/runlinx-eng/math/issues/63) | 安装交付、完整离线、真实历史备份和跨设备迁移后置 | `status:deferred`, `type:infrastructure`, `priority:p2` |
| [#19](https://github.com/runlinx-eng/math/issues/19) | 537 个概念与 85 项来源研究风险审查 | `status:deferred`, `type:research`, `priority:p2` |
| [#20](https://github.com/runlinx-eng/math/issues/20) | 1,223 条关系理由与实际使用审查 | `status:deferred`, `type:research`, `priority:p2` |
| [#21](https://github.com/runlinx-eng/math/issues/21) | 15 张 SVG 人工审图与儿童理解迁移 | `status:deferred`, `type:research`, `priority:p2` |
| [#22](https://github.com/runlinx-eng/math/issues/22) | 50 个数学思维节点教研 | `status:deferred`, `type:research`, `priority:p2` |

P1 是现有产品维护、助教验证及独立教研工作线；P2 为长期、暂停或等待条件的事项。没有证据要求新增 P0 紧急任务。具体执行顺序由用户需求和已确认缺陷决定。

当前保留的进行中 PR：

| PR | 用途 |
|---|---|
| [#491](https://github.com/runlinx-eng/math/pull/491) | 助教 A0 预检工具，等待实机证据与后续决定 |

## 4. 已归档事项与历史证据

2026-12-03 确认 #18、#23、#30、#34、#70 均已关闭为 completed，既有工程与阶段验收成果保留，不重复组织全面人工验收，不声称所有特殊场景已验。

| 历史 Issue | 处置及证据 |
|---|---|
| [#18](https://github.com/runlinx-eng/math/issues/18) | 旧单一 3D 全景整合归档；剩余真实缺陷按 #378/#377 管理，历史通知清理未完成 |
| [#23](https://github.com/runlinx-eng/math/issues/23) | P0–P5 核心整合归档；视觉、记录兼容、离线由 #377/#378/#63/#180 分流 |
| [#30](https://github.com/runlinx-eng/math/issues/30) | 旧地图/学习区/足迹布局归档；#377 接管，不重开局部遮挡整改 |
| [#34](https://github.com/runlinx-eng/math/issues/34) | [阶段结案](https://github.com/runlinx-eng/math/issues/34#issuecomment-7362706898)：603 条旧能力已分类，575 条旧练习完整配置等价；12 条独立旧练习不恢复自由探索；12 条旧活动变式、1 条早期路线、2 个原版实验、1 条旧测验保留历史/可选资料；不恢复旧操作入口，保留记录和兼容。已有真实验收复用 |
| [#70](https://github.com/runlinx-eng/math/issues/70) | [阶段结案](https://github.com/runlinx-eng/math/issues/70#issuecomment-7362809242)：原 #71/#75/#76/#77 和 #377 后续 #403–#406 已合并；[剩余视觉职责归 #377](https://github.com/runlinx-eng/math/issues/377#issuecomment-7362808493) |

此前治理决定：#188/#187 旧 CI 优化不再继续；#483 B04 布局诊断归档（不代表遮挡已修复）；#381 圆柱形旧视觉参考不合并、保留历史；#209 关闭暂停，#207 仍开放；#94/#145/#187 以 not planned 关闭；#166 原失败/纠正/重置质量专项按完成关闭；[#141](https://github.com/runlinx-eng/math/issues/141#issuecomment-7363275246) 经最新主线复核及用户确认，按 not planned 关闭：原六题专项未独立合并，但 #304 / PR #305 已交付 `tensmove:1`（82−40）与 `hundredsmove:1`（762−400）的无换位真实取走反馈，[独立主线验收已完成](https://github.com/runlinx-eng/math/issues/304#issuecomment-7037250367)。现行源码保留这两题实现；余下 `decadetake:0/1`、`tenslarge:1`、`general34:1` 不再进行专项开发，不宣称全部六题验收通过，未来确诊问题由 #378 维护；[#130](https://github.com/runlinx-eng/math/issues/130) 已关闭并冻结为历史总账，保留全部历史评论与证据，当前状态以本文件和对应维护 Issue 为准。

12 月 1 日治理记录曾为 17 个开放 Issue，归档上述 5 个历史总任务后为 12 个，随后 #141 关闭，现为 11 个；不再使用旧快照中的 17/20 等数量。此前 26 个历史 PR 与用户决定的 #188/#483/#381/#209 已归档。关闭 Issue/PR 不删除提交、评论、分支或 Artifact。

## 5. 分支、标签与未完成的仓库治理

2026-12-03 完成 A 类远程分支清理，实际删除 290 个，跳过 0 个。远程分支从 496 个降至 206 个，其中 167 个需独立复核，39 个明确保留。清理保留了正式主线、原 PR 提交与本机特殊分支，逐项 SHA 和恢复验证写入清理记录。 [分支清理记录](BRANCH-CLEANUP-REVIEW.md) · [#492](https://github.com/runlinx-eng/math/pull/492)

标签采用简洁的状态、类型、优先级组合：`status:active` / `status:blocked` / `status:deferred` / `status:completed`；`type:math` / `type:ai` / `type:ux` / `type:research` / `type:infrastructure`；`priority:p0` / `priority:p1` / `priority:p2`。2026-12-03 已用 GitHub 添加标签接口完成全部 12 个开放 Issue 的实际分类，并独立回读确认当时各有 3 个标签、共使用 10 个不同标签。随后 #141 经用户确认关闭并移除 blocked 标签，当时 11 个开放 Issue 分为 3 active、8 deferred；2026-12-04 #493 以 completed 关闭并应用 `status:completed`，#495 登记为 deferred，现余 12 个（3 active、9 deferred）。`priority:p0` 当前未应用，无需为此修改历史任务或虚构紧急事项。不需要 Codex 创建本批标签。标签分类本身未改变 Issue 开放/关闭状态；#141 后续独立关闭系用户明确决定。历史 GitHub 通知核实与清理仍未完成。

## 6. 发布与保护边界

- VPS 预览只允许人工触发 `main` 并确认 `confirm_deploy=true`；合并、push 或 CI 不自动发布。不在本轮治理部署。
- 不修改数学任务、判题、State-v2、真实学习数据、Service Worker 或部署配置；旧记录不删除。
- 12 月 1 日治理核查记录：`protect-main` ruleset 已启用、要求 PR 修改默认分支、禁止删除/非快进更新；Required 状态是否被规则集强制仍须在仓库 Settings 人工核实。GitHub Releases 当时为 0，本轮未重新核实；不为版本号而发布。
- Qwen3.5-4B 基座公开标注 Apache-2.0；Socratic Tutor LoRA 再分发许可仍待核实；不打包或分发权重。
- 新工作从最新 main 建单一目的分支，精确记录范围、测试和未验证项；最新 HEAD 门禁与合并后新 main 独立核验，不使用旧绿灯代替。不因归档声明未验证事项已完成。只有确认的实际缺陷才另行处理，不重启已归档总任务。
