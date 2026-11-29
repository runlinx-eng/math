import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {currentReviewedViewHash} from './helpers/teaching-tool-reviewed-view-hashes.mjs';

test('#378 current reviewed view pins are exact and limited to known historical fingerprints',()=>{
 const rows=[
  ["dist/learning/phase5/b30-view.js","09c3350a8563c5b4e88b47c480bb38f33a5556f1a6608e41bee1ae9893511269","d00ace32456f5ffa05cd84a9c042aebfc585825eb3a255cb940bd28338772295"],
  ["dist/learning/phase5/b23-view.js","aeb8697a51bbd6354e5512d61ff34af9ad5eed3ed8a00176522b0bd199306f5f","8b26ae5c0f8dde4cf7f88d2b20246d5d27e29cd749f6412ae774844237bca928"],
  [
    "dist/learning/phase5/b24-view.js",
    "7781da0fe9047f0a6324b6d7035c3edcec43d82a3b8829a1af628a4e6c5919ef",
    "16984ee5f41a22497fe58772ad1bd3751ff94411191e8616176f0c6a0af997ec"
  ],
  ["dist/learning/phase5/b18-view.js","65b37faa851efc0d2f1b50a4f928b73a3be9aadda5fa29659c5e13475987fff9","5ff458bcd45b354334f8776bc683ca928eba03e23d8940489b4832d154ee3f9b"],
  ["dist/learning/phase5/b14-view.js", "964a738353548589afa95ce39eeac6b03a2e07e925b25362f567b481b273b007", "d185ecb0261618ea54249d61a87a985cb2c33f87d7983bca06842c2804b2c3d6"],
  [
    "dist/learning/phase5/b16-view.js",
    "2f319e0c77dcbd612cbbb71e21b728fad5e9dc7c257cbd94a6808c7ec4f459e7",
    "c6a10177d6b86567a38a2fef5c179aa64c31e197cf0eeae2afbb7feade22252b"
  ],
  [
    "dist/learning/phase5/b17-view.js",
    "7ae3320116fc5d75cc4d576794c207d1d1ea54b490f46f406403d21b1e0c5d27",
    "cd331d225358aa617bddd1490532a56f5fe3a52631d8e129e94d0dcc6f6021e4"
  ],
  [
    "dist/learning/phase5/b37-view.js",
    "74a05e555a7bb36c15513a66399383ceb8af723e90817e142d8e7c07ad19b598",
    "2e02545ab8bb3b49e33db893c80cac868b9c38735007a9c1be248e6bed0e7e08"
  ]
];
 for(const [file,old,next] of rows){
  assert.equal(currentReviewedViewHash(file,old),next);
  assert.equal(createHash('sha256').update(readFileSync(new URL('../'+file,import.meta.url))).digest('hex'),next,file);
  assert.equal(currentReviewedViewHash(file,'not-the-reviewed-hash'),'not-the-reviewed-hash');
  assert.equal(currentReviewedViewHash(file.replace('-view.js','-model.js'),old),old);
 }
 assert.equal(currentReviewedViewHash('dist/learning/tasks.js','unchanged'),'unchanged');
});
