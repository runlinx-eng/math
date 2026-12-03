# 远程历史分支清理记录

快照：2026-12-01；仓库：runlinx-eng/math；main：58122b1286fda3b030cd5188b62903e003759c49。

2026-12-03 按用户授权删除 A 类 290 个远程分支，跳过 0 个。删除后实测剩余 206 个远程分支，B 类 167 个和 C 类 39 个的 HEAD 均与删除前一致。原盘点名单见下表。 [#492](https://github.com/runlinx-eng/math/pull/492)

删除前逐项核对实时 HEAD 与合并 PR 的 head SHA 一致、对应合并提交均可从当时的 `main` 找到，且开放 PR 的源分支和目标分支均未引用这批候选。删除以每项预期 SHA 为条件，一次提交。删除后回读确认只移除了这 290 个分支引用，`main` 仍为 `58122b1286fda3b030cd5188b62903e003759c49`，原 PR 的提交引用仍可读取。

已将 290 个原始分支 HEAD 保存到本机 Git bundle，并在空仓库恢复核对全部名称和 SHA。本机特殊分支、工作区与未上传成果保留。

## 2026-12-01 盘点摘要

- 远程分支总数：496
- main：1
- archive 历史分支：5
- 当前开放 PR 引用分支：2
- 明确保留（包括本轮归档时承诺保留的分支）：31
- 可列为删除候选（已合入 main 且 HEAD 精确匹配）：290
- 需人工/本地 Git 历史复核：167

## A. 已删除的远程历史分支（290 个）

| 分支 | 删除前核对的 HEAD | 已合入 PR | 合并时间 |
|---|---|---:|---|
| `audit/issue-34-p7-d3-capability-inventory` | `d1a7c7f9b377a2d825ef419b42b7bebffa6ec0c4` | #50 | 2026-11-09T15:23:41Z |
| `audit/378-stage3-teaching-joint-final-20261130` | `64b4c6a47f363ef473966eed352e8030aaac7c26` | #488 | 2026-11-30T12:59:02Z |
| `chore/align-ci-documentation-20261122` | `2ebd64e54a911cc8ba99f62249448825659bb873` | #374 | 2026-11-22T09:05:50Z |
| `chore/ci-concurrency-dedup-20261105` | `e725152a0966125a532676a3a0e5b918456cc3e6` | #17 | 2026-11-05T18:12:59Z |
| `chore/ci-release-sync-prepush` | `6441f2c8d6f68ce100273712945db884c7b84a85` | #269 | 2026-11-19T16:51:32Z |
| `chore/development-workflow` | `6e620c636f7d62be360baf3846adebf227b21e8f` | #4 | 2026-11-02T06:59:33Z |
| `chore/generated-verification-cleanup-v1` | `5931ca52ed38df89961478e97e6e5628d7b3ab6f` | #15 | 2026-11-05T18:39:51Z |
| `chore/issue341-365-final-ledger-20261122` | `13d587b43fc4cca19a987fa73b1c44a871d98077` | #356 | 2026-11-22T00:23:43Z |
| `chore/issue-82-runtime-learning-rules-audit` | `c0abebb1b2d0564ba4ca015b506dba8c7fce4c44` | #84 | 2026-11-13T04:59:59Z |
| `chore/issue-85-optional-practice-attribution-pilot` | `b77a0bbcb20f94e77aec9a21d54a611304c20c15` | #87 | 2026-11-13T05:51:03Z |
| `chore/issue-99-interaction-evidence-audit` | `50e67e55cf8093c6d90164ca5d2c60b90ac8bad3` | #100 | 2026-11-13T12:27:02Z |
| `chore/issue-101-interaction-semantic-contract-audit` | `1f2d9314f6935f273450ff8481e3794273668e4e` | #102 | 2026-11-13T13:04:12Z |
| `chore/issue-120-required-browser-shards` | `c818a5d6a253bfff36ab77b09ca585b192ad7e23` | #121 | 2026-11-14T07:35:11Z |
| `chore/issue-128-evidence-source-audit` | `b8e5fe3ff1e014abb94de51b46022b724e05e1fb` | #129 | 2026-11-14T09:23:32Z |
| `chore/issue-308-push-preflight` | `be45b611953837e4faf7c69289f4b3c5ed856956` | #309 | 2026-11-20T10:42:50Z |
| `chore/learning-node-587-audit` | `5644174e919de8641e7cf85073827becee18f0cc` | #83 | 2026-11-12T18:10:36Z |
| `chore/main-first-merge-manual-preview-release` | `aceae8d0967b040ab587e2d3fcd7765d3b5cb8d8` | #33 | 2026-11-08T15:07:01Z |
| `chore/manual-first-vps-deploy` | `0d1f7b21674b90abe0b5db5d3f6b46fdfc68ddef` | #8 | 2026-11-02T10:14:21Z |
| `chore/manual-only-vps-deploy-p10-integration` | `1928e0e9a32187463aa10038429b9af6ce24bd29` | #72 | 2026-11-12T06:12:10Z |
| `chore/preview-auto-deploy-gated-main` | `989dba3fbe8ff6528bcd5bf7797f915517b36d9c` | #54 | 2026-11-09T16:06:13Z |
| `chore/stable-ci-required-check` | `a04e61ac005d977d4a5d61e3c0a12897f6d7370c` | #6 | 2026-11-02T08:04:43Z |
| `chore/vps-8443-xray-safe` | `a9adb2f97d9cc7b9aa56ceda3ecfe8ece819014e` | #7 | 2026-11-02T08:27:00Z |
| `ci/historical-evidence-lifecycle-20261128` | `413c1a442cdc98c261d6604ef749f707d68e1c2b` | #401 | 2026-11-28T12:06:51Z |
| `ci/issue239-family-registry-shadow` | `c207ae7b32abe07a2afe205b3dd1b10c16456349` | #246 | 2026-11-18T12:22:09Z |
| `ci/issue239-first-real-family-registration` | `7ea02dfb4c4ff1e8a79fd1c9d95a6d538364fa5f` | #249 | 2026-11-18T21:35:44Z |
| `ci/issue239-live-family-matrix-v1` | `75a61bbacb113f2acf43654af8c4b217fb41d4e3` | #248 | 2026-11-18T15:47:29Z |
| `ci/issue239-matrix-bridge-shadow` | `40816d35935bd91ef52a8f47b54cb840ec009ec2` | #247 | 2026-11-18T13:57:48Z |
| `ci/issue239-viewport-inventory-v1` | `58c2531459a43d0cf0271b1ef8e4ac452bfa5985` | #245 | 2026-11-18T10:39:37Z |
| `ci/issue-239-lightweight-cjk-font-smoke` | `63669348cd090c2b4e7b172e28c3be350e36af58` | #242 | 2026-11-18T04:11:22Z |
| `ci/issue-239-split-area-fallback-font` | `701a47720bde213b512b6164f4eca82994a60fc5` | #243 | 2026-11-18T05:47:49Z |
| `ci/issue-239-split-multable` | `b7a9fcc75c88d7fe30628399649b3c64a7819843` | #240 | 2026-11-17T16:10:49Z |
| `ci/issue-257-required-runtime-timing` | `a8000f62e24fe498a99a783e40b239c5c9261b88` | #258 | 2026-11-19T12:14:25Z |
| `ci/issue-259-verified-cjk-font-cache` | `e1629f0b83543e54a3df7d872da996589625ca8c` | #260 | 2026-11-19T13:25:31Z |
| `ci/issue-261-lightweight-daily-gate` | `06025d73589b61552c9e4ced15801f22e8701dcb` | #262 | 2026-11-19T14:45:36Z |
| `ci/issue-264-node-scope` | `5fa53f2c2d99db62ef320c37496d26c1c2ea9d02` | #265 | 2026-11-19T15:22:40Z |
| `ci/issue-272-p8-startup-trigger-scope` | `69c9e493c7639994e4b03d0c205b3b8d5f5a12fc` | #274 | 2026-11-19T23:44:52Z |
| `ci/issue-277-cancel-superseded-pr-specials` | `11face7910f4c1c1a07fbc4505ab906fc5c8774c` | #278 | 2026-11-20T00:22:58Z |
| `ci/issue-315-daily-full-batching` | `e906a250bbd038e6024f2ba6f9748e4eeee6f169` | #316 | 2026-11-20T13:59:25Z |
| `ci/math-first-offline-tiering` | `ea3118e339f82db1004f79703a0cdf82c627cf60` | #211 | 2026-11-15T17:18:42Z |
| `codex/a258-first33-formal-20261122` | `4b3653d7af9ab405da53b60a3b1d96f1bb044a6e` | #365 | 2026-11-22T05:59:55Z |
| `codex/a258-next11-formal-20261122` | `2fc784a7c3a817b6226eb6c355cce3df5e15a15c` | #371 | 2026-11-22T06:31:08Z |
| `codex/a355-p001-p005-66-formal-20261122` | `9f11df82de6d66f63cf771af92dad3528c5b4506` | #360 | 2026-11-22T03:59:04Z |
| `codex/a355-p006-native-formal-batch-20261122` | `61397b666c72f45439c7258863e800df51194cfa` | #359 | 2026-11-22T02:37:12Z |
| `codex/github-cli-default` | `be7dbc5e70687cee3e4a3a16a7c2ddcc9e4deaa7` | #111 | 2026-11-13T22:49:29Z |
| `codex/issue-22-cross-course-feedback-20261122` | `244f8db1cc0b521d5cc357def23ddcf938840277` | #375 | 2026-11-22T10:15:29Z |
| `docs/issue-34-learning-flow-contract-v1` | `529f1b0efdae46a38c76842747ffcda3a08a5b93` | #38 | 2026-11-09T06:07:08Z |
| `docs/issue-34-p7-minimal-entry-full-coverage` | `ee41374edcb62ed256dd808c53e5757d412f24a5` | #45 | 2026-11-09T07:57:45Z |
| `docs/issue-34-p7d1-d2-rollout` | `f48412631c50cf42ee84efe7a61dad32e58321e0` | #42 | 2026-11-09T06:57:49Z |
| `docs/issue-34-single-session-integration-status` | `280968a1eedfad24555b8d75559c1a91d3ef09eb` | #40 | 2026-11-09T06:22:27Z |
| `docs/issue-82-task-classification-progress-plan` | `3778c65e9bbdb5377039e7eb1f181b7d52911843` | #86 | 2026-11-13T05:02:49Z |
| `docs/language-integration-closeout-20261104` | `f9119bcd986502c8a489f6790017c441377e83d2` | #13 | 2026-11-04T13:03:23Z |
| `docs/mac-first-key-stage-acceptance` | `81391025b2e131d5335004e59e8eedb9e7eb299f` | #197 | 2026-11-15T11:05:37Z |
| `docs/math-family-preaudit-20261120` | `1f7e3bf8bae1a25e788426c7de78821d6eec150d` | #300 | 2026-11-20T08:52:40Z |
| `docs/math-family-q02-q03-feasibility-20261120` | `c33f49c5ea1a3d7f009d9af3a7e93b3381928851` | #302 | 2026-11-20T09:11:15Z |
| `docs/p7-p11-next-phase-roadmap-20261109` | `15b688b047a131480ebe132419dacd51bcbe1d4f` | #35 | 2026-11-09T03:39:15Z |
| `docs/p8-start-closeout-local-first-20261111` | `c074589a01ac898badc90848ec5cdd1db8d842ab` | #64 | 2026-11-11T09:30:45Z |
| `docs/p9-evidence-family-continuous-workflow` | `017350fbf39a863992c6bf0a34a7f138a8c51025` | #198 | 2026-11-15T11:21:56Z |
| `docs/p11-contextual-interaction-learning-progress-roadmap` | `19b900253a1bf9b2e6e64bf0cde03047b2d24b33` | #78 | 2026-11-12T14:05:54Z |
| `docs/p11-desktop-only-acceptance` | `5d46d8ae9d1e07399069d59b8aa2eb482f6fe62b` | #79 | 2026-11-12T14:21:25Z |
| `docs/product-vision-knowledge-thinking-evidence` | `028e0e516a207b74bdca8d25340b513212f5e905` | #32 | 2026-11-08T15:20:30Z |
| `docs/standing-merge-authorization-20261112` | `a68bce8f25c8e5fc3562abfc268547421efac156` | #74 | 2026-11-12T09:37:59Z |
| `docs/2026-11-12-product-alignment-decisions` | `2ed56c1c784634c9d0f27d060378afec5248aa04` | #80 | 2026-11-12T15:55:20Z |
| `docs/2026-11-13-pragmatic-development-order` | `fa293feca4e6cbb4272b6f51ba72bc4eeec9ab67` | #81 | 2026-11-12T16:22:04Z |
| `feat/b30-unit-tile-area-evidence` | `81ff1fc7f5f572db504e9548df1aba6a1a73a5be` | #319 | 2026-11-20T16:07:21Z |
| `feat/cloud-deployment` | `c2bf9921b659d6c95f4b2cb40b985ff3beaab909` | #5 | 2026-11-02T07:17:10Z |
| `feat/core-thinking-feedback-batch7-20261129` | `4eca5dbc89ddaf3d7002266ab452b17f22180dad` | #451 | 2026-11-29T16:28:09Z |
| `feat/core-thinking-feedback-batch8-20261129` | `bc1709f4e072dc79365803ac87323a34fe91b061` | #452 | 2026-11-29T16:42:24Z |
| `feat/core-thinking-feedback-batch9-20261129` | `2aff6b3932de29e486ed546a8ca603849aa5b1cf` | #453 | 2026-11-29T16:56:16Z |
| `feat/core-thinking-feedback-batch10-20261129` | `29a510690f2297fe4ecc5784e973d8d14a82e253` | #454 | 2026-11-29T17:10:22Z |
| `feat/cylinder-workbench-ab-20261125` | `2f674b88b966684ec465516e5a08c6fa97ab2ac2` | #384 | 2026-11-28T13:42:31Z |
| `feat/cylinder-workbench-ab-mac-state-20261126` | `262526ce5436c2e4b62bec14f16e03e28d9c7c81` | #385 | 2026-11-28T13:42:31Z |
| `feat/explore-related-node-during-learning` | `79e35fd652e43c1dacdb3397c029044ad01f019a` | #91 | 2026-11-13T07:27:43Z |
| `feat/grade-panorama-node-filter-v1` | `8f5f2454c8d0a55902e780cfa572255c0e2dd1c9` | #14 | 2026-11-05T17:05:49Z |
| `feat/grade-progression-overview-v1` | `1ae419e812b880475c1c85270e499fa63b8762f5` | #10 | 2026-11-04T02:37:10Z |
| `feat/issue-22-p9-evidence-feedback-pilot` | `5e9699052e480c6a9ada25f64313d32ca9ffe484` | #65 | 2026-11-11T09:43:29Z |
| `feat/issue-23-continuous-3d-workspaces` | `e593b90634dcc54cf24e7db2135adea7ed14d398` | #29 | 2026-11-08T15:19:19Z |
| `feat/issue-23-p0-p1-navigation-shell` | `08b4ae351b9a5d0cb5eddd3b5db6e02784686031` | #24 | 2026-11-08T15:12:42Z |
| `feat/issue-23-p2-stage-distribution` | `a82fa5b41d31088bdadfa1917fe07cdcbcb06bee` | #25 | 2026-11-08T15:19:19Z |
| `feat/issue-23-p3-learning-evidence-flow` | `5c1c92938889ca5f4b4258ab859ce521c005315a` | #26 | 2026-11-08T15:19:19Z |
| `feat/issue-23-p4-learning-trail-reliability` | `27d97590329b682538037fc260ca596cae76bbde` | #27 | 2026-11-08T15:19:19Z |
| `feat/issue-23-p5-integration-acceptance` | `d388d3740a69bb792c39e09a44dc50b934a2aed1` | #28 | 2026-11-08T15:19:19Z |
| `feat/issue-30-p6b-layout-readability-trail` | `9d3b87b62e084e945ff8ef785eea8d362762ce88` | #31 | 2026-11-08T15:19:17Z |
| `feat/issue-30-p8-d2-connected-learning-context` | `65cba6888f0dc7607fb8fd56c0595cea3a266118` | #56 | 2026-11-10T09:26:19Z |
| `feat/issue-30-p8-spatial-readability` | `e0f8129553a4454f0ec5620f7ecbe0a84895a0f7` | #55 | 2026-11-10T05:55:23Z |
| `feat/issue-34-p7-d4-unified-execution` | `9b85f2fb568b6dbeb8b5982399d1c1585dc7f874` | #52 | 2026-11-09T15:39:49Z |
| `feat/issue-34-p7-d6-fixed-learning-ui` | `345360ae07255c255d55350ab0e3bb177dc3b00b` | #57 | 2026-11-11T02:58:20Z |
| `feat/issue-34-p7-d7-d8-task-adapters` | `d72a716561a8e6928492eb52bca3612195776078` | #58 | 2026-11-11T02:58:42Z |
| `feat/issue-34-p7-learning-panel` | `79ce457dd8a5e8b89065e370c947863d804a820a` | #36 | 2026-11-09T05:00:14Z |
| `feat/issue-34-p7d1-d2-workspace-shell` | `bfcfe9c325c4d8c13e8d0e13603dd7283a224e5b` | #41 | 2026-11-09T06:55:58Z |
| `feat/issue-34-single-learning-session` | `51e56597afdc4afb3f8b9a33db41268fd4f92657` | #39 | 2026-11-09T06:21:04Z |
| `feat/issue-70-p11-entry-simplification-round2` | `8e744484f41522b9d15b863293fd943e09bbf5c0` | #75 | 2026-11-12T10:48:58Z |
| `feat/issue-70-p11-focus-hover-round1` | `a5eaeac7448aff9cf788669b8c5aae69cae5463d` | #71 | 2026-11-12T10:07:22Z |
| `feat/issue-70-p11-node-trail-return-round2b` | `a35da1d159443253e146843514a470d11ae35013` | #76 | 2026-11-12T11:42:24Z |
| `feat/issue-70-p11-workspace-polish-round3` | `b0b70065f11a7949b5d0d8cdce73288015647ef9` | #77 | 2026-11-12T16:58:25Z |
| `feat/issue-92-related-label-readability` | `7f816bc1ec1670e5d6a0c5eacc46478b40b0b7d0` | #93 | 2026-11-13T08:46:52Z |
| `feat/issue-95-geometry-thinking-evidence` | `4291180c7bddf2a54fc245a77803a2062b8507f9` | #96 | 2026-11-13T10:09:28Z |
| `feat/issue-97-second-sequence-thinking-pilot` | `320f5d05c67f9c065a070753bce84fce6eb77003` | #98 | 2026-11-13T11:51:46Z |
| `feat/issue-103-sequence-evidence-adapter` | `2c6fc70d013aea9a1aac9f48cfc5b9a62fe55cea` | #104 | 2026-11-13T14:13:38Z |
| `feat/issue-105-array-evidence-adapter` | `ddd539a57bf2a307605997499e2bff4fb4a3627e` | #106 | 2026-11-13T14:36:43Z |
| `feat/issue-112-rational-counterexample-evidence` | `e1b26629a872d47f402a58b1a17d55cd1baa01fd` | #113 | 2026-11-14T00:06:13Z |
| `feat/issue-114-fraction-evidence` | `e6c2b35eee8905e541c84d801db300be30e03ba4` | #115 | 2026-11-14T04:26:41Z |
| `feat/issue-116-unitwalk-evidence` | `f812d9042c03d649528da5c5f2c0a8b1eebb42a9` | #117 | 2026-11-14T05:38:06Z |
| `feat/issue-118-integer-place-evidence` | `aaca75b04dfdfa0c09c45fa5385a90e66d11e2f3` | #119 | 2026-11-14T06:53:07Z |
| `feat/issue-122-mature-evidence-expansion` | `d6811def2bb8617c3549acac452c9ccebbfe0993` | #123 | 2026-11-14T08:00:24Z |
| `feat/issue-124-groupwalk-evidence` | `0d84455821341426c02cb78df2a26067e0261145` | #125 | 2026-11-14T08:31:30Z |
| `feat/issue-126-decimal-place-evidence` | `694e34532ad4924147573e5dd5c5b937e60dd211` | #127 | 2026-11-14T08:56:55Z |
| `feat/issue-131-route-evidence` | `64286dc3a57bf3b16b64624dc14a20f509a63b6c` | #134 | 2026-11-14T10:51:08Z |
| `feat/issue-132-fraction-order` | `69b3abed8935289944cedbdd1b6911a3e1327103` | #143 | 2026-11-14T11:45:28Z |
| `feat/issue-133-groups-evidence` | `a6e2071f5b3fb82bf9ae96e551c1336c9cf39f37` | #146 | 2026-11-14T12:12:38Z |
| `feat/issue-135-transform-evidence` | `755ad4568a88bc7461f0b829efbefc0b8354bd1e` | #149 | 2026-11-14T12:36:14Z |
| `feat/issue-136-angle-evidence` | `fd3ab4c13a4b0d1c69b13a5d8e8ea0185ccb014a` | #152 | 2026-11-14T13:13:13Z |
| `feat/issue-138-estimate-evidence` | `732fa4842ce5af1265f50de8f8557ce5ef9ccc82` | #159 | 2026-11-14T16:37:50Z |
| `feat/issue-140-portiongroups-evidence` | `791ac565ab41a15fd8b173c6466d7460e3220ab4` | #160 | 2026-11-14T17:10:54Z |
| `feat/issue-142-fdpboard-main-integration` | `9cf00ca63dc774dfe205586e2d02ae03667b7a2e` | #213 | 2026-11-15T18:36:23Z |
| `feat/issue-144-samefraction-evidence` | `6b1de6a47ce090227a05a2af85b8632ad4116cb1` | #171 | 2026-11-15T05:15:23Z |
| `feat/issue-147-pvbench-evidence` | `fa3ab6295463501ceaf968d702e45c95ea5524b8` | #170 | 2026-11-16T05:59:07Z |
| `feat/issue-148-joinstory-evidence` | `78e2c76eb6db53bdb287bca2efd27e53175c975d` | #158 | 2026-11-14T13:52:59Z |
| `feat/issue-150-fraction-operations` | `40da99ca5379bdba2566c6fd0e6b9aaf0f3f5107` | #161 | 2026-11-14T17:45:36Z |
| `feat/issue-151-fractioncase-evidence` | `4dce3f62bc66cd2d2500796b713011840553bbfd` | #162 | 2026-11-14T18:33:43Z |
| `feat/issue-153-division-evidence` | `15825d3fdd3d5876c2eb530762b65ba20e08c568` | #165 | 2026-11-14T19:11:51Z |
| `feat/issue-156-wideshift-evidence` | `d0509e7f1e2dcb09dc526c2a6efaec9e1adfda2f` | #169 | 2026-11-16T05:25:23Z |
| `feat/issue-164-storyledger-evidence` | `bc25cd0675f17218d5712f6cc7e1e1e72d7fdba3` | #168 | 2026-11-15T09:12:21Z |
| `feat/issue-172-time-construction` | `9a196ed6a5bbd149fd7102f9ab8b2be6e766afde` | #173 | 2026-11-16T06:39:36Z |
| `feat/issue-174-area-construction` | `fc47517a2091e70ce8ea77d925d5b506ad3d2598` | #175 | 2026-11-16T07:19:33Z |
| `feat/issue-176-order-evidence-rebuild` | `ff8b6f1f8fad3f2fd60e405e7dc4f67eb68ce6e8` | #177 | 2026-11-16T11:09:45Z |
| `feat/issue-179-money-evidence` | `646ca283fa1adc9e910739594c3cf80427dd949e` | #183 | 2026-11-17T04:33:29Z |
| `feat/issue-214-scalechain-evidence` | `fa4b74a239e51bf9b44429064293a6263f6f5e4b` | #219 | 2026-11-16T00:06:24Z |
| `feat/issue-215-fracshare-on-main-5e25` | `7a4f4e1bf30663135eec788beb625391a9cd3f1c` | #225 | 2026-11-16T02:33:37Z |
| `feat/issue-217-mixedtrade-on-main-3ec` | `7e239d10bf48efc8048b3ec0e37a2b0b50ac1ada` | #226 | 2026-11-16T03:06:20Z |
| `feat/issue-218-fracdecompose-on-main-ee2` | `508ec2fe70ee2d0171d8ab720ac42ee88263970e` | #227 | 2026-11-16T03:39:36Z |
| `feat/issue-220-mixedaxis-main347-integration` | `b0ff5650babb55ea8c051617143d4a1c43696e05` | #223 | 2026-11-16T01:28:56Z |
| `feat/issue-221-decimalengine-on-main-e6e` | `51fefcc91f37630ae3809a7c00cf74a088298421` | #224 | 2026-11-16T01:58:55Z |
| `feat/issue-222-paperlab-on-main-6025` | `a94fdcbcb906d693368ccdc13fb852dc24bc982a` | #228 | 2026-11-16T04:49:07Z |
| `feat/issue-230-multable-main9964612` | `49adb8cc698018c6e6e92135360859141f1dd74a` | #238 | 2026-11-17T12:37:37Z |
| `feat/issue-232-unitrefine-on-main` | `97b3493b2d9b4462f8bead0ac0b58ec84b4ce063` | #250 | 2026-11-18T23:57:09Z |
| `feat/issue-233-236-measurement-evidence` | `a95ca6b583ae65fa3b050eee9414811043a8c9b9` | #251 | 2026-11-19T03:44:01Z |
| `feat/issue-252-b28-plot` | `77c8a0e91f1c14e200b4855e7a0f84008b6818ce` | #253 | 2026-11-19T07:31:42Z |
| `feat/issue-256-vessels-from-verified-main` | `bc07d9f7b8b899b80cc7dd0951e45b65e15919b4` | #267 | 2026-11-19T22:28:49Z |
| `feat/issue-270-cupfill-source-replay` | `5dc00e9ddf346e82c9b7e95bc344be54adf965cf` | #271 | 2026-11-19T23:27:25Z |
| `feat/issue-273-time-compare-replay` | `48af0d37113c96e1d599812b051cf0137a14dabb` | #275 | 2026-11-20T00:01:35Z |
| `feat/issue-276-b37-ratio-replay` | `731a9aa8efecc0be18a09f9bb274ef17e1e559a9` | #279 | 2026-11-20T00:36:19Z |
| `feat/issue-280-ratio-share-replay` | `704ac63341e24758dbf353a0228f8fd89d5f68e4` | #281 | 2026-11-20T03:00:14Z |
| `feat/issue-282-ratio-shape-replay` | `c4fd4a6a366af3ebbed43a2be8083a4ec87db899` | #283 | 2026-11-20T03:39:18Z |
| `feat/issue-284-ratio-steps-replay` | `fd499448742a334a421f97af7362229d1cb55a51` | #285 | 2026-11-20T04:07:51Z |
| `feat/issue-286-percent-change-replay` | `617fae2f6cab2277e28b03c3feba1835b7c5bd01` | #287 | 2026-11-20T04:33:58Z |
| `feat/issue-288-fraction-of-whole-replay` | `9f50cb212bd489e52b03f4712802e1455320c611` | #289 | 2026-11-20T04:53:28Z |
| `feat/issue-290-ratio-notation-replay` | `537b7b5969245b40cf491dfcf3dd444ce29a4198` | #291 | 2026-11-20T05:11:45Z |
| `feat/issue-292-compound-units-replay` | `f80b2432aaa6cbde22f6beeb98ba6318ee41dad8` | #293 | 2026-11-20T05:42:11Z |
| `feat/issue-294-unit-conversions-replay` | `5327f28f12a2c5c330860d0186a8f57ba458bd3f` | #295 | 2026-11-20T07:10:45Z |
| `feat/issue-296-proportional-steps` | `8463eea437da039ee536dadb58dece1661923a1b` | #297 | 2026-11-20T08:01:41Z |
| `feat/issue-298-proportional-graphpoints` | `dc3fb10dddf335864a1e7a65d49d71453703d9ce` | #299 | 2026-11-20T08:41:13Z |
| `feat/issue-301-thousandstep-additive-evidence` | `7d2b3fd591ed037d296404b3714f6e4f065eb25b` | #303 | 2026-11-20T09:47:10Z |
| `feat/issue-304-place-removal-zero-exchange` | `d0051b02adc23a1d9d3166efa0743012e62ee373` | #305 | 2026-11-20T10:22:46Z |
| `feat/issue-306-clock-setting-evidence` | `a93e970b431a54d572169fd0559e4441278fd696` | #307 | 2026-11-20T11:24:58Z |
| `feat/issue-310-perimeter-edge-evidence` | `558b2e6694dd2e6961ae0cd87a090fe896821704` | #311 | 2026-11-20T11:56:46Z |
| `feat/issue-312-b09-directed-jump-evidence` | `f81f4bc243dc86af6e888c1a9f7a985d294013b5` | #313 | 2026-11-20T13:06:49Z |
| `feat/issue-314-calendar-interval-evidence` | `7fa47fa97ff1554dc065a5a126e8ae6a5764914a` | #317 | 2026-11-20T15:04:56Z |
| `feat/issue-321-pv-saved-representations` | `3cd575327c06ead23dbc667c0863fab37026ea79` | #322 | 2026-11-20T17:16:51Z |
| `feat/issue-323-q05-unit-rate-steps` | `d0fbff7ecc6e07d8548ca964fb1f3abc664d1bfd` | #324 | 2026-11-20T18:12:45Z |
| `feat/issue-325-q05-estimate-steps` | `5184cf61eddf7c5fe47009c9357c7082fcf11630` | #326 | 2026-11-20T18:44:40Z |
| `feat/issue-327-b32-time-unit-parts` | `bb0b0c15ac8d9bae798122b85081981e2ba5b4f7` | #328 | 2026-11-20T19:21:54Z |
| `feat/issue-329-b32-calendar-date-reading` | `6e1180e76bac25c699e9e4b3b151f513215db05e` | #330 | 2026-11-20T19:52:21Z |
| `feat/issue-331-b32-time-identity-cards` | `f13cd8665e8a72ffd089feaee88a9ef852103b22` | #332 | 2026-11-20T21:27:57Z |
| `feat/issue-333-b32-week-day-cards` | `7e6034950480579c4b82153b4f35c4e1c23a2029` | #334 | 2026-11-20T21:56:05Z |
| `feat/issue-337-b08-positive-order-trace` | `07367dfe16e48cd26115de8a2e4507755a130af9` | #338 | 2026-11-21T02:19:09Z |
| `feat/language-grade-integration-v1` | `5d5e50b37393f0160c23728e1348bc8b9524d865` | #11 | 2026-11-04T03:12:25Z |
| `feat/learning-workbench-b-20261125` | `be0c4affec7b61db3b1e8b89614320fd87973ae4` | #383 | 2026-11-28T13:42:30Z |
| `feat/p9-line-relation-evidence` | `52539367eeaa79cd57a190d3ae2e8c2209b83d59` | #108 | 2026-11-13T15:24:29Z |
| `feat/shared-preview-login` | `b8576494a3e684d48a35b54d0778e828bd59333a` | #9 | 2026-11-02T11:03:12Z |
| `feat/spatial-cylinder-v54-20261124` | `b10e7b54a1398efff7b7c5ca670d950fb7b1957a` | #382 | 2026-11-28T13:42:30Z |
| `feat/structure-guide-readability-v1` | `3e9506e4c55266aa29eeb68a4f9c60e67c6c4359` | #2 | 2026-11-02T03:44:16Z |
| `feat/three-level-node-progress` | `2f45d3f28442dc83bada33f1588e4b3a826c91e9` | #89 | 2026-11-13T06:28:13Z |
| `feat/v54-learning-shell-beats5-20261128` | `12ecc967d7e939b1533cf88517e7d67d9c296c91` | #393 | 2026-11-28T13:42:30Z |
| `feat/v54-learning-shell-closeout-20261128` | `25be64496ac987baa4405b24c6421d036be12a2f` | #387 | 2026-11-28T13:42:30Z |
| `feat/v54-learning-shell-footer3-20261128` | `9b048be2597518df1e9a77154a7ffb811dcb5bbe` | #390 | 2026-11-28T13:42:31Z |
| `feat/v54-learning-shell-header2-20261128` | `dd15f879e5ba9113984cdf8004663d9aa83b7996` | #389 | 2026-11-28T13:42:30Z |
| `feat/v54-learning-shell-readiness4-20261128` | `b4af736cac2e6d0db971e6a08d4afc9179814807` | #391 | 2026-11-28T13:42:30Z |
| `feat/v54-learning-shell-reflection6-20261128` | `dbda78a8b4bd704af9d79152ff23ecd6e5969aed` | #394 | 2026-11-28T13:42:30Z |
| `feat/v54-learning-shell-sampling7-20261128` | `ed4a46ff4014e19116532e52a8d12ae7a5647931` | #395 | 2026-11-28T13:42:30Z |
| `feat/377-visual-semantics-pilot-20261128` | `519cced7bf15e91d75d1e2abb32cf96383d23019` | #403 | 2026-11-28T23:28:48Z |
| `feat/377-workbench-semantics-20261129` | `c1fcd05d4c622f0e95098d8f93e9dadcebc6e858` | #404 | 2026-11-29T00:06:23Z |
| `feat/378-b37-pair-step-records-20261129` | `a97bab7e7d113c4273c5c55d99efdc0c3b2514c4` | #418 | 2026-11-29T08:20:18Z |
| `feat/378-coordinate-records-20261129` | `31a7a546637c3510d66eb397542164c12a016edd` | #421 | 2026-11-29T09:20:12Z |
| `feat/378-data-mirror-angles-solid-sort-20261129` | `5e37e2d02a8dc92eff13b9114cecc0136b2bf20b` | #432 | 2026-11-29T11:13:51Z |
| `feat/378-division-records-20261129` | `66a383c6b5246978dffad2cf95d2f47423d57553` | #420 | 2026-11-29T09:18:42Z |
| `feat/378-dot-records-common-ruler-20261129` | `f1fa1ed8b97b2cf1b0d75a1d8e3ed7afb3c1bc33` | #414 | 2026-11-29T07:22:39Z |
| `feat/378-fdp-fracorder-records-20261129` | `0ef6632d2e2c7b3ef04319e628a87384debd00a3` | #419 | 2026-11-29T08:32:15Z |
| `feat/378-final-five-place-groups-convert-20261129` | `a79222b844de8791376aa438501a4fe2ede8d5d6` | #437 | 2026-11-29T11:46:31Z |
| `feat/378-final-sixteen-original-widgets-20261129` | `e908049ef7da7d4ce66ad296c5c3e0191fb9bbb7` | #438 | 2026-11-29T12:11:44Z |
| `feat/378-fraction-case-bars-20261129` | `16635845890f1cb70f92904132542d76aba2f56f` | #413 | 2026-11-29T09:19:44Z |
| `feat/378-fraction-percent-graph-algebra-records-20261129` | `f1a19bd22d5481a814ae738777a71a975104c1b1` | #434 | 2026-11-29T11:26:24Z |
| `feat/378-fraction-product-quotient-records-20261129` | `e54f70d61b7e30562705629f41d7e868cd4b069c` | #423 | 2026-11-29T10:38:02Z |
| `feat/378-geometry-measurement-records-20261129` | `76512a1bc3f0ff9200c0587cfcaaf5f6cb316fbf` | #431 | 2026-11-29T11:01:27Z |
| `feat/378-investigation-records-20261129` | `4f652de94a3de5dce1cf6cabe383bd527d7e67b3` | #415 | 2026-11-29T07:38:39Z |
| `feat/378-legacy-fraction-probability-records-20261129` | `f321a7426eebb165e3467d7b3fec32d018cdceec` | #435 | 2026-11-29T11:33:24Z |
| `feat/378-measure-money-records-20261129` | `4dbf4066ce600fc6dd8bf4568cb742f2364e5406` | #427 | 2026-11-29T10:46:32Z |
| `feat/378-nets-capacity-formula-scale-records-20261129` | `00d2025b123bb940d79b40cfd55fb72308957c5d` | #436 | 2026-11-29T12:11:42Z |
| `feat/378-pair-count-staged-review-20261129` | `ec2fa060b3835163e1bb3d0d485c3253773290de` | #440 | 2026-11-29T12:30:58Z |
| `feat/378-parity-sharing-trade-records-20261129` | `7e1d195cc830d0d5331ead715b36808c174afe12` | #430 | 2026-11-29T10:55:09Z |
| `feat/378-place-factor-estimate-records-20261129` | `16a0ff672bea1ca4becceef24155a983b03a8d09` | #426 | 2026-11-29T10:13:01Z |
| `feat/378-product-division-code-records-20261129` | `21bdecb77e51a54f3dc7e7b1daea0c92d9ae4e2b` | #433 | 2026-11-29T11:18:53Z |
| `feat/378-scalechain-confirmed-records-20261129` | `6e22b555706859de2075e4c285fe7b73db60834b` | #422 | 2026-11-29T09:36:59Z |
| `feat/378-signed-place-ledger-records-20261129` | `2c61979309efa7ff96655c8d1ced03501ec80ccf` | #428 | 2026-11-29T10:46:34Z |
| `feat/378-thinking-feedback-batch5-geometry` | `445d6871fc6b6089b93652899176bfe5f5cb834d` | #449 | 2026-11-29T15:53:09Z |
| `feat/378-thinking-feedback-batch6-measurement` | `cf9a917fd5e6e307a52c419c743acf1809cfa54f` | #450 | 2026-11-29T16:06:59Z |
| `fix/b06-countonce-direct-count-20261122` | `e086ea2be149826ec226c942035425f055c538b0` | #376 | 2026-11-22T11:54:31Z |
| `fix/core-decimal-place-reflections-378` | `b0b462027422526d6b93eeb6d85adb0bf18170bc` | #464 | 2026-11-29T19:45:37Z |
| `fix/core-measurement-area-reflections-378` | `45ca951ffbd7b87e9686b702905da7b6ab76adf0` | #462 | 2026-11-29T19:10:15Z |
| `fix/core-ratio-reflections-378` | `af4da35ac4829cde4f8925c11f1bafcb678c8d45` | #463 | 2026-11-29T19:31:28Z |
| `fix/core-thinking-fraction-reflection-20261129` | `e0ac2c7e5a275bc92822214ae91158b95e793c6f` | #458 | 2026-11-29T18:06:53Z |
| `fix/core-thinking-fraction-scalechain-reflections-20261130` | `2f769478030e5d305dd2d7c65525b66bdc030b47` | #470 | 2026-11-30T01:34:51Z |
| `fix/core-thinking-scalechain-semantics-20261130` | `bc9acca953009f122fe153adb5ea1ea963e7c0a1` | #457 | 2026-11-29T17:53:11Z |
| `fix/issue180-bounded-esm-recovery` | `222ebc125b1327b38f02c3007afe896760e8d0f0` | #195 | 2026-11-15T08:27:29Z |
| `fix/issue341-main-required-restore-original-checks-20261122` | `43f63ea719e845907b91edd8b582cd68650d41ae` | #355 | 2026-11-21T23:59:36Z |
| `fix/issue-34-p7-d3-b-foreground-flow` | `039e87965ca9a77dd8ab1b468ea090f8b5e340f8` | #51 | 2026-11-09T15:31:45Z |
| `fix/issue-34-p7-d5-direct-learning-entry` | `dabcc82cc3e7631dde83b1323a68fb4237cf7889` | #53 | 2026-11-09T15:47:31Z |
| `fix/issue-34-p7-initial-study-hierarchy` | `4be88a82ca8e6f212c28c378919a747cd83ee6ef` | #37 | 2026-11-09T05:40:57Z |
| `fix/issue-34-p8-mode-trail-performance` | `607a737c4fd883525dae12452fe61d80119c8caf` | #60 | 2026-11-11T02:59:17Z |
| `fix/issue-34-p8-startup-critical-path` | `98f29a053db1b4117dbf7885552e4526203027fe` | #62 | 2026-11-11T06:31:03Z |
| `fix/issue-34-p8-surface-node-selection` | `eb391f2462ec70ecf5431f0f31e80f54f65f4802` | #59 | 2026-11-11T02:59:01Z |
| `fix/issue-34-p10-learning-continuity-round1` | `245b56f661b3940423af135a40b41f1a96ac36fb` | #67 | 2026-11-12T06:24:10Z |
| `fix/issue-34-p10-longterm-offline-round2` | `b76411b27d31059e7725dd728c08db22ef1b5284` | #68 | 2026-11-12T06:32:36Z |
| `fix/issue-34-percent-input-grading` | `9a2e8597dfd89d34558a32e547cba92451661486` | #43 | 2026-11-09T07:27:13Z |
| `fix/issue-34-postmerge-vps-mode-guard` | `cb84dd5ddb5e82a2bd5a459fc9e69f294f0d6c4e` | #61 | 2026-11-11T06:30:15Z |
| `fix/issue-34-reflection-save-continue` | `ecc6dcd2c2af435a893eafef49354c517a459871` | #46 | 2026-11-09T08:23:34Z |
| `fix/issue-34-unified-learning-navigation` | `9c594cd20e181dc6a2117ccfd694fd944677f03e` | #44 | 2026-11-09T07:46:56Z |
| `fix/issue-137-signed-mixed-storage` | `ef8c1a86a1de308f090138e60bb0bf460f74c2db` | #139 | 2026-11-14T11:25:49Z |
| `fix/issue-154-evidence-source-context` | `36c4ff0681ff57fae09edaa3b9c076cdb269b00a` | #157 | 2026-11-14T13:29:44Z |
| `fix/issue-155-container-caption` | `3b5fe300a545c588d6b37491f5f2c8fbb1fd8449` | #163 | 2026-11-14T18:53:36Z |
| `fix/issue-166-recorded-corrections` | `60ebdc2cbdffa670f7a1bdcb78dc239da9717076` | #167 | 2026-11-14T16:15:43Z |
| `fix/issue-180-compact-module-recovery` | `3dda5f7a4da05eea7895ba0983f22d8e5192dc3a` | #216 | 2026-11-15T23:10:20Z |
| `fix/issue-180-durable-monitor-artifacts` | `b4c6ee35028c965b37c54f65f1b8f55209aa2558` | #191 | 2026-11-15T06:36:55Z |
| `fix/issue-180-offline-module-startup` | `13530cd28253aaeeba6296bc55390ef5886246c9` | #190 | 2026-11-15T04:05:40Z |
| `fix/issue-181-progress-frame` | `e8096a42e78973ab4d1a54c1a8898f3f549c23dd` | #182 | 2026-11-14T19:45:21Z |
| `fix/p7-cup-match-math-thinking-feedback` | `0b8476c2f951abf9b5195d5d5ce6fb85d240cc74` | #48 | 2026-11-09T09:10:14Z |
| `fix/p7-grid-retry-thinking-evidence` | `a91bef1cde2c4664698e7dbbd0005c41ce6293a9` | #47 | 2026-11-09T08:46:37Z |
| `fix/p7-route-end-reflection-continuation` | `0f8981b5d912ef1910059dff53cc17e629365027` | #49 | 2026-11-09T15:14:55Z |
| `fix/p10-release-port0-main377c8d1` | `112f2c4fed976bd4b057d8311a142ddee5c4762a` | #244 | 2026-11-18T07:24:15Z |
| `fix/v54-learning-shell-readiness-isolation-20261128` | `c8e32f9a12be7a5eaee757c9e28d861e1b07063a` | #392 | 2026-11-28T13:42:30Z |
| `fix/v54-mac-shell-polish8-20261128` | `442536b88e869bec0233655c9e9822dab9d7553b` | #396 | 2026-11-28T13:42:30Z |
| `fix/377-v54-progress-ring-clarity-20261129` | `24ee8dff1bec7513b545cbf59494f25d3cbea194` | #406 | 2026-11-29T01:20:11Z |
| `fix/378-angle-transform-reflection-semantics` | `7356861b251821ba1779c6d914a6f7f701817e72` | #461 | 2026-11-29T18:49:12Z |
| `fix/378-b21-commute-summary-guide-20261130` | `17e0408f03d4a6134609d5c03d577b8cb1d55d11` | #489 | 2026-12-01T04:52:25Z |
| `fix/378-core-fdp-rationotation-reflections` | `b0ba55051ad04500f8e94446b9aa6057d4ce0e85` | #468 | 2026-11-29T20:56:02Z |
| `fix/378-core-fraction-arithmetic-reflections-20261130` | `0e24aa3e3d4df403222848e73ef0752bff94403f` | #467 | 2026-11-29T20:42:04Z |
| `fix/378-core-fraction-order-reflections-20261130` | `21d11e0e141436ef15cba8d2d8cc95e58e18e1c6` | #466 | 2026-11-29T20:27:50Z |
| `fix/378-core-fraction-unit-reflections` | `813081ba22e5a81749737cd37b661a72c4478447` | #465 | 2026-11-29T20:06:44Z |
| `fix/378-core-thinking-all-209-reflections-20261130` | `e1824c0b6561e442605e4ae9ff1803f858e3b14d` | #475 | 2026-11-30T01:34:51Z |
| `fix/378-core-thinking-combined-23-reflections-20261130` | `ecad081528c59db25dfaab172b3aa637da5b1313` | #472 | 2026-11-30T01:34:51Z |
| `fix/378-core-thinking-combined-29-reflections-20261130` | `990b5ef2a8974567bf6f3f48c79fa28d54d85f2b` | #474 | 2026-11-30T01:34:51Z |
| `fix/378-decimalsum-correction-guidance-20261130` | `19a0e99e70d3f533003f3c6e13dd109aba17f853` | #478 | 2026-11-30T01:34:49Z |
| `fix/378-formal-feedback-batch3-20261129` | `a3e8e2b6a2584207f3a6d3a14ebfdbaf68990c35` | #447 | 2026-11-29T15:24:41Z |
| `fix/378-formal-feedback-batch4-20261129` | `8a14ad7aeff695be962fc72473eae58a0a2a19bb` | #448 | 2026-11-29T15:38:56Z |
| `fix/378-formal-feedback-math-observations-20261129` | `cc311158ecb4b939114dd178a0c765d8a2493143` | #445 | 2026-11-29T15:10:46Z |
| `fix/378-fractioncase-feedback-disclosure-20261129` | `1f40654643feedb58539501e7f5f245633cb87de` | #446 | 2026-11-29T15:03:09Z |
| `fix/378-grid-feedback-source-boundary-20261129` | `97606d241f7e7f4bc95e96a17f6cd67b629e2c16` | #444 | 2026-11-29T15:03:00Z |
| `fix/378-operation-division-feedback-semantics` | `cc2ccf44d46d08ad947385e9ec9dc0035e5c8336` | #459 | 2026-11-29T18:20:55Z |
| `fix/378-portiongroups-reflection-semantics` | `cb7cda4ab832d5b9d6077f3fe4e829ea908609e7` | #460 | 2026-11-29T18:34:56Z |
| `fix/378-splitfraction-equation-entry-20261129` | `b8b103a41f1b41c5d6b1020dbdd880ebf5e3c2b1` | #442 | 2026-11-29T12:58:37Z |
| `fix/378-thinking-feedback-disclosure-pilot-20261129` | `4fff0ce377e4f128c9e47a240a370a63fdc4b6eb` | #443 | 2026-11-29T13:32:10Z |
| `integrate/v54-shell-math-fixes-20261128` | `1bfa95e614fa8ebee5de3d047615fc90b1f20692` | #402 | 2026-11-28T13:42:28Z |
| `integration/issue-341-followup-126-20261122` | `210e8af8fa199def7c7112a22eab6004db866078` | #357 | 2026-11-22T01:17:41Z |
| `integration/issue-341-followup-218-20261122` | `5de4af259c07dbd9dbd2dedf0c8adacbe3fd6528` | #358 | 2026-11-22T03:32:38Z |
| `integration/issue-341-formal-source-routing-staged-20261122` | `86de7b6d9d36dd4aa11480a3979f0302760335b6` | #354 | 2026-11-21T23:51:20Z |
| `refactor/issue205-lazy-three-view-startup` | `5a5d2e9c98f0e98ca5ef22cf554e1e560e74c66a` | #206 | 2026-11-15T15:09:16Z |
| `test/core-thinking-cross-batch-ledger-20261129` | `3782e622c0f90bf87e78e6715348cc4afc3f65e7` | #455 | 2026-11-29T17:24:33Z |
| `test/core-thinking-legacy-unbound-feedback-20261129` | `067ef1548f5967338c4911413589c2fa67637a12` | #456 | 2026-11-29T17:38:50Z |
| `test/core-thinking-transform-portion-regression-20261130` | `51f873b8257f81cfc3a09df1428699e3baff39af` | #469 | 2026-11-29T21:10:17Z |
| `test/issue-34-p10-release-migration-round3` | `7dd1956416e0b060e59e3e0d380d5095052fd216` | #69 | 2026-11-12T06:46:37Z |
| `test/v54-shell-contracts-bridges-20261128` | `25be64496ac987baa4405b24c6421d036be12a2f` | #388 | 2026-11-28T13:42:31Z |
| `test/377-v54-node-tiers-20261129` | `c07fe80a1fc85af59abcbeae8d8af2edc1ac37f9` | #405 | 2026-11-29T00:21:49Z |
| `test/378-active-template-node-coverage-20261129` | `fe8c19aa1a4fa9c2f49d8889313416b366fa0a90` | #417 | 2026-11-29T08:04:12Z |
| `test/378-core-overall-review-20261129` | `0aa407d7c3e15229603f61896a8d1c01d75ef19d` | #439 | 2026-11-29T12:21:27Z |
| `test/378-core-reflection-browser-acceptance-20261130` | `6fad967961b71a5e639ac25c02ea109231e18340` | #476 | 2026-11-30T01:34:51Z |
| `test/378-core-review-ledger-2015fcdb` | `e50ba1454a5e3db20fad770d79816fd82617d79f` | #429 | 2026-11-29T10:46:36Z |
| `test/378-core-template-coverage-ledger-20261129` | `00a3066f15d63174207ae95311124160fbf02af9` | #416 | 2026-11-29T07:51:01Z |
| `test/378-core-thinking-evidence-review-20261129` | `e1f58a0607fc85760429bee0ead50f733fc9e24d` | #441 | 2026-11-29T13:11:40Z |
| `test/378-unbound-native-gate-20261130` | `fd9928e7d3c278fac382e545ae3d519131ff0fed` | #477 | 2026-11-30T01:34:51Z |
| `wip/issue-229-cubefraction-rebased` | `dd722e53d5b8340bac5f39aaa2671f051032094e` | #237 | 2026-11-17T08:10:01Z |
| `wip/issue-231-unitcover-on-354d383` | `21b15387a90a23eee28cb95b9f7ed7aa1f1004c6` | #241 | 2026-11-18T01:49:01Z |
| `wip/issue-254-b28-length-compare-verified-main` | `69193f7f34e71c8e0ec291107ba0382236c32c25` | #255 | 2026-11-19T09:50:35Z |
| `wip/issue-339-signed-order-preaudit` | `b6f05e797cd6cd2a2bc73052693e324c1239c9c9` | #340 | 2026-11-21T02:59:01Z |
| `wip/issue-378-measurement-template-20261129` | `0a781689c64baaf7daa9bee3f82281e981452ab7` | #412 | 2026-11-29T05:50:46Z |
| `wip/issue-378-shared-view-impact-20261129` | `d5f78e0c1f075414538f12518a732fc3907bd6a2` | #408 | 2026-11-29T05:09:59Z |
| `wip/issue-378-timeplot-regression-20261129` | `ee35b0c510817285547009b938b994f6c9e10cb5` | #409 | 2026-11-29T05:21:57Z |
| `wip/issue-378-timeplot-template-20261129` | `cec0dad62a16b778fd918956c28e6384da220079` | #410 | 2026-11-29T05:26:17Z |
| `wip/issue-378-tool-template-inventory-20261129` | `44e6f5c46e56f44fd80633d29ea968d2d04e3c2a` | #407 | 2026-11-29T04:58:30Z |
| `wip/issue-378-transform-template-20261129` | `6d463016afb0c4c41ddbb3c41717752093695e8c` | #411 | 2026-11-29T05:42:18Z |
| `work/central-343-a214-b39-first4` | `68baf1252896e70980e03f9db98310f0b727248f` | #372 | 2026-11-22T08:11:33Z |
| `work/central-343-a214-next95-integration` | `c78d3e71634ba39b58b36fee2cef71e64f7efa7b` | #373 | 2026-11-22T08:27:16Z |

## B. 需人工/本地 Git 历史复核（禁止批量删除）

这些分支没有找到与当前 HEAD 精确匹配的 main 合并 PR。可能包含未合并成果、历史检查点、没有 PR 的手工提交或依赖链；必须先检查 Git graph、worktree、Issue/PR 引用和分支文件差异。

| 分支 | 当前 HEAD |
|---|---|
| `audit/issue-179-label-artifacts` | `6ed32ac73c1f768312cfa0b63234bab329549ab3` |
| `audit/issue-341-formal-365-20261121` | `ae3c2a7f28e22ef73d77c2d7ed854bae95574387` |
| `audit/issue-341-gap-prerequisites-20261121` | `80383841b2b96d81930b387167a6b01aeaa5b732` |
| `audit/issue-341-inactive-feedback-wiring-20261122` | `d3ddd6ee7d1e3236cf9d01d74053489b32b1f31c` |
| `audit/issue-341-inactive-shared-preview-20261121` | `9c8040f03946c37d94ee0de5b16e69e379efb20b` |
| `audit/issue-341-independent-artifacts-20261121` | `cc04f1184d6b54aa3af75917cf313fb447f76337` |
| `audit/issue-341-native-next-20261121` | `96b037991fe9e4fbc2c11b7fd95a944de119ce06` |
| `audit/issue-341-p117-eight-prerequisites-20261121` | `d714f206371261fda35bbc4d64fa17a0232b89cc` |
| `audit/issue-341-source-lock-preintegration-20261121` | `d0b9bf929d0ddf7fcce23601cff27ff9dc0e320e` |
| `ci/issue-179-required-runner-balance` | `4f89230a5836c8a81d0319fcda90cae196f6dd01` |
| `ci/issue-261-family-routing-proof` | `fe29df56ff38018a77b48679fe1b73996262c1e8` |
| `ci/issue-264-node-family-probe` | `a7e70703195663544a782ab05069add144c12f15` |
| `codex/a258-p008-counted-estimate-20261122` | `d40148dc453fce8ad63a5e65d6b2072074466e51` |
| `codex/a258-p008-roundwork-20261122` | `415e406dd7739f7c2b9a89b9f3ba798131c70dd8` |
| `codex/a258-p010-represent-20261122` | `9f18a07568ebc5fbd3c02df689229a8f4f8075a1` |
| `codex/a258-p026-original-pairing-20261122` | `247590d801abe637ca47d9e1044d2015f27eed38` |
| `codex/a258-p030-balance-20261122` | `d13919f99937eab441aa3c80c7a73d2313785031` |
| `codex/a258-p034-growing-20261122` | `19dd6507453a118d1dd813caad5ce51fd27c8d93` |
| `codex/a258-p038-unknown-20261122` | `d91490b8aa73e77b9d66705566ef9543df0e6f17` |
| `codex/a258-p041-estbounds-20261122` | `aa25d05122fbe6de6fbcfbeb14faaacb68184e36` |
| `codex/a258-p052-fraction-cups-20261122` | `a0c8a0a4d2c469a74a0656dd1b12c88d7f1196f0` |
| `codex/a258-p056-two-mosaics-20261122` | `af2798d185a7674435e9367a3e3e1c23c51e4f1a` |
| `codex/a355-next-66-formal-prep-20261122` | `32bf43fff7377d69fb0cbe017b98298530b95683` |
| `codex/a355-next-p001-p005-native-66-20261122` | `68c403c7fb06f063997e12ede1c06142b6ecd082` |
| `codex/ci-runtime-probe-44480305187` | `438c4027d9d1cb91b754f9ecab985512b8caca22` |
| `codex/issue-341-handoff-126` | `b2391b02558e2960196866d8b2299f820b0cd09a` |
| `codex/issue-341-handoff-218` | `dadf6beb7e945bba6fa064d04b42937ef0bf10f9` |
| `codex/issue-341-handoff-335` | `3c4801f969f09a98c9f2bc4ed2f1cb953adbd530` |
| `codex/issue-341-mac-check-records-218` | `c453c7cd570c608205867a91132c86848b35400f` |
| `codex/pr-357-mac-check-records` | `e506126dbdbe5555abc44f3844378be4e4a32da9` |
| `diagnostic/issue-180-169-cachefirst-trial` | `a777ea49b79f04d5b6320b01a11fea92c5d508a3` |
| `diagnostic/issue-256-vessels-targeted` | `cdbdc35b9fbebaa40e88c9cfc71ab99d2de80dcb` |
| `diagnostic/issue-259-font-reuse-probe` | `ab8e70cb0774a89cf51dd41c7f89e91d8c81a667` |
| `docs/future-math-thinking-cross-course-roadmap` | `fad3eac94b61f6b438e11497b2f71845e1935e5e` |
| `feat/issue-22-p9-evidence-feedback-round2` | `515bf142a7ffceaa469549256a62c922ca6feba7` |
| `feat/issue-142-fdpboard-evidence` | `129ef99e3e7ca1322f5a3d2201e96a15d3f85347` |
| `feat/issue-215-fracshare-evidence` | `d6cd555a3e0d602e349b440d82f14a868cdb89ef` |
| `feat/issue-217-mixedtrade-evidence` | `b8268bfbcef8ea03603493ecf0833bf9eeb80883` |
| `feat/issue-218-fracdecompose-evidence` | `c26ed7edfcaa1a729204aec66413ace254740bdd` |
| `feat/issue-220-mixedaxis-evidence` | `f0b9246012fbe3de2c0b71efe7bd494d0171ce9f` |
| `feat/issue-221-decimalengine-evidence` | `4a18f3d835fce58f67fbfe6412f57c8ee46fdc78` |
| `feat/issue-222-paperlab-evidence` | `b458ffc951e2b488b403866254755c0fd61393c3` |
| `feat/issue-229-cubefraction-evidence` | `f7a679f6147abbfc473f5d44933b381d82bbaf96` |
| `feat/issue-230-multable-evidence` | `6307317f638e115eedbdfc3ced7f04194ccd8bc9` |
| `feat/issue-231-unitcover-evidence` | `6ba8dae4cb493fe713e19dfdd7c230b7b62f01fe` |
| `feat/issue-232-unitrefine-evidence` | `7aaf258ebac6d692e960eed0c34c5a1433a63703` |
| `feat/issue-233-ruler-evidence` | `e79db84ee454ecb56e407fe28e1a711c9a669658` |
| `feat/issue-234-balance-evidence` | `c13bf79a7c96191e1fab9940847a1a2abd8abc25` |
| `feat/issue-235-scale-evidence` | `781ef9e3e49453e48314581aef18cff402292f5c` |
| `feat/issue-236-convert-evidence` | `781ef9e3e49453e48314581aef18cff402292f5c` |
| `feat/issue-282-shape-scale-replay` | `f2c029f1db37997900516b3a1f9ca1dbf1569f86` |
| `feat/issue-335-b32-calendar-month-cards` | `969e081fccdbf4f7789d84aa348b23717e824496` |
| `feat/issue-undefined-b32-calendar-date-reading` | `98d3b4d1f57ef086446501dda16857f327831d2e` |
| `feat/issue-undefined-place-removal-zero-exchange` | `74e28331795ed81fcc351f5931c28fadcbefc7b4` |
| `feat/issue-undefined-rational-counterexample-evidence` | `cf926fdc25681c9e17a354ff1b960148d7124102` |
| `feat/language-concept-audit-v1` | `005bde7c7fa90eb9069e769f82397eb143349b42` |
| `feat/spatial-cards-3d-v1` | `991dbb16e32110f482db2ca4fa0fd7b8992e7c38` |
| `feat/378-area-pieces-records-20261129` | `0f9857567e7d04ab0fef6f16b3101d05c0bc9928` |
| `feat/378-symmetry-circle-records-20261129` | `efb0cf887d3c45370c1bf4d8c6621dc2a86f955b` |
| `fix/issue-155-division-container-caption` | `35f8ae8fc7c820963daedc4234d64bfb381de6c3` |
| `fix/issue-378-b06-recount-order-20261128` | `61ec9b51413386eb330a4aa2bd4d72477d16a467` |
| `fix/issue-378-b21-sample-feedback-20261128` | `7590f6e8833458ea5c1f160ad0320b510093cb8d` |
| `fix/issue-378-net-representation-20261128` | `caf3fcc549aa8f73b34b400dcbb5bbd2b4b03456` |
| `fix/378-b04-layout-lane-20261130` | `93187224a99082048121d74f996f456d635b54f7` |
| `fix/378-correction-release-r2-staging-20261130` | `19a0e99e70d3f533003f3c6e13dd109aba17f853` |
| `handoff/issue-343-a214-20261122` | `0b04a61d567cd25b04b61bad49105aef6def6285` |
| `infra/a-dev-only-tests-20261121` | `0da77fa915ee3ab460853aa529e54e4ea31acb1e` |
| `integration/issue-341-all365-shared-20261122` | `fec2d5446c979741e3207a0c70f3e792a10eb5cf` |
| `planning/dual-lane-20261121` | `02b634dcb6bf76972754b82924f04282530c40df` |
| `planning/p008-p117-audit-prep-20261121` | `ae6abcdf5a0a529d1cf6370b0c1378f6707b0b12` |
| `review/issue-341-p007-codex335-20261121` | `0cafdaed5aad3d32bf09ab1d9abf6e77130a069d` |
| `test/grade-panorama-pr14-pr15-combined-20261105` | `23514325e52730f08f9739310ec5ee9ba2727788` |
| `test/issue207-mac-local-service-ab` | `f23b786c0a0098bf8a9749caf5de4da8e6b59732` |
| `test/issue210-math-only-gate-proof` | `c40766b6cf3e1ee13aa5be8274d11190a2ef630b` |
| `test/issue-378-b06-counttrail-baseline-20261128` | `2c0369b25f37a8b8b5622556552f3ac367d689c5` |
| `wip/issue-147-pvbench-circlefix` | `0b8791d07bc86f3b7499d99fb2360b30ca21a6c3` |
| `wip/issue-147-pvbench-on-wideshift` | `36ef11d74aeafbee39058cf237a8ac5d266cf548` |
| `wip/issue-156-current-main` | `f06cddb2d308781b68dd775c9a966ff575ad3f47` |
| `wip/issue-156-wideshift-circlefix` | `ed97b458ee18906b95b29123534c31c00b4bd700` |
| `wip/issue-156-wideshift-on-228` | `864007c4eec67674e63767620422e4410d172aa7` |
| `wip/issue-172-time-on-pvbench` | `a770a49027783fca78b3ee88c594c3fc5aa686f4` |
| `wip/issue-174-area-on-time` | `f4fcfbb93d16ac0176b9cb908f17dc3e15aad1b3` |
| `wip/issue-176-current-main` | `4b708290e5aa5ff0496f95eb5e2f8997e4db971f` |
| `wip/issue-176-order-on-area` | `adab5f65406283cbb5a58d3c0ca6452ef59f6019` |
| `wip/issue-179-money-on-order` | `9b36f805d3a6d7fd79e96ac64445c574031d5648` |
| `wip/issue-215-fracshare-on-224` | `1149344e3fa7c0a23f52c0920587f53a4265206c` |
| `wip/issue-217-mixedtrade-on-215` | `5e58431050fd852061b4bab2752973069f552cf2` |
| `wip/issue-217-mixedtrade-on-225-fix` | `72b4b693f0ef35d78206218b456819376cd58cf6` |
| `wip/issue-218-fracdecompose-on-217` | `5f790263df22eaf558aa5a64e0665b1242e3f4fb` |
| `wip/issue-218-fracdecompose-on-226` | `2179ccecff75c49b5d8f7fe5f4d1841be7662748` |
| `wip/issue-221-decimalengine-on-223` | `41ed6567f463c2a29b0bbe78528e2cdcdabfa29c` |
| `wip/issue-222-circle-visibility` | `a94fdcbcb906d693368ccdc13fb852dc24bc982a` |
| `wip/issue-222-paperlab-core-main3ec` | `37ff123c3a12dcef715733ae70c36370ced2ad45` |
| `wip/issue-222-paperlab-on-227` | `5f738389b088f505ab7d265bf313c9a598894334` |
| `wip/issue-231-unitcover-on-238` | `669006837b1030e05677accd3f983524e7dcf006` |
| `wip/issue-254-b28-length-compare` | `455bd9a162986c26a8ae2c6d2f909cb2532dcb89` |
| `wip/issue-256-b28-vessels-independent` | `76dfa432b4a9bb109c3505e7362e7762bab37540` |
| `wip/issue-378-timeplot-template-rebase-20261129` | `cec0dad62a16b778fd918956c28e6384da220079` |
| `wip/learning-workbench-b2-20261125` | `07cae37906a1a47ef22f5bf0ee5998e9c888924f` |
| `work/a/p001-gridarea-contrast` | `a373ada1be486b5d71d731f17e6317b6f7841d3d` |
| `work/a/p002-wide-order-gap` | `82f07469947cb9861aced40eddd5a1f480ab8346` |
| `work/a/p003-rulejump-equivalence` | `dbc7e3560384737f8e491d33aaa9f5547fd494f1` |
| `work/a/p004-quadrilateral-inclusion` | `3662ff0e7faa71a1c6830909ef064b141a8d5d4c` |
| `work/a/p004b-quadrilateral-nesting` | `4b1d888921330bbdb06654654787a30c70745bc6` |
| `work/a/p004c-closed-polygon-pick` | `499bf5d343ce1e8af144e0a227e2400f9c2932e3` |
| `work/a/p004d-triangle-drawing` | `abd7f41bf763b6d84c567670a8069cbc82bf55c6` |
| `work/a/p004e-regular-polygon-conditions` | `99e07c4e2c9410125176b4a9f4a31105e0a53ac1` |
| `work/a/p004f-four-point-quadrilateral` | `9b7f06d17268b208c332b23637988b5455e8b0c4` |
| `work/a/p004g-polygon-vertex-count` | `d25a44e1c2a8fc8759bfb7e820eee97254f6904e` |
| `work/a/p004h-pentagon-side-trace` | `2e4c7e119ab423ea956b365f4caf4c7e8e8d153c` |
| `work/a/p004i-rotated-parallelogram-family` | `f51b43b8c55ee99e7cc01da1b65d78c70a7883dd` |
| `work/a/p004j-regular-hexagon-construction` | `4ce45a5e652125a28f97016d32f35b7489df9aa8` |
| `work/a/p004k-shapefacts-parallelogram` | `d5a87dbcee564406cec432487fc64d958097651b` |
| `work/a/p004l-words38-pentagon-side-trace` | `22c063ea8de2bbc94f592ad9c36c523251b37840` |
| `work/a/p004m-cross-source-square-inclusion` | `d9c6f01ce19d6b93e698f5563c6ff48c029e9fb0` |
| `work/a/p004n-geometrynotation-hexagon` | `d0dd8b440e91cc2d7015dc8c7a856b6bc4c23e06` |
| `work/a/p005a-acute-angle-comparison` | `2f8bf2d715fabbc5c15e664de9c62780b70f71a3` |
| `work/a/p005b-angle-ordering` | `8e595357d081d62c444861550d259996e15105dc` |
| `work/a/p005c-native-vertex-angle-classification` | `ffae8774686b6a572f2f9eb488078ae6d0675e3d` |
| `work/a/p005d-cross-source-vertex-angles` | `5d08c89e98ee3c74ed4931fed8432b6fa44b3a05` |
| `work/a/p005e-directed-angle-classification` | `22353075b55ebb81b055d35500e5eb281c866024` |
| `work/a/p005f-native-angle-estimates` | `60e083a100cbb3833fa968b4de1db67d0a3b8bc4` |
| `work/a/p005g-native-protractor-alignment` | `7c62d3f5d80833a48c9459073c039901ab3d02e4` |
| `work/a/p005h-native-parallel-transversal` | `cf4ec2258fe91793730cf319a9960e9d90eff8f6` |
| `work/a/p005i-native-triangle-corner-sum` | `fa8554b539181bdc61b957e36428cc857a7de724` |
| `work/a/p005j-native-polygon-triangulation` | `95ff2bf5e337e0b240e8c219e07576186186b25b` |
| `work/a/p005k-cross-source-angle-order` | `e72a8a3689f7a8be3319c1c5e6d9f26bb968fa95` |
| `work/a/p005l-reason34-polygon-fan` | `b92c976ce016b7ac562b22095d3007be1982b445` |
| `work/a/p005m-native-fractionreason-anglejoin` | `89b87873c5b6f4d0d3f11c41fe66a1a2c7b28bd0` |
| `work/a/p005n-structurebridge-parallel-rectangle` | `d0e5c27e9b737dfd12cfa39c3f22a5e8480df9c2` |
| `work/a/p006a-category-frequency-count` | `dd4459d4daaa394674ee8a8e7d9b24614f77cef7` |
| `work/a/p006b-frequency-pair-ties` | `232a4da940d97bda0bc6320229e111ed33dd95ce` |
| `work/a/p006c-native-frequency-scopes` | `21ac6f9ef4f089a2847c295eaa5e03cac67f1158` |
| `work/a/p006d-native-countif-records` | `8acf9eddee78e610ec971e8b0212eda5f1adfd86` |
| `work/a/p006e-bounded-survey-plans` | `906fe4cb54c3029b387811453d3557e63d83054a` |
| `work/a/p006f-native-inference-boundaries` | `69795ef4ebce224a8affcde9c7e493c0afea9fce` |
| `work/a/p006g-native-question-schema` | `ed56d6f5577e6518d416dbe825ac085753fca520` |
| `work/a/p006h-native-usage-vs-people` | `39bc0c1e0eaacd37ad47d8830323970371bf092d` |
| `work/a/p006i-native-studio-row-to-chart` | `d96595613af91d749d6f8b726286433a057466db` |
| `work/a/p006j-playground-three-day-usage` | `71b46ed648896ced73d63d8682e1c2d4f07af70b` |
| `work/a/p006k-native-simulated-survey-studio` | `4b4e9f3ce653de51f5e5d9851fadf5e1446a73a6` |
| `work/a/p006l-native-random-sample-record` | `6f25ed7bb4902fec9e15f3eb8b10aaf034698728` |
| `work/a/p006m-native-sampling-frame-contrast` | `bc2c99deec41bcc32adbca98648e27ee057a05be` |
| `work/a/p006n-native-repeat-sampling` | `52508d2d32a4d338e59641643a653c2aecf01e3c` |
| `work/a/p006o-native-club-vs-all-repeats` | `cf67a5b63c606cf0166f58da1ba7e80fdc4912a0` |
| `work/a/p006p-native-sample-size-ranges` | `fc260379a78d188662f95d05e2e08a77c25bfb82` |
| `work/a/p006q-native-sleep-means-vs-individual` | `408437d602bcdebc24e9f642d5f584209f67cf24` |
| `work/a/p006r-native-question-variation-checks` | `6738eb3bdcde508a43a042ead5218e42742f9994` |
| `work/a/p006s-native-survey-frequency-snapshots` | `90f899455006eff1e99761b91b3586eefb017834` |
| `work/a/p007a-cube-frame-edge-build` | `6666ad4f5d09d124c11dc8309c9ea39bbae6efb0` |
| `work/a/p007b-pyramid-view-identity` | `6a2bd6024727cccbae2c143d82568e44e32640b4` |
| `work/a/p007c-triangle-sas-drawing` | `01f3a0942b3c7f4d190f89f62b334f8868dfff41` |
| `work/a/p007d-native-rectangle-dimensions` | `6c0e5265ad106820085ef3529dffddda662a7fbf` |
| `work/a/p007e-native-regular-pentagon` | `6c8f91980f6a44e6180b0d56530ddb2cc7a8c526` |
| `work/a/p007f-native-circle-radius-diameter` | `f39bfd988ca85d4709dc942c3704e31c21e2f212` |
| `work/a/p007g-native-compass-perpendicular-bisector` | `3ed4b279f63039f0926fb59cbfdbce321bf7fe12` |
| `work/a/p007h-native-compass-angle-bisector` | `dd4faa8eadbd2253c4b21774f435e24c93f6e96c` |
| `work/a/p007i-native-compass-exterior-perpendicular` | `44521400301c1053f9fa48e825def87f02c066b9` |
| `work/a/p007j-native-rectangle-invariants` | `00f6dbeec869b866ed9b8df4cd61a322eee170ef` |
| `work/a/p007k-native-pi-circumference` | `1f528006c22aac2f7ea7d91a80ff3dcdad2ede81` |
| `work/a/p007l-triangle-sas` | `62e5ad637bcd4cda7d63e8a90dcec3ca160dcbcb` |
| `work/a/p007m-triangle-sss` | `9eb90f233d66077e78c8b4d60569d4575ee88469` |
| `work/a/p007n-triangle-asa` | `eea37181efe7892428e21599228d4b6419f6d26f` |
| `work/a/p007o-triangle-ssa` | `656c4cd2141fadc35d08566b40b841fa9bacb64c` |
| `work/a/p007p-native-circle-terminology` | `a321983639798aba2223629f1b17fe486e99db8b` |
| `work/b/a214-handoff-20261122` | `348b9221562d8f4da66c3778f126481df7c56efe` |
| `work/central-343-a214-next95-staging` | `74d8a5d95f8f2ca3053be00098140587b359c94a` |

## C. 明确保留

| 分支 | 当前 HEAD | 原因 |
|---|---|---|
| `archive/pr169-head-4467f2a9-before-main3a8` | `4467f2a9c7e78e037795baef608a3f24a4d0fda3` | archive history |
| `archive/pr170-head-42e9c42b-before-wide-main` | `42e9c42b82827d33fabfff291ecc9b513164ffd7` | archive history |
| `archive/pr173-head-4dda5a07-before-pv-main` | `4dda5a07e836add91e554b12d2fa3854507933d9` | archive history |
| `archive/pr175-head-df09ce3a-before-time-main` | `df09ce3ac8120cf9d7cd0008c91b029384e9c7ac` | archive history |
| `archive/pr177-head-c7c6d710-before-area-main` | `c7c6d7108014b649b0bff24582812747f978c214` | archive history |
| `audit/378-b04-embedded-layout-diagnostic-20261130` | `246759b22e5d3bff703138f81121aff8bdfd0933` | explicitly preserved by archive decision |
| `audit/378-stage3-extension-first-pass-20261130` | `06cbf897b9b173ac9f7ce5f094b6753d126fa3e2` | explicitly preserved by archive decision |
| `audit/378-stage3-extension-joint-20261130` | `2a360938d6d775ecbf3e0d2f005f4890f39eb9e0` | explicitly preserved by archive decision |
| `chore/repository-governance-closeout-20261201` | `b59eeebeb178317083821d3c70053143db15e664` | open PR |
| `ci/issue-187-division-browser-capacity` | `7871e696b2e953b1ad689a6198d63b04c933fe4b` | explicitly preserved by archive decision |
| `codex/378-core-division-reflections` | `1688a8e09d308c95843e6515001e5766f78745f2` | explicitly preserved by archive decision |
| `diagnostic/issue180-fraction-native-window` | `b392cff4e634060aeaa3aca527e7a65117d0444d` | explicitly preserved by archive decision |
| `diagnostic/issue180-fraction-ops-native-recovery` | `6ee60c348665b4fdb1924f10b18dd47dc920f031` | explicitly preserved by archive decision |
| `diagnostic/issue180-historical-abort-replay` | `52878d61a241f88805e4bb0f60eca8952cb69149` | explicitly preserved by archive decision |
| `diagnostic/issue180-original-sequences-first-error` | `ebc5ac4cebe66d99e1e98f3990e1fca9fcbbf210` | explicitly preserved by archive decision |
| `diagnostic/issue180-recovery-module-graph-trace` | `d23a845301c98007d76d397fabd31ba43de1e5eb` | explicitly preserved by archive decision |
| `diagnostic/issue180-runner-pressure-ab` | `c0debf1c6181e7ab82dd82ab2c1e0ece523385ce` | explicitly preserved by archive decision |
| `diagnostic/issue180-sw-loader-controlled-ab` | `fe1a94274948b521369cec284d42af2444d986c0` | explicitly preserved by archive decision |
| `diagnostic/issue180-sw-runtime-passive` | `02f450ab2ad5b5030d7c5bc4d372ffee76f0484a` | explicitly preserved by archive decision |
| `diagnostic/issue180-targeted-reset-native` | `0ba131f49d2a3b4cbc1d26719fd7df5cdcf9fcfc` | explicitly preserved by archive decision |
| `diagnostic/issue-172-offline-reload` | `bea240e2027c35c170bd1bae471372a01568a64f` | explicitly preserved by archive decision |
| `diagnostic/issue-180-artifact-review` | `956ba8421ed87a66803982605f21fd48d2862200` | explicitly preserved by archive decision |
| `diagnostic/issue-180-fractioncase-startup` | `773075c1b577a4da28a96cd1041b49eb22259bce` | explicitly preserved by archive decision |
| `diagnostic/issue-180-long-offline-reloads` | `ad6cfdb4f7500dce2fdcc78c2299cf3b82b742f9` | explicitly preserved by archive decision |
| `diagnostic/issue-180-mature-startup` | `659a9b490d3230335c2bb039d0f0e23547572d5c` | explicitly preserved by archive decision |
| `docs/spatial-cylinder-visual-reference` | `3f62d9c627d8b315d9413a3b3aeeba424b1c2636` | explicitly preserved by archive decision |
| `feat/issue207-mac-local-optin` | `35b114634e9da87e84b9d56a5c6824cd54d30c3e` | explicitly preserved by archive decision |
| `feat/issue-141-place-removal` | `96146a511ec9ba5951bd3579fde7b5acfc9cb517` | open Issue or paused candidate |
| `feat/p11-constellation-original-20261122` | `7e4ee3a43851f827a9bdd9369111af35d105f214` | explicitly preserved by archive decision |
| `feat/p11-cosmos-map-v1-20261122` | `99ea5c7746f2692871e27a0fb57b78b96adaafa9` | explicitly preserved by archive decision |
| `feat/490-local-tutor-a0-preflight-20261201` | `b59ab7e3c25a4d8908945eda2ff0204be2f5ab1e` | open PR |
| `fix/issue-378-b04-chart-answer-guidance` | `e6ac878096c5e418d4460e6c4a3dea64e72a4519` | explicitly preserved by archive decision |
| `fix/378-b04-chart-vocabulary-separation-20261130` | `64b4c6a47f363ef473966eed352e8030aaac7c26` | explicitly preserved by archive decision |
| `fix/378-b21-observation-first-pilot-20261130` | `29d58ef275b3f093b99483604fe09d2b75634bdb` | explicitly preserved by archive decision |
| `fix/378-b21-statistical-measures-quartile-20261130` | `1ee22324504399d49bf95e1ea4e06d396d864604` | explicitly preserved by archive decision |
| `fix/378-b21-summary-correction-20261130` | `c3b407f0fe2681b8685ae96ceb7584d2a6bca8f4` | explicitly preserved by archive decision |
| `fix/378-b21-summary-interpretation-20261130` | `987d1404eb4a0809c8e1f1d955486219bac380c4` | explicitly preserved by archive decision |
| `fix/378-core-fractionparts-groupwalk-reflections` | `e80333c316e16cdd842b175c4725ca631d3ac563` | explicitly preserved by archive decision |
| `main` | `58122b1286fda3b030cd5188b62903e003759c49` | protected main |

## 执行规则

1. 不删除 main、archive/*、开放 PR 引用分支、用户明确暂停/归档并承诺保留的分支。
2. 后续删除候选须重新核对实时 HEAD、合并历史、开放 PR 引用及本机未上传成果。当前清单记录的是本次操作，后续清理须重新确认范围。
3. B 类分支逐个保留或转入明确 archive；不得仅凭名称、年龄或 behind main 删除。
4. 删除分支只删除 ref，不删除已合并 main 的代码；但若需要保留独立历史引用，应先建立 archive ref 或保存提交 SHA。
