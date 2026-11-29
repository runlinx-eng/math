// #378: preserve the historical reviewed fixture hashes verbatim.
// Only explicitly reviewed presentation-only changes may move the current runtime pin.
// Source models, task definitions, grading, route and evidence assertions stay frozen.
// Base: fb9e213b024d0f3bdda4554980d4d960c5efed3d; reviewed PR #407 HEAD: 8dc9281c6d0fc95d0dd59c9cb4e036aa5e0fef0f.
// Keep old+new hashes literal; never calculate the expected value from the current file.
const changes=new Map([
  [
    "dist/learning/phase5/b14-view.js",
    ["964a738353548589afa95ce39eeac6b03a2e07e925b25362f567b481b273b007", "d185ecb0261618ea54249d61a87a985cb2c33f87d7983bca06842c2804b2c3d6"]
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
    ["65b37faa851efc0d2f1b50a4f928b73a3be9aadda5fa29659c5e13475987fff9","0bf348282b7dc61229653e585e7cf167554e4aef72772e734767e2f708f72cc5"]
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
  ]
]);
export function currentReviewedViewHash(path,historical){
 const change=changes.get(path);
 return change&&historical===change[0]?change[1]:historical;
}
