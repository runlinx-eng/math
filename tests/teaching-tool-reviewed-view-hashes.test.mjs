import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {currentReviewedViewHash} from './helpers/teaching-tool-reviewed-view-hashes.mjs';

test('#378 current reviewed view pins are exact and limited to known historical fingerprints',()=>{
 const rows=[
  ["dist/learning/phase5/b14-view.js", "964a738353548589afa95ce39eeac6b03a2e07e925b25362f567b481b273b007", "d185ecb0261618ea54249d61a87a985cb2c33f87d7983bca06842c2804b2c3d6"],
  [
    "dist/learning/phase5/b16-view.js",
    "2f319e0c77dcbd612cbbb71e21b728fad5e9dc7c257cbd94a6808c7ec4f459e7",
    "c917236562e6d66100fef96bb6bc5d1aa7ea43daa157e95b3b333a42fa0861a7"
  ],
  [
    "dist/learning/phase5/b17-view.js",
    "7ae3320116fc5d75cc4d576794c207d1d1ea54b490f46f406403d21b1e0c5d27",
    "1d3ff7fe37b5c9f390e9a9cc7508e72a3cb1fa3bac63652b5267623033723e65"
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
