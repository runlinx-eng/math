// #378: preserve the historical reviewed fixture hashes verbatim.
// Only explicitly reviewed presentation-only changes may move the current runtime pin.
// Source models, task definitions, grading, route and evidence assertions stay frozen.
// Base: fb9e213b024d0f3bdda4554980d4d960c5efed3d; reviewed PR #407 HEAD: 8dc9281c6d0fc95d0dd59c9cb4e036aa5e0fef0f.
// Keep old+new hashes literal; never calculate the expected value from the current file.
const changes=new Map([
  // #378: B30 area pieces and B23 symmetry/circle display-only revisions; historical fixture pins retained.
  ["dist/learning/phase5/b30-view.js",["09c3350a8563c5b4e88b47c480bb38f33a5556f1a6608e41bee1ae9893511269","c690f839cf1f7a6b2ffed69baed56d5bf56cec74dc125f9032783d877b6550c1"]],
  ["dist/learning/phase5/b23-view.js",["aeb8697a51bbd6354e5512d61ff34af9ad5eed3ed8a00176522b0bd199306f5f","8b26ae5c0f8dde4cf7f88d2b20246d5d27e29cd749f6412ae774844237bca928"]],
  ["dist/learning/phase5/b08-view.js",["b3afbe830e8eed6c56ca728e59bef0ffdf7c6ce35dd22e045d91e8320c55318a","691c773b2f5e7b01ac46177b93b3b9b38f99354a825aa3a9688d1cc6ae9e5d78"]],
  ["dist/learning/phase5/b15-view.js",["faa0b7a58440e91423adef782bc40170812f80726521b935a3289a75251a306e","c4d77374481bebde90410414fb213f0ab8ed003a52806a2d518cfa8df97a667c"]],
  [
    "dist/learning/phase5/b14-view.js",
    ["964a738353548589afa95ce39eeac6b03a2e07e925b25362f567b481b273b007", "30150453427fad435424500e2ddfd5e274a387a7490a00c17a80f94146abd940"]
  ],
  [
    "dist/learning/phase5/b16-view.js",
    [
      "2f319e0c77dcbd612cbbb71e21b728fad5e9dc7c257cbd94a6808c7ec4f459e7",
      "c6a10177d6b86567a38a2fef5c179aa64c31e197cf0eeae2afbb7feade22252b"
    ]
  ],
  [
    "dist/learning/phase5/b17-view.js",
    [
      "7ae3320116fc5d75cc4d576794c207d1d1ea54b490f46f406403d21b1e0c5d27",
      "cd331d225358aa617bddd1490532a56f5fe3a52631d8e129e94d0dcc6f6021e4"
    ]
  ],
  // #378: B18 original-amount strips and submitted count comparison; original evidence sources remain pinned.
  [
    "dist/learning/phase5/b18-view.js",
    ["65b37faa851efc0d2f1b50a4f928b73a3be9aadda5fa29659c5e13475987fff9","4242328fdfe77e54660452f159a2bc7bae5a7cfc8424d3206a1919e31948b91f"]
  ],
  // PR #411: actual operation guide and finite prediction overlay; historical task/control fixtures stay unchanged.
  [
    "dist/learning/phase5/b24-view.js",
    [
      "7781da0fe9047f0a6324b6d7035c3edcec43d82a3b8829a1af628a4e6c5919ef",
      "16984ee5f41a22497fe58772ad1bd3751ff94411191e8616176f0c6a0af997ec"
    ]
  ],
  // PR #412: task-supplied measurement drawing, saved-reading note and submitted conversion bars; historical sources remain pinned.
  [
    "dist/learning/phase5/b28-view.js",
    [
      "6fc48e49db9ce7c67e88c52db9740b602f42d95cd6a5756d3f2b8b3e8adb77d7",
      "1285a545e6fe055ae6dab5f8f9d8368486cae83993f0e9887efb2226c5183f33"
    ]
  ],
  [
    "dist/learning/phase5/b37-view.js",
    [
      "74a05e555a7bb36c15513a66399383ceb8af723e90817e142d8e7c07ad19b598",
      "2e02545ab8bb3b49e33db893c80cac868b9c38735007a9c1be248e6bed0e7e08"
    ]
  ],
  ["dist/learning/phase5/b33-view.js",["9d6d88df23878b4c46059c37b01a9fc34c2d501f66c6dac9e985cdb265a50e26","b06eacfc08f1256da5da35c426ef7fa31291140576cc000c450c0b5869ab27b5"]],
  ["dist/learning/phase5/b29-view.js",["9333c05ee6efae18aa7a6e0dc3e2069555f18cb0db68d609d5e1a010ddf95836","cb9206ed78b7be8e45dd6a2ed0725e886d1c57285637f54a2add678c562cc9d8"]],
  ["dist/learning/phase5/b11-view.js",["76a245f5c9b12100e26eb4e21579f556e3592c2f4570063cb04712e03677add5","367aa3a44cba2e02b8c0e56e359bb68d99a81bcde57074c6d5aec3effc292cdc"]],
  ["dist/learning/phase5/b07-view.js",["09d4f209a4459b425f6c24edc79179b4d6ce4a6ea50d86b7bbd5c16a9e3f6d82","6ff900b756e1bf439b6432747dc926ee8cdaa5c9927ede6fa94ead076ff84dc5"]]
]);
export function currentReviewedViewHash(path,historical){
 const change=changes.get(path);
 return change&&historical===change[0]?change[1]:historical;
}
