import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {currentReviewedViewHash} from './helpers/teaching-tool-reviewed-view-hashes.mjs';

test('#378 current reviewed view pins are exact and limited to known historical fingerprints',()=>{
 const rows=[
  ["dist/learning/learn.js","0fdf3b1323c7605b076da321c90f7b15d7d9fe530485033508a45f659d0a25e5","6dd597254db09b1de34278a2d3cef4a1986ebf3e5676c7f209b49b5afcee0897"],
  ["dist/learning/learn.js","c0a1324c230b2dae6eaeed5991402684b49a7593124c1867d0b81100946d5e35","6dd597254db09b1de34278a2d3cef4a1986ebf3e5676c7f209b49b5afcee0897"],
  ["dist/learning/state.js","e20c834d9741761b57c60cc0ca385d604b9b9e16e7e6a383e36ef0696a21e8db","8254622c3ad69a43e21db3e1b9a98dfdd1f713bfd5fe635676ff2c322543195a"],
  ["dist/learning/p3-view.js","100a430403ff5e5cce93546ebbce803df84fc4c602c2b6bcf6a342d53fe68a78","3ead963cf1d206d90c9463ea379a0d1f0b47c618aad7b9c52c4d771221d6215d"],
  ["dist/learning/phase5/b24-model.js","2d7ac1bba93bc201990e4c94452592cdb78d0c4e490f4f6e647744c0d9e93b04","10585ceeb553941bbcc3d321127b31e739cca06c36ba50be55b92312f6269514"],
  ["dist/learning/phase5/b37-model.js","b29141ed6ce37ed6e0324d4d65f7cd0fcdcbf25f17a9e461b9206867922d8faf","6a064eef7e9e51e5cbdc4a3792ef1e5aa8d164fba6bab19b439b62756208c188"],
  ["dist/learning/learn.js","9dd2cfd86bef5f91771c7f777e812b0ce05bbd7012e1652666ee2a440a19a375","6dd597254db09b1de34278a2d3cef4a1986ebf3e5676c7f209b49b5afcee0897"],
  ["dist/learning/phase5/b17.js","7598232e6f0d99ffbfedbd1e2bd923c45dec5afc935bfc7fca415ed5370bb9b2","814176c2bc5f50bd5c54c0d38f23390535dfe78874a1efbafa8727a09b4bbd9d"],
  ["dist/learning/phase5/b17-model.js","52e8665b482c26ad444c95096130ef87c89b0793038db101fcc2cce23320ae78","c213a0eeba845b580fcdb9946f7f98d82060aa2d46183bcc2f9e5027d030ff20"],
  ["dist/v2.html","a73ea845ddc383ff5c094fe0d48d016059f2fc0dfd31bd86077ce368fb17f29a","2d8f9b8673ac07158c2727fe4d8ed6fdda68a6e1d77bbd3c3286e84ab627675f"],
  ["dist/learning/phase5/b30-view.js","09c3350a8563c5b4e88b47c480bb38f33a5556f1a6608e41bee1ae9893511269","c690f839cf1f7a6b2ffed69baed56d5bf56cec74dc125f9032783d877b6550c1"],
  ["dist/learning/phase5/b23-view.js","aeb8697a51bbd6354e5512d61ff34af9ad5eed3ed8a00176522b0bd199306f5f","8b26ae5c0f8dde4cf7f88d2b20246d5d27e29cd749f6412ae774844237bca928"],
  ["dist/learning/phase5/b08-view.js","b3afbe830e8eed6c56ca728e59bef0ffdf7c6ce35dd22e045d91e8320c55318a","e9bd3257d79c784bae220af15746e0d0fbe3c0676f9a35101db2188808d63c97"],
  ["dist/learning/phase5/b15-view.js","faa0b7a58440e91423adef782bc40170812f80726521b935a3289a75251a306e","2b7a372a279e2949d53c9288045f66f72f6c442384d0d2399f526e3724a7f159"],
  [
    "dist/learning/phase5/b24-view.js",
    "7781da0fe9047f0a6324b6d7035c3edcec43d82a3b8829a1af628a4e6c5919ef",
    "2e13b2778e0e55907f0eb0c78c596b2c6f0aacce7f27bf82a00d6759b57c5344"
  ],
  ["dist/learning/phase5/b18-view.js","65b37faa851efc0d2f1b50a4f928b73a3be9aadda5fa29659c5e13475987fff9","bf2485a98bbb0b89dc61b05e097d0614bbfd7198c5a0a16591ad03af967e5c08"],
  ["dist/learning/phase5/b14-view.js", "964a738353548589afa95ce39eeac6b03a2e07e925b25362f567b481b273b007", "dabeac1372c3e0f5170f01cefb19025941a3b6bd268c032f77be1532ae05922a"],
  [
    "dist/learning/phase5/b16-view.js",
    "2f319e0c77dcbd612cbbb71e21b728fad5e9dc7c257cbd94a6808c7ec4f459e7",
    "a82f5df0ba669a736ebab4e754c311ed3679dea00cb1b53d35d6ed5c6ae9d480"
  ],
  [
    "dist/learning/phase5/b17-view.js",
    "7ae3320116fc5d75cc4d576794c207d1d1ea54b490f46f406403d21b1e0c5d27",
    "701439acd353ac2cfb224cd3311af5c416a6a36e795f3c855545b28a468ed920"
  ],
  [
    "dist/learning/phase5/b37-view.js",
    "74a05e555a7bb36c15513a66399383ceb8af723e90817e142d8e7c07ad19b598",
    "efabdbe2b7273a9e2f50bcee6a1245dbeeb3f12cecb073770676cb8cbf8039bf"
  ],
  ["dist/learning/phase5/b33-view.js","9d6d88df23878b4c46059c37b01a9fc34c2d501f66c6dac9e985cdb265a50e26","b06eacfc08f1256da5da35c426ef7fa31291140576cc000c450c0b5869ab27b5"],
  ["dist/learning/phase5/b29-view.js","9333c05ee6efae18aa7a6e0dc3e2069555f18cb0db68d609d5e1a010ddf95836","cb9206ed78b7be8e45dd6a2ed0725e886d1c57285637f54a2add678c562cc9d8"],
  ["dist/learning/phase5/b11-view.js","76a245f5c9b12100e26eb4e21579f556e3592c2f4570063cb04712e03677add5","367aa3a44cba2e02b8c0e56e359bb68d99a81bcde57074c6d5aec3effc292cdc"],
  ["dist/learning/phase5/b07-view.js","09d4f209a4459b425f6c24edc79179b4d6ce4a6ea50d86b7bbd5c16a9e3f6d82","4dbdb7fc00ccac5b8d1e040469a4fe03070fdb851c8f5716bc9b66f422b97e47"],
  ["dist/learning/phase4/b03-view.js","ca980b03cc9f7610b6709dae3506ae371cd9715cf347d1059d6e5406ca32b8f3","c74b6a78c796aca46e73d0dc8c23af41b11627437ffc9feb921f9e8001f38fa4"],
  ["dist/learning/phase5/b13-view.js","1cece24dc00f47b3d54bb1e0405d5f05270e625cd23841872cf38c96c024b6a8","4b6dbc43403d756ff34d8c1a3b90e7acdffe83d8614ca224dc8f4f8350e99164"],
  ["dist/learning/phase5/b28-view.js","6fc48e49db9ce7c67e88c52db9740b602f42d95cd6a5756d3f2b8b3e8adb77d7","a0b3ae6be06508ebec1a8accc6b28291552a3ae166e84a065c3a9cf5afa4cab0"],
  ["dist/learning/phase4/b02-view.js","97b90a33f243c3d6c84908499f88edb3a2c129d484565cfd1ea032f9871d3c27","b8c9043aeac02a7eac43063eb458b3eccda493f36c7354ceba5e5900197d47b4"],
  ["dist/learning/phase5/b35-view.js","d596fdbb8abbc3297cb72869c0c2223c98a83325a6cd84f2b83cb040c1b703be","7551ff7f3bebd7bba8008c9e5bb8843638a1e088b77c63800370daf2f262c037"],
  ["dist/learning/phase5/b36-view.js","ab8e8d5ad3c6e48a535687248fd9ecac7c1794e34eeaeb04a057cb08508115ed","a031e481fc78e904e6afa355498f455ac3d712c842f272257aa65135159731da"],
  ["dist/learning/workspace-flow.js","3cc0df920ad27d7dc803ac0c85a361b88a925288eaa483acea1eaddf5614ea05","d70c842f6a7860e03b80f6560adb7be2319e464e4aa562cc1dfa070770df62db"],
  ["dist/learning/learn.js","e5f29c4cd8ca876e8b99dae7cac0aae1a4e76a6d6f7cec5c10f3aa1018c2c244","6dd597254db09b1de34278a2d3cef4a1986ebf3e5676c7f209b49b5afcee0897"],
  ["dist/learning/learn.js","ccdd883711f6a280e8edf029885d01c02fafc8b5cd64971b0d494869433132a0","6dd597254db09b1de34278a2d3cef4a1986ebf3e5676c7f209b49b5afcee0897"],
  ["dist/learning/learn.js","8029013111f28a4b3f84cb4fef684e5562f3df0cec70e6c519b45100ff3bbaee","6dd597254db09b1de34278a2d3cef4a1986ebf3e5676c7f209b49b5afcee0897"]
];
 for(const [file,old,next] of rows){
  assert.equal(currentReviewedViewHash(file,old),next);
  assert.equal(createHash('sha256').update(readFileSync(new URL('../'+file,import.meta.url))).digest('hex'),next,file);
  assert.equal(currentReviewedViewHash(file,'not-the-reviewed-hash'),'not-the-reviewed-hash');
  if(file.endsWith('-view.js'))assert.equal(currentReviewedViewHash(file.replace('-view.js','-model.js'),old),old);
  else assert.equal(currentReviewedViewHash('dist/learning/tasks.js',old),old);
 }
 assert.equal(currentReviewedViewHash('dist/learning/workspace-flow.js','c0a75d293ecc5012be34c72391e0fdbede020393d53d7bb92559d82c11d3d2c3'),'c0a75d293ecc5012be34c72391e0fdbede020393d53d7bb92559d82c11d3d2c3');
 assert.equal(currentReviewedViewHash('dist/learning/learn.js','977d1a13ea4819b5a94b8b15b058f9725101ac637d6332254b114d0ddaa20ff6'),'977d1a13ea4819b5a94b8b15b058f9725101ac637d6332254b114d0ddaa20ff6','the superseded runtime pin is not a new historical fixture alias');
 assert.equal(currentReviewedViewHash('dist/learning/tasks.js','unchanged'),'unchanged');
});

