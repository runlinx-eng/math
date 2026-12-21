// #378: preserve the historical reviewed fixture hashes verbatim.
// Only explicitly reviewed presentation-only changes may move the current runtime pin.
// Source models and task definitions stay frozen except exact reviewed presentation text edits.
// Grading, route and evidence assertions remain frozen.
// Base: fb9e213b024d0f3bdda4554980d4d960c5efed3d; reviewed PR #407 HEAD: 8dc9281c6d0fc95d0dd59c9cb4e036aa5e0fef0f.
// Keep old+new hashes literal; never calculate the expected value from the current file.
const changes=new Map([
  // #534: separate submitted stories from optional reflection notes.
  ["dist/learning/p3-view.js",["100a430403ff5e5cce93546ebbce803df84fc4c602c2b6bcf6a342d53fe68a78","3ead963cf1d206d90c9463ea379a0d1f0b47c618aad7b9c52c4d771221d6215d"]],
  // The current chart is versioned on Check. Prior submissions retain their scale rule.
  // #533 distinguishes newly checked fraction notation from historical numeric credit.
  ["dist/learning/state.js",["e20c834d9741761b57c60cc0ca385d604b9b9e16e7e6a383e36ef0696a21e8db","8254622c3ad69a43e21db3e1b9a98dfdd1f713bfd5fe635676ff2c322543195a"]],
  // Grade 5–6: mirror retry copy and ratio comparison guidance only.
  // The inverse-edit tests pin the unchanged grading and replay code.
  ["dist/learning/phase5/b24-model.js",["2d7ac1bba93bc201990e4c94452592cdb78d0c4e490f4f6e647744c0d9e93b04","10585ceeb553941bbcc3d321127b31e739cca06c36ba50be55b92312f6269514"]],
  ["dist/learning/phase5/b37-model.js",["b29141ed6ce37ed6e0324d4d65f7cd0fcdcbf25f17a9e461b9206867922d8faf","6a064eef7e9e51e5cbdc4a3792ef1e5aa8d164fba6bab19b439b62756208c188"]],
  // PR #524: exactly two B17 prompt strings and x-fracrename feedback text/selection.
  // The original pass predicate, action replay, task options and stored records are unchanged.
  // Historical hashes remain literal and the inverse-edit regression verifies their exact bytes.
  ["dist/learning/phase5/b17.js",["7598232e6f0d99ffbfedbd1e2bd923c45dec5afc935bfc7fca415ed5370bb9b2","814176c2bc5f50bd5c54c0d38f23390535dfe78874a1efbafa8727a09b4bbd9d"]],
  ["dist/learning/phase5/b17-model.js",["52e8665b482c26ad444c95096130ef87c89b0793038db101fcc2cce23320ae78","c213a0eeba845b580fcdb9946f7f98d82060aa2d46183bcc2f9e5027d030ff20"]],
  // #499: only the original experiment footer link is removed; no record/import/controller changes.
  ["dist/v2.html",["a73ea845ddc383ff5c094fe0d48d016059f2fc0dfd31bd86077ce368fb17f29a","2d8f9b8673ac07158c2727fe4d8ed6fdda68a6e1d77bbd3c3286e84ab627675f"]],
  // #378: B30 area pieces and B23 symmetry/circle display-only revisions; historical fixture pins retained.
  ["dist/learning/phase5/b30-view.js",["09c3350a8563c5b4e88b47c480bb38f33a5556f1a6608e41bee1ae9893511269","c690f839cf1f7a6b2ffed69baed56d5bf56cec74dc125f9032783d877b6550c1"]],
  ["dist/learning/phase5/b23-view.js",["aeb8697a51bbd6354e5512d61ff34af9ad5eed3ed8a00176522b0bd199306f5f","8b26ae5c0f8dde4cf7f88d2b20246d5d27e29cd749f6412ae774844237bca928"]],
  ["dist/learning/phase5/b08-view.js",["b3afbe830e8eed6c56ca728e59bef0ffdf7c6ce35dd22e045d91e8320c55318a","e9bd3257d79c784bae220af15746e0d0fbe3c0676f9a35101db2188808d63c97"]],
  ["dist/learning/phase5/b15-view.js",["faa0b7a58440e91423adef782bc40170812f80726521b935a3289a75251a306e","2b7a372a279e2949d53c9288045f66f72f6c442384d0d2399f526e3724a7f159"]],
  [
    "dist/learning/phase5/b14-view.js",
    ["964a738353548589afa95ce39eeac6b03a2e07e925b25362f567b481b273b007", "dabeac1372c3e0f5170f01cefb19025941a3b6bd268c032f77be1532ae05922a"]
  ],
  [
    "dist/learning/phase5/b16-view.js",
    [
      "2f319e0c77dcbd612cbbb71e21b728fad5e9dc7c257cbd94a6808c7ec4f459e7",
      "a82f5df0ba669a736ebab4e754c311ed3679dea00cb1b53d35d6ed5c6ae9d480"
    ]
  ],
  [
    "dist/learning/phase5/b17-view.js",
    [
      "7ae3320116fc5d75cc4d576794c207d1d1ea54b490f46f406403d21b1e0c5d27",
      "701439acd353ac2cfb224cd3311af5c416a6a36e795f3c855545b28a468ed920"
    ]
  ],
  // #378: B18 original-amount strips and submitted count comparison; original evidence sources remain pinned.
  [
    "dist/learning/phase5/b18-view.js",
    ["65b37faa851efc0d2f1b50a4f928b73a3be9aadda5fa29659c5e13475987fff9","bf2485a98bbb0b89dc61b05e097d0614bbfd7198c5a0a16591ad03af967e5c08"]
  ],
  // PR #411: actual operation guide and finite prediction overlay; historical task/control fixtures stay unchanged.
  [
    "dist/learning/phase5/b24-view.js",
    [
      "7781da0fe9047f0a6324b6d7035c3edcec43d82a3b8829a1af628a4e6c5919ef",
      "2e13b2778e0e55907f0eb0c78c596b2c6f0aacce7f27bf82a00d6759b57c5344"
    ]
  ],
  // PR #412: task-supplied measurement drawing, saved-reading note and submitted conversion bars; historical sources remain pinned.
  [
    "dist/learning/phase5/b28-view.js",
    [
      "6fc48e49db9ce7c67e88c52db9740b602f42d95cd6a5756d3f2b8b3e8adb77d7",
      "a0b3ae6be06508ebec1a8accc6b28291552a3ae166e84a065c3a9cf5afa4cab0"
    ]
  ],
  [
    "dist/learning/phase5/b37-view.js",
    [
      "74a05e555a7bb36c15513a66399383ceb8af723e90817e142d8e7c07ad19b598",
      "efabdbe2b7273a9e2f50bcee6a1245dbeeb3f12cecb073770676cb8cbf8039bf"
    ]
  ],
  ["dist/learning/phase5/b33-view.js",["9d6d88df23878b4c46059c37b01a9fc34c2d501f66c6dac9e985cdb265a50e26","b06eacfc08f1256da5da35c426ef7fa31291140576cc000c450c0b5869ab27b5"]],
  ["dist/learning/phase5/b29-view.js",["9333c05ee6efae18aa7a6e0dc3e2069555f18cb0db68d609d5e1a010ddf95836","cb9206ed78b7be8e45dd6a2ed0725e886d1c57285637f54a2add678c562cc9d8"]],
  ["dist/learning/phase5/b11-view.js",["76a245f5c9b12100e26eb4e21579f556e3592c2f4570063cb04712e03677add5","367aa3a44cba2e02b8c0e56e359bb68d99a81bcde57074c6d5aec3effc292cdc"]],
  ["dist/learning/phase5/b07-view.js",["09d4f209a4459b425f6c24edc79179b4d6ce4a6ea50d86b7bbd5c16a9e3f6d82","4dbdb7fc00ccac5b8d1e040469a4fe03070fdb851c8f5716bc9b66f422b97e47"]],
  ["dist/learning/phase4/b03-view.js",["ca980b03cc9f7610b6709dae3506ae371cd9715cf347d1059d6e5406ca32b8f3","c74b6a78c796aca46e73d0dc8c23af41b11627437ffc9feb921f9e8001f38fa4"]],
  ["dist/learning/phase5/b13-view.js",["1cece24dc00f47b3d54bb1e0405d5f05270e625cd23841872cf38c96c024b6a8","4b6dbc43403d756ff34d8c1a3b90e7acdffe83d8614ca224dc8f4f8350e99164"]],
  ["dist/learning/phase4/b02-view.js",["97b90a33f243c3d6c84908499f88edb3a2c129d484565cfd1ea032f9871d3c27","b8c9043aeac02a7eac43063eb458b3eccda493f36c7354ceba5e5900197d47b4"]],
  ["dist/learning/phase5/b35-view.js",["d596fdbb8abbc3297cb72869c0c2223c98a83325a6cd84f2b83cb040c1b703be","7551ff7f3bebd7bba8008c9e5bb8843638a1e088b77c63800370daf2f262c037"]],
  ["dist/learning/phase5/b36-view.js",["ab8e8d5ad3c6e48a535687248fd9ecac7c1794e34eeaeb04a057cb08508115ed","a031e481fc78e904e6afa355498f455ac3d712c842f272257aa65135159731da"]],
  // #478: checked-only correction hints; original model/task/record/grade contracts unchanged.
  // #481: B04 explore-only chart operation cue; reviewed #478 runtime SHA256 c0a75d293ecc5012be34c72391e0fdbede020393d53d7bb92559d82c11d3d2c3; historical fixture pin unchanged.
  ["dist/learning/workspace-flow.js",["3cc0df920ad27d7dc803ac0c85a361b88a925288eaa483acea1eaddf5614ea05","d70c842f6a7860e03b80f6560adb7be2319e464e4aa562cc1dfa070770df62db"]],
  // Grade 5–6 P2 and the independent backup only advance the release identifier in learn.js. P1 adds optional entry, continuation and review links. The test reverses the exact edits.
  // Previously accepted exact source pins remain frozen in reviewed fixtures.
  ["dist/learning/learn.js",["e5f29c4cd8ca876e8b99dae7cac0aae1a4e76a6d6f7cec5c10f3aa1018c2c244","6dd597254db09b1de34278a2d3cef4a1986ebf3e5676c7f209b49b5afcee0897"]]
]);
export function currentReviewedViewHash(path,historical){
 const change=changes.get(path);
 // Retain only explicitly reviewed preceding releases.
 if(path==='dist/learning/learn.js'&&["0fdf3b1323c7605b076da321c90f7b15d7d9fe530485033508a45f659d0a25e5","c0a1324c230b2dae6eaeed5991402684b49a7593124c1867d0b81100946d5e35","9fdd80a0f73fbb4bb7c823a907d6dc054d7b46503dddd839e0bacf3d985abe7e","65fe7daa69feee650841d08b12b8d90e80b2e0fd4c1bcd29011d9e748f3e89a9","66340f81ceac4c870148d1880ba9235dd1742bf50be293c7a13d091378219fc8","4bb28572abd3d191d940ca8f4d20fba0693ebb4ea0e1206955c6bbab0d06bebd","0bdd7ebd8fb1802c1efbedf4ab03c314eebe1bb1232d04fa2b843442e32229fb","9dd2cfd86bef5f91771c7f777e812b0ce05bbd7012e1652666ee2a440a19a375","06a25a4797a0b8e516bcee2a309767c7f13cb81f410a4d83e7e69e2390c2f9f3","2a339a6afd4c8319f5974a09368a4fbcc752a56d4eb690cc04ce7fd3e1c974d1","8f3b036db74767d9926b6adf174e548a2564777ef90b1d2ca9bcee608216ba89","ccdd883711f6a280e8edf029885d01c02fafc8b5cd64971b0d494869433132a0","8029013111f28a4b3f84cb4fef684e5562f3df0cec70e6c519b45100ff3bbaee","4bab19eb724c18e99b1661be7f6abaefb2dda2a123c7543f244bdb0c5527a9cd","4dff7ea6a75bd4251194bac37eb1f8bf9911dfd3c8d0b68bb78c6e1c30f8bc5c","df3223acd4f7088e1ff3154582e153b22aef85a770578a40d3ba4007704abe8f","2ec9f9041fd7e28aa3edbf697dd158a0dbf86f2297dbbfa6b2c3358030d4652b","5368824e6076dbe1ff97d8e70b6f98a4130253a0ddc9708093a1b281d9be0f15"].includes(historical))return change[1];
 return change&&historical===change[0]?change[1]:historical;
}
