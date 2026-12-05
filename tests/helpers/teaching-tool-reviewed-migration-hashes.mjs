// #508 / #511: exact candidate source review for retired orientation metadata.
// Unlike presentation-only review, this is a storage compatibility change.
// Historical P9 evidence/fixture hashes stay byte-for-byte intact.
// Base main d6838c311af3a8c53c46725307ac6962d8b9f615;
// migration commit d842a38897cd1c22d3b7f15cb873595654611f6a.
// Scope: remove only daily.guide and question.world.guideStep on
// validation/merge/export; preserve other fields, task sources and grading.
// CI 47510750190 confirmed all four migration contracts; browser run
// 47512437815 confirmed actual old fixture import and question resume.
// Final acceptance and merge still require the high-risk migration gate.
import {currentReviewedViewHash} from './teaching-tool-reviewed-view-hashes.mjs';
const changes=new Map([
  ['dist/learning/daily.js',[
    '27df81463b7bcaa20e62008bad04e2b50a8438c24a48e565b96db7de5d6ba8d5',
    '117fd8e057b7a18ee6540fbafde633d358ab99b545513e88e6adafcec8048239'
  ]],
  ['dist/exploration-core.js',[
    '1100d47beba5120ec68f484fc154365ecdaa11d439c13ee85b6efad8c2f41002',
    'a508a72601673d2cba3dc130ee7c11f7d48a7e2949cdb3069baf93625045614e'
  ]]
]);
export function currentReviewedMigrationHash(path,historical){
 const change=changes.get(path);
 return change&&historical===change[0]?change[1]:historical;
}
export function currentReviewedRuntimeHash(path,historical){
 return currentReviewedMigrationHash(path,currentReviewedViewHash(path,historical));
}