// #499: review the exact single permitted edit, not a blanket hash exemption.
test('retiring the experiment footer preserves the exact original v2 shell outside that one link',()=>{
 const page=readFileSync(new URL('../dist/v2.html',import.meta.url),'utf8');
 const marker='<a href="#about">地图与学习的依据</a>';
 assert.equal(page.split(marker).length,2);
 assert.ok(!page.includes('href="#lab"'));
 const original=page.replace(marker,marker+' · <a href="#lab">原版实验室</a>');
 assert.equal(createHash('sha256').update(original).digest('hex'),'a73ea845ddc383ff5c094fe0d48d016059f2fc0dfd31bd86077ce368fb17f29a','reconstructing just the retired link yields the historical reviewed source');
 assert.equal(createHash('sha256').update(page).digest('hex'),'2d8f9b8673ac07158c2727fe4d8ed6fdda68a6e1d77bbd3c3286e84ab627675f');
});

test('Grade 5–6 textbook search changes only the release identifier in the learning entry',()=>{
 const entry=readFileSync(new URL('../dist/learning/learn.js',import.meta.url),'utf8');
 const previous=entry.replace("registerClientRelease('math-explorer-grade56-search-20261221');","registerClientRelease('math-explorer-statistics-choices-20261220');");
 assert.equal(createHash('sha256').update(previous).digest('hex'),'0fdf3b1323c7605b076da321c90f7b15d7d9fe530485033508a45f659d0a25e5');
});

