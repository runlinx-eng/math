# 学习思维反馈呈现｜人工抽样试点

用户报告其他四个抽样项目无问题。splitfraction:0 本机 84dfb03d 完成两种分组，Check通过/Next开放；发现填写方向、进度、重复提示、反馈细节过密。前三项 #442 已合入 main 67d48f3b。本候选仅对 x-fracdecompose 的共用反馈渲染试点（3个原生位置；关联不新增正式来源）。原 observation、connection、detail、method、证据门禁、数学判题、学习记录保持不变；完整明细用原生 details 展开，不标记提示支持。原始 B18 失败记录不改，浏览器检查同时验证新版可见重复提示与原始状态。新增实际控件、展开/收起、刷新、编辑撤销、重新Check、Next证据。未本机运行，待CI及用户复验；后续再按共享反馈家族推广，不声称400题已统一或人工验收，不部署。

## CI 修正与集成

#443 db24dbd4 的6项独立工作流通过；Required 46265174884 中 static、smoke、其他6个定向浏览器成功，包含实际人机操作的 p9-thinking-feedback 新增折叠路径。唯一失败 p9-fracdecompose-adapter-browser 141353714590 在启动前用历史 b18-view 指纹直接核对已合入 #442 的现行视图。按已有 Node 机制导入 currentReviewedViewHash，历史 fixture 原文与数学模型/判题/任务 hashes 不变，另记录 currentSourceHashes。#441 联合审查 46265138967 已通过并合入 main 9b3634fc；本候选同步该基线，保留原始折叠候选，不部署，重新验证完整 B18 真实操作路径。
