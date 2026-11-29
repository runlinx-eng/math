// #378: preserve the historical reviewed fixture hashes verbatim.
// Only explicitly reviewed presentation-only changes may move the current runtime pin.
// Source models, task definitions, grading, route and evidence assertions stay frozen.
// Base: fb9e213b024d0f3bdda4554980d4d960c5efed3d; reviewed PR #407 HEAD: 8dc9281c6d0fc95d0dd59c9cb4e036aa5e0fef0f.
// Keep old+new hashes literal; never calculate the expected value from the current file.
const changes=new Map([
  [
    "dist/learning/phase5/b16-view.js",
    [
      "2f319e0c77dcbd612cbbb71e21b728fad5e9dc7c257cbd94a6808c7ec4f459e7",
      "c917236562e6d66100fef96bb6bc5d1aa7ea43daa157e95b3b333a42fa0861a7"
    ]
  ],
  [
    "dist/learning/phase5/b17-view.js",
    [
      "7ae3320116fc5d75cc4d576794c207d1d1ea54b490f46f406403d21b1e0c5d27",
      "1d3ff7fe37b5c9f390e9a9cc7508e72a3cb1fa3bac63652b5267623033723e65"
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
      "de08a146049e9ed8a13f4b229b06a6a9e0a571e9e90f8aefc119bf79f3a909ee"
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
      "e4d1ed2af1d6f5aa4029443f9c10a805c9ab247067f840e445f330229d26bbeb"
    ]
  ]
]);
export function currentReviewedViewHash(path,historical){
 const change=changes.get(path);
 return change&&historical===change[0]?change[1]:historical;
}