function beforeChoices(source){
 const changes=[
  ["import {syncChartTerms} from './phase4/b04-view.js';\n",''],
  [" if(activeTask?.type==='x-chartlab'&&model().chartLayout)syncChartTerms($('#work'),model());\n",''],
  ["syncStatBriefHint($('#work'),status,activeTask,model());","syncStatBriefHint($('#work'),status);"]
 ];
 for(const [edit,original] of changes){
  assert.equal(source.split(edit).length,2);
  source=source.replace(edit,original);
 }
 return source;
}
function beforeStatistics(source){
 source=beforeChoices(source);
 const edits=[
  "import {syncStatBriefHint} from './phase5/b21-view.js';\n",
  " if(activeTask?.type==='x-statbrief')syncStatBriefHint($('#work'),status);\n"
 ];
 for(const edit of edits){
  assert.equal(source.split(edit).length,2);
  source=source.replace(edit,'');
 }
 return source;
}
test('statistics adds only the checked field hint and scoped chart version to the shared entry and state',()=>{
 const digest=text=>createHash('sha256').update(text).digest('hex');
 const entry=readFileSync(new URL('../dist/learning/learn.js',import.meta.url),'utf8');
 const previous=beforeStatistics(entry).replace('math-explorer-grade56-search-20261221','math-explorer-fraction-stories-20261220');
 assert.equal(digest(previous),'9fdd80a0f73fbb4bb7c823a907d6dc054d7b46503dddd839e0bacf3d985abe7e');
 assert.equal(currentReviewedViewHash('dist/learning/learn.js',digest(previous)),digest(entry));
 const state=readFileSync(new URL('../dist/learning/state.js',import.meta.url),'utf8')
  .replace("import {snapshotBrief} from './phase5/b21-model.js';\n",'')
  .replace(" if(t.type==='x-statbrief')snapshotBrief(t,m);\n",'')
  .replace("import {allowsVoteScale} from './phase4/b04-model.js';\n",'')
  .replace(" // Upgrade only the current chart on Check. Historical attempts keep their original scale rule.\n if(allowsVoteScale(t))m.chartScaleRule=1;\n",'');
 assert.equal(digest(state),'5eaa02d8dcc1f144b86945f4df7bb32cf4e39f73887f5947da87c6a1b2e66ef3');
});

