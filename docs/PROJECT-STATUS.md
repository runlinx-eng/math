# 数学项目状态与仓库治理

**快照日期：** 2026-12-01
**正式基线：** `main@58122b1286fda3b030cd5188b62903e003759c49`
**仓库：** [runlinx-eng/math](https://github.com/runlinx-eng/math)

## 项目状态

数学产品本阶段工程收尾完成，进入正常维护。后续不再为了持续开发而扩展逐题固定教学文案；只处理真实数学错误、操作无法完成、反馈与作品不符、Check/Next、保存恢复等问题。

| 项目 | 当前基线 |
|---|---:|
| 数学知识节点 | 587 |
| 来源关系 | 1,223 |
| 原生学习题 | 1,996 |
| 关联学习任务 | 1,552 |
| 五至六年级主线工程整改 | 400/400 |
| 第三学段拓展静态盘点 | 470/470 |

400/400 表示本阶段工程合同与台账覆盖，不是400道题均经过儿童真人验收。470/470 表示完成静态盘点；保留3条风险线索（`datavocab:0`、`datasummary:0`、`datasummary:1`），并不表示已确诊缺陷或完成真实学习体验验收。

## 当前开发入口

- [Issue #378](https://github.com/runlinx-eng/math/issues/378)：数学题意、可见操作、判题反馈、纠错与继续流程的真实缺陷维护。只处理有证据的问题，不重开已收尾的固定文案批次。
- [Issue #490](https://github.com/runlinx-eng/math/issues/490)：本地 AI 数学助教。先完成 Windows 11 / RTX 2070 实机 A0 预检，再评估真实模型加载、中文启发式与防泄漏能力；不提前宣称模型已运行。
- [Issue #130](https://github.com/runlinx-eng/math/issues/130)：已关闭并冻结为历史总账，保留全部评论、收据和来源。

## GitHub 治理快照

本轮清理前有31个开放 PR；先前已归档26个历史 PR，本轮又按用户决定归档4个 PR（#188、#483、#381、#209）。关闭 PR 时没有删除分支、提交、评论或 Artifact。

当前保留2个开放 PR：

| PR | 用途 | 当前处理 |
|---|---|---|
| [#492](https://github.com/runlinx-eng/math/pull/492) | 项目状态与仓库治理文档 | 文档候选，待最新 Required 完成 |
| [#491](https://github.com/runlinx-eng/math/pull/491) | 本地助教 A0 预检 | 当前唯一产品开发候选，保持 Draft |

当前开放 Issue 为17个。#94、#145、#187 已按用户决定以 not planned 关闭；#166 原质量专项与 #130 总账已按完成关闭。#141 仍开放，因为其独立数位取走反馈候选尚未进入 main。#207 保持开放但已暂停开发。#18、#23、#30、#34、#70 保留未完成的人工验收边界，不作为日常开发入口。

## 分支与历史证据

当前共496个远程分支（包括本次文档治理分支）。已完成只读 GitHub 交叉盘点：290个分支的当前 HEAD 与已合入 main 的 PR head SHA 完全一致，且没有开放 PR 引用，可列为删除候选；167个分支未找到这样的精确合并记录，必须逐个本地核查；39个明确保留（main、5个 archive、2个开放 PR 分支及本轮已承诺保留的历史分支）。完整分支名、SHA、关联 PR 和分类见 [BRANCH-CLEANUP-REVIEW.md](BRANCH-CLEANUP-REVIEW.md)。

**本轮尚未删除任何远程分支。** 290个候选仍须在本地检查 worktree、未推送提交、Issue/PR/文档引用后，才能批量删除；167个未匹配分支禁止批量删除。不得仅凭名称或年龄删除。关闭 PR 不等于删除分支。

## 发布与安全边界

- VPS 预览发布为人工触发：选择 `main` 并确认 `confirm_deploy=true`。合并、push 或 CI 成功都不会自动发布。
- 不在本次治理中部署 VPS，不修改学习记录、数学判题或 State-v2 格式。
- `protect-main` ruleset 已启用，要求通过 PR 修改默认分支，并禁止删除/非快进更新。Required CI 是否被 GitHub ruleset 强制列为必需状态检查，仍需在仓库 Settings 中人工核实；不要仅凭 workflow 自动运行推断已强制。
- GitHub Releases 当前为0。暂不为“有版本号”而创建发布；待 Mac/Windows 安装交付成熟后再建立正式版本、安装包哈希和回滚记录。
- Qwen3.5-4B 基座公开标注 Apache-2.0；Socratic Tutor LoRA 适配器的再分发许可尚待核实。模型权重未作为数学项目附件分发；许可确认前不得打包或公开再分发。

## 已按用户决定归档

- #188 与 Issue #187：不再继续旧 CI 分组优化，PR 与 Issue 关闭；保留分支和证据。
- #483：B04 嵌入式布局诊断关闭；不代表遮挡已修复。
- #381：不合并圆柱形视觉参考，只保留历史分支和文档。
- #209：Mac 本地模式暂停，PR 关闭归档；#207 保持开放，现有运行方式不变。
- #166：原失败/纠正/重置质量专项完成并关闭；#141 作为未发布的独立例外继续开放。
- #130：关闭并冻结为历史总账，评论与证据完整保留。

## 保留但暂不结案

- #18、#23、#30、#34、#70：保留未完成的人工体验/产品验收边界，后续分别由 #377、#378、#386 接管日常工作。
- #141：未发布的独立数位取走反馈候选，需单独确认授权与最新验收范围。
- #207：Mac 本地运行模式暂停；未来有明确需求再重新评估。

## Issue 标签建议

建议采用少量、可组合的标签：

- 状态：`status:active`、`status:blocked`、`status:deferred`、`status:completed`
- 类型：`type:math`、`type:ai`、`type:ux`、`type:research`、`type:infrastructure`
- 优先级：`priority:p0`、`priority:p1`、`priority:p2`

标签尚未在 GitHub 中创建或批量应用。当前 GitHub 连接支持给 Issue/PR 添加已有标签，但不提供创建仓库标签的操作。以下是我按当前 Issue 内容完成的初步分类建议，可直接用于后续批量应用；没有要求 Codex 再做一遍内容判断。

| Issue | 建议标签 | 理由 |
|---|---|---|
| #378 | `status:active`, `type:math`, `priority:p1` | 真实数学/交互缺陷的现行维护入口 |
| #490 | `status:active`, `type:ai`, `priority:p1` | 本地 AI 助教 A0/A1 验证入口 |
| #386 | `status:active`, `type:research`, `priority:p1` | 正在进行的原始资料与教学质量对照审计 |
| #141 | `status:blocked`, `type:math`, `priority:p2` | 独立数位取走反馈候选未获专项授权，保持暂停 |
| #180 | `status:deferred`, `type:infrastructure`, `priority:p2` | 离线重载根因未结，但完整离线已后置 |
| #207 | `status:deferred`, `type:infrastructure`, `priority:p2` | Mac 本地模式暂停，保持现有运行方式 |
| #377 | `status:deferred`, `type:ux`, `priority:p2` | 视觉语义工程阶段收口，保留人工体验边界 |
| #70 | `status:deferred`, `type:ux`, `priority:p2` | 旧 P11 任务，后续由 #377 接管 |
| #63 | `status:deferred`, `type:infrastructure`, `priority:p2` | Mac/Windows 安装包与完整离线交付后置 |
| #34 | `status:deferred`, `type:ux`, `priority:p2` | 旧 P7/P10 人工验收边界，日常工作由 #378/#377 接管 |
| #30 | `status:deferred`, `type:ux`, `priority:p2` | 旧 P6-B 视觉验收记录，局部遮挡已按决定暂不处理 |
| #23 | `status:deferred`, `type:ux`, `priority:p2` | 旧 P0–P5 整合记录，保留历史/人工验收边界 |
| #18 | `status:deferred`, `type:ux`, `priority:p2` | 旧单一 3D 全景验收记录 |
| #22 | `status:deferred`, `type:research`, `priority:p2` | 50 个数学思维节点独立教研，UI 文案扩展已暂停 |
| #19 | `status:deferred`, `type:research`, `priority:p2` | 537 个概念与85项来源研究风险审查 |
| #20 | `status:deferred`, `type:research`, `priority:p2` | 1,223 条关系理由与活动实际使用审查 |
| #21 | `status:deferred`, `type:research`, `priority:p2` | 15张 SVG 人工审图与儿童理解/迁移测试 |

优先级说明：P1 表示当前实际推进的三条工作线；P2 表示保留但后置/等待条件的事项。本次不设置 P0，因为没有证据表明这些开放 Issue 需要紧急停机级处理。

实际创建标签需要仓库管理员权限。当前 GitHub 连接没有创建仓库标签或删除分支的操作；可以由仓库 Settings → Issues → Labels 一次性创建上述11个标签，之后我可以直接把这17个 Issue 按上表批量加标签。

## 后续仓库规则建议

- 每个新工作从最新 `main` 建立单一目的分支；一个 PR 只处理一个可验收范围。
- PR 必须说明精确来源、改动边界、测试证据、未验证事项；最新 HEAD 的 Required 与适用专项通过后才可考虑合并。
- 合并后核验新 main 的独立门禁；不能用旧 HEAD 的绿灯替代。
- 关闭 PR 时写明“合并、被替代、诊断归档、暂缓”中的准确原因；不把关闭写成缺陷修复。
- 合并后只删除已确认不再需要的分支；有独立取证价值的提交/分支保留并注明原因。
- Issue 只保留清楚的活动目标；历史验收和研究事项要么明确长期保留，要么经确认后关闭，不把未验收事项伪装为完成。