// Reconstruct the exact #533 entry before checking earlier releases.
function beforeStoryReview(source){
 source=beforeStatistics(source);
 const edits=[
  ["import {registerClientRelease} from '../sw-client.js';\nimport {isStoryTask,storyReview,storyHistory,storyReminder} from './fraction-story-review.js';","import {registerClientRelease} from '../sw-client.js';"],
  [" const storyPassed=stage==='passed'&&isStoryTask(activeTask);\n const currentHelp=storyPassed?'请把故事讲给身边的人听。':presentation.lockCue"," const currentHelp=presentation.lockCue"],
  ["nextGuidance.textContent=storyPassed?'想一想，故事里的每个数表示什么？':move?","nextGuidance.textContent=move?"],
  ["${storyReminder(sessionTasks(id),a)}<label class=\"field\" for=\"note\">","<label class=\"field\" for=\"note\">"],
  ["const review=checked.result&&storyReview(t,m,checked.result);\n const message=review&&(!feedback||feedback===checked.result.feedback)?review.label+review.guide:checked.status==='correct'&&t.type==='match'?","const message=checked.status==='correct'&&t.type==='match'?"],
  ["${isStoryTask(sessionTasks(id)[i])?'':r.attempts.map((e,j)=>`第 ","${r.attempts.map((e,j)=>`第 "],
  [".join('；')}</p>${storyHistory(sessionTasks(id)[i],r)}`).join('')}${a.notes",".join('；')}</p>`).join('')}${a.notes"]
 ];
 for(const [current,previous] of edits){
  assert.equal(source.split(current).length,2);
  source=source.replace(current,()=>previous);
 }
 return source;
}

test('fraction story display preserves the rest of the #533 learning entry',()=>{
 const entry=readFileSync(new URL('../dist/learning/learn.js',import.meta.url),'utf8');
 const prior=beforeStoryReview(entry).replace('math-explorer-grade56-search-20261221','math-explorer-grade56-seven-20261220');
 assert.equal(createHash('sha256').update(prior).digest('hex'),'65fe7daa69feee650841d08b12b8d90e80b2e0fd4c1bcd29011d9e748f3e89a9');
 assert.equal(currentReviewedViewHash('dist/learning/learn.js','65fe7daa69feee650841d08b12b8d90e80b2e0fd4c1bcd29011d9e748f3e89a9'),'6dd597254db09b1de34278a2d3cef4a1986ebf3e5676c7f209b49b5afcee0897');
});

test('The separate practice backup changes only the P2 release identifier in the original lesson entry',()=>{
 const entry=readFileSync(new URL('../dist/learning/learn.js',import.meta.url),'utf8');
 const prior=beforeStoryReview(entry).replace('math-explorer-grade56-search-20261221','math-explorer-grade56-p2-20261219');
 const digest=text=>createHash('sha256').update(text).digest('hex');
 assert.equal(digest(prior),'66340f81ceac4c870148d1880ba9235dd1742bf50be293c7a13d091378219fc8');
 assert.equal(currentReviewedViewHash('dist/learning/learn.js',digest(prior)),digest(entry));
});

test('The current release preserves the exact P1 learning entry intact outside the release identifier',()=>{
 const entry=readFileSync(new URL('../dist/learning/learn.js',import.meta.url),'utf8');
 const prior=beforeStoryReview(entry).replace('math-explorer-grade56-search-20261221','math-explorer-grade56-p1-20261219');
 const digest=text=>createHash('sha256').update(text).digest('hex');
 assert.equal(digest(prior),'4bb28572abd3d191d940ca8f4d20fba0693ebb4ea0e1206955c6bbab0d06bebd');
 assert.equal(currentReviewedViewHash('dist/learning/learn.js',digest(prior)),digest(entry));
});

// Undo only the listed P1 entry changes before replaying the older release checks.
function beforeP1(source){
 source=beforeStoryReview(source);
 const edits=[
  ["import {nextPractice,practiceProgress,reviewLesson,startingIndex} from '../grade56-navigation.js';\nimport {registerClientRelease}", "import {registerClientRelease}"],
  [" const move=stage==='passed'&&practiceProgress(a);\n if(move)plan.primary={action:'practice-next',label:move.label};\n const buttonFor=(spec,primary=false)=>", " const buttonFor=(spec,primary=false)=>"],
  ["  const move=stage==='passed'&&practiceProgress(a);\n  nextGuidance.textContent=move?move.label:repair?", "  nextGuidance.textContent=repair?"],
  [" checkFeedback.querySelector('[data-review]')?.remove();\n if(status.status==='revise'&&!checkFeedback.hidden){\n  const review=reviewLesson(a,all.lessons);\n  if(review)checkFeedback.insertAdjacentHTML('beforeend',btn('p3-related',esc('可以复习 · '+review.title),`data-review data-node=\"${review.topicId}\"`));\n }\n const last=a.cases?.[a.index]?.attempts?.at(-1)?.value;", " const last=a.cases?.[a.index]?.attempts?.at(-1)?.value;"],
  ["all=read();a=sessionRecord(all,id)||freshLesson(id);\n    if(keepQuestion){\n      const start=startingIndex(id,new URLSearchParams(location.search).get('startAt'),sessionRecord(all,id),questionId);\n      if(start>0)a.index=start;\n    }", "all=read();a=sessionRecord(all,id)||freshLesson(id);"],
  [" $('#actions').dataset.actionStage=stage;\n if(move)$('#actions [data-do=\"practice-next\"]').addEventListener('click',advancePractice);", " $('#actions').dataset.actionStage=stage;"],
  ["// A deliberately late entry can leave an earlier task unfinished. Ordinary\n// Next keeps its original behavior in every course, including these three.\nfunction advancePractice(){\n if(blocked||a.view!=='task'||currentSubmission(a).status!=='correct'||!practiceProgress(a))return;\n feedback='';spread=0;view=null;\n if(update(r=>{\n   const move=practiceProgress(r);\n   if(!move)return;\n   if(move.finish)r.view='summary';\n   else{r.index=move.index;modelForLesson(r);}\n })){render();window.scrollTo(0,0);}\n}\n\n$('#lesson').addEventListener('click',e=>{const b=e.target.closest('[data-do]');", "$('#lesson').addEventListener('click',e=>{const b=e.target.closest('[data-do]');"],
  ["sessionRoute} from './bridges.js';", "sessionRoute,nextRelatedPractice} from './bridges.js';"],
  [" return nextPractice(id,atlas,bid=>", " return nextRelatedPractice(id,atlas,bid=>"]
 ];
 for(const [current,previous] of edits){
  assert.equal(source.split(current).length,2);
  source=source.replace(current,previous);
 }
 return source;
}

test('P1 entry changes recover the exact P0 runtime and keep its hash on the explicit allowlist',()=>{
 const current=readFileSync(new URL('../dist/learning/learn.js',import.meta.url),'utf8');
 const previous=beforeP1(current).replace('math-explorer-grade56-search-20261221','math-explorer-grade56-p0-20261219');
 const digest=text=>createHash('sha256').update(text).digest('hex');
 assert.equal(digest(previous),'0bdd7ebd8fb1802c1efbedf4ab03c314eebe1bb1232d04fa2b843442e32229fb');
 assert.equal(currentReviewedViewHash('dist/learning/learn.js',digest(previous)),digest(current));
});

// Verify each reviewed previous learning runtime is recovered by the
// sole release-identifier edit. No other lesson or storage change is approved.
test('V55 combined release changes only the reviewed learning entry identity',()=>{
 const entry=readFileSync(new URL('../dist/learning/learn.js',import.meta.url),'utf8');
 const pin="registerClientRelease('math-explorer-grade56-search-20261221');";
 assert.equal(entry.split(pin).length,2);
 const combined=beforeP1(entry).replace(pin,"registerClientRelease('math-explorer-star-cup-layout-fast-guide-retired-20261205');");
 assert.equal(createHash('sha256').update(combined).digest('hex'),'2ec9f9041fd7e28aa3edbf697dd158a0dbf86f2297dbbfa6b2c3358030d4652b');
 assert.equal(currentReviewedViewHash('dist/learning/learn.js','2ec9f9041fd7e28aa3edbf697dd158a0dbf86f2297dbbfa6b2c3358030d4652b'),'6dd597254db09b1de34278a2d3cef4a1986ebf3e5676c7f209b49b5afcee0897');
 const label=beforeP1(entry).replace(pin,"registerClientRelease('math-explorer-star-cup-label-opacity-20261205');");
 assert.equal(createHash('sha256').update(label).digest('hex'),'5368824e6076dbe1ff97d8e70b6f98a4130253a0ddc9708093a1b281d9be0f15');
 assert.equal(currentReviewedViewHash('dist/learning/learn.js','5368824e6076dbe1ff97d8e70b6f98a4130253a0ddc9708093a1b281d9be0f15'),'6dd597254db09b1de34278a2d3cef4a1986ebf3e5676c7f209b49b5afcee0897');
 const straight=beforeP1(entry).replace(pin,"registerClientRelease('math-explorer-star-cup-straight-edges-20261205');");
 assert.equal(createHash('sha256').update(straight).digest('hex'),'4bab19eb724c18e99b1661be7f6abaefb2dda2a123c7543f244bdb0c5527a9cd');
 assert.equal(currentReviewedViewHash('dist/learning/learn.js','4bab19eb724c18e99b1661be7f6abaefb2dda2a123c7543f244bdb0c5527a9cd'),'6dd597254db09b1de34278a2d3cef4a1986ebf3e5676c7f209b49b5afcee0897');
 const prior=beforeP1(entry).replace(pin,"registerClientRelease('math-explorer-star-cup-relative-navigation-20261205');");
 assert.equal(createHash('sha256').update(prior).digest('hex'),'8029013111f28a4b3f84cb4fef684e5562f3df0cec70e6c519b45100ff3bbaee');
 const restored=beforeP1(entry).replace(pin,"registerClientRelease('math-explorer-star-cup-guide-lock-20261204');");
 assert.equal(createHash('sha256').update(restored).digest('hex'),'ccdd883711f6a280e8edf029885d01c02fafc8b5cd64971b0d494869433132a0');
 const retired=beforeP1(entry).replace(pin,"registerClientRelease('math-explorer-star-cup-guide-retired-20261205');");
 assert.equal(createHash('sha256').update(retired).digest('hex'),'4dff7ea6a75bd4251194bac37eb1f8bf9911dfd3c8d0b68bb78c6e1c30f8bc5c');
 assert.equal(currentReviewedViewHash('dist/learning/learn.js','4dff7ea6a75bd4251194bac37eb1f8bf9911dfd3c8d0b68bb78c6e1c30f8bc5c'),'6dd597254db09b1de34278a2d3cef4a1986ebf3e5676c7f209b49b5afcee0897');
 const fast=beforeP1(entry).replace(pin,"registerClientRelease('math-explorer-star-cup-layout-fast-20261205');");
 assert.equal(createHash('sha256').update(fast).digest('hex'),'df3223acd4f7088e1ff3154582e153b22aef85a770578a40d3ba4007704abe8f');
 assert.equal(currentReviewedViewHash('dist/learning/learn.js','df3223acd4f7088e1ff3154582e153b22aef85a770578a40d3ba4007704abe8f'),'6dd597254db09b1de34278a2d3cef4a1986ebf3e5676c7f209b49b5afcee0897');
 assert.equal(createHash('sha256').update(entry).digest('hex'),'6dd597254db09b1de34278a2d3cef4a1986ebf3e5676c7f209b49b5afcee0897');
});

// The astrolabe release changes only the shared learning entry release identifier.
test('astrolabe release preserves the previous reviewed learning runtime',()=>{
 const entry=readFileSync(new URL('../dist/learning/learn.js',import.meta.url),'utf8');
 const prior=beforeP1(entry).replace('math-explorer-grade56-search-20261221','math-explorer-star-cup-layout-fast-guide-retired-label-opacity-20261205');
 assert.equal(createHash('sha256').update(prior).digest('hex'),'8f3b036db74767d9926b6adf174e548a2564777ef90b1d2ca9bcee608216ba89');
 assert.equal(currentReviewedViewHash('dist/learning/learn.js','8f3b036db74767d9926b6adf174e548a2564777ef90b1d2ca9bcee608216ba89'),'6dd597254db09b1de34278a2d3cef4a1986ebf3e5676c7f209b49b5afcee0897');
});

test('#524 reversing only the reviewed prompt and feedback edits recovers the exact historical mathematical sources',()=>{
 const digest=value=>createHash('sha256').update(value).digest('hex');
 const source=readFileSync(new URL('../dist/learning/phase5/b17.js',import.meta.url),'utf8');
 const pairs=[
  ['把每份继续分成2小份，留下新名字，选一选什么保持不变；再点「试试上下各加1」，判断量有没有变。','把每份继续分成2小份，留下新名字；再试上下各加1，量还一样吗？'],
  ['从2/3出发，留下4/6和6/9两个名字，选一选什么保持不变；再点「试试上下各加1」，判断量有没有变。','留下4/6和6/9两个名字；量没变，变的是哪一种份？']
 ];
 let original=source;
 for(const [current,previous] of pairs){assert.equal(original.split(current).length,2);original=original.replace(current,previous);}
 assert.equal(digest(original),'7598232e6f0d99ffbfedbd1e2bd923c45dec5afc935bfc7fca415ed5370bb9b2');
 const model=readFileSync(new URL('../dist/learning/phase5/b17-model.js',import.meta.url),'utf8');
 const start=';{\n  const missing=(t.targets||[]).filter(r=>!b.saved.some(x=>same(x,r)));';
 const end='\n }break;';
 assert.equal(model.split(start).length,2);
 const offset=model.indexOf(start);
 const stop=model.indexOf(end,offset);
 assert.ok(stop>offset);
 const restored=model.slice(0,offset)+";feedback='分得更细或合成更大的份，整体和选中的量都不能变；最简还要确认两边没有大于1的公因数。';break;"+model.slice(stop+end.length);
 assert.equal(digest(restored),'52e8665b482c26ad444c95096130ef87c89b0793038db101fcc2cce23320ae78','grader, replay and all other bytes must be identical');
});

test('#521 learning entry changes only the exact release identity',()=>{
 const current=readFileSync(new URL('../dist/learning/learn.js',import.meta.url),'utf8');
 const restored=beforeP1(current).replace('math-explorer-grade56-search-20261221','math-explorer-star-cup-astrolabe-view-recovery-20261205');
 assert.notEqual(restored,current);
 assert.equal(createHash('sha256').update(restored).digest('hex'),'2a339a6afd4c8319f5974a09368a4fbcc752a56d4eb690cc04ce7fd3e1c974d1');
 assert.equal(createHash('sha256').update(current).digest('hex'),'6dd597254db09b1de34278a2d3cef4a1986ebf3e5676c7f209b49b5afcee0897');
 assert.equal(currentReviewedViewHash('dist/learning/learn.js','2a339a6afd4c8319f5974a09368a4fbcc752a56d4eb690cc04ce7fd3e1c974d1'),'6dd597254db09b1de34278a2d3cef4a1986ebf3e5676c7f209b49b5afcee0897');
});

test('#521 handoff preserves the exact previous learning entry outside the release pin',()=>{
 const current=readFileSync(new URL('../dist/learning/learn.js',import.meta.url),'utf8');
 const restored=beforeP1(current).replace('math-explorer-grade56-search-20261221','math-explorer-local-feedback-20261213');
 assert.notEqual(restored,current);
 assert.equal(createHash('sha256').update(restored).digest('hex'),'06a25a4797a0b8e516bcee2a309767c7f13cb81f410a4d83e7e69e2390c2f9f3');
 assert.equal(createHash('sha256').update(current).digest('hex'),'6dd597254db09b1de34278a2d3cef4a1986ebf3e5676c7f209b49b5afcee0897');
 assert.equal(currentReviewedViewHash('dist/learning/learn.js','06a25a4797a0b8e516bcee2a309767c7f13cb81f410a4d83e7e69e2390c2f9f3'),'6dd597254db09b1de34278a2d3cef4a1986ebf3e5676c7f209b49b5afcee0897');
});

test('grade 5–6 guidance leaves previous grading, replay, controls and learning bootstrap intact',()=>{
 const read=file=>readFileSync(new URL('../dist/learning/'+file,import.meta.url),'utf8');
 const digest=s=>createHash('sha256').update(s).digest('hex');
 const entry=beforeP1(read('learn.js')).replace('math-explorer-grade56-search-20261221','math-explorer-feedback-handoff-20261213');
 assert.equal(digest(entry),'9dd2cfd86bef5f91771c7f777e812b0ce05bbd7012e1652666ee2a440a19a375');
 const mirror=read('phase5/b24-model.js').replace(
  '镜线上的点不用再放。镜线外的点沿垂直于镜线的方向翻到另一侧，离镜线同样远。再折回去检查。',
  '每个点从镜线垂直走到另一侧同样远，再折过去检查。');
 assert.equal(digest(mirror),'2d7ac1bba93bc201990e4c94452592cdb78d0c4e490f4f6e647744c0d9e93b04');
 const pair=read('phase5/b37-model.js')
  .replace("else if(t.prompt==='把0.5:1.5写成最简整数比。'&&b.index===0&&Number.isSafeInteger(val(answer))&&val(answer)>2&&val(answer)%2===0)\n   fail('两项都变成了整数。还能找到更小的正整数，让两项也都变成整数吗？');\n  ",'')
  .replace("hint=t.prompt==='24颗分成10颗和14颗。把它们写成最简单的5:7。'?'想一想，10和14最多能同时除以几？把这个数当作每一小份的颗数。':",'hint=')
  .replace(" if(requiresWrittenFraction(t)&&!t.legacyNumericReplay&&eqExact(m.answers[0],t.questions[0].value)&&!/^\\d+\\/\\d+$/.test(tidy(m.answers[0]))){\n   ok=false;\n   hint='甲占全部的数值对了。请用分数写，分子和分母之间用 / 隔开。';\n }\n",'')
  .replace("export const requiresWrittenFraction=t=>t?.type==='x-r37-share'&&t.prompt==='50颗按2:3分，甲拿到整个的几分之几？'&&t.questions?.[0]?.value==='2/5';\n",'');
 assert.equal(digest(pair),'e711df8e70e1fd9c3aa1d51a6d6148f8d7c969d6ccda2202c0b29b81412db5e7');
 const start=pair.indexOf('// The reviewed source is shared by the lesson');
 const end=pair.indexOf('export function inspect(t,m){');
 assert.ok(start>0&&end>start);
 const prior=(pair.slice(0,start)+pair.slice(end)).replace('hint=ratioLinkHint(t,m,ok)??','hint=');
 assert.equal(digest(prior),'b29141ed6ce37ed6e0324d4d65f7cd0fcdcbf25f17a9e461b9206867922d8faf');
 const view=read('phase5/b37-view.js').replace("t.prompt==='把0.5:1.5写成最简整数比。'&&b.index===0?'两项同时乘哪个最小的正整数，才能让两项都变成整数？':st.label",'st.label').replace("import {ratioLinkHint} from './b37-model.js';\n",'')
  .replace(/ if\(!ready&&\(t\.questions\|\|\[\]\)\.length\)\{\n[^\n]*\n[^\n]*\n \}/,
   ' if(!ready&&(t.questions||[]).length)s+=\'<p class="r37-note">先把图中的这一步做完，接着再记录发现。</p>\';');
 assert.equal(digest(view),'4091340c076cec20d91951907ac7ac60dc896758e0ef8c31cf9dec488fcadd17');
});

test('fraction story labels are the only changes to the P3 record panel',()=>{
 let view=readFileSync(new URL('../dist/learning/p3-view.js',import.meta.url),'utf8');
 const edits=[
  ["import {learningStage} from './workspace-flow.js';\nimport {sessionTaskFor} from './bridges.js';\nimport {storyReview} from './fraction-story-review.js';","import {learningStage} from './workspace-flow.js';"],
  ["  const submission=record.cases?.[record.index]?.attempts?.at(-1);\n  const review=submission&&storyReview(sessionTaskFor(id,record.index),submission.value);\n  const latest=review?review.label:flow.latestCheck==='none'?","  const latest=flow.latestCheck==='none'?"],
  ["  const writing=review?(flow.noteCount?'另有发现已保存，待确认':flow.hasDraft?'发现草稿已保存，尚未提交':'还没有另写发现'):\n    flow.noteCount?","  const writing=flow.noteCount?"],
  ["'+flow.total+(review?' 项操作通过':' 项通过')+'；当前任务累计 '","'+flow.total+' 项通过；当前任务累计 '"],
  ["<strong>'+(review?'我的发现':'解释状态')+'：</strong>","<strong>解释状态：</strong>"]
 ];
 for(const [current,previous] of edits){
  assert.equal(view.split(current).length,2);
  view=view.replace(current,()=>previous);
 }
 assert.equal(createHash('sha256').update(view).digest('hex'),'100a430403ff5e5cce93546ebbce803df84fc4c602c2b6bcf6a342d53fe68a78');
});
