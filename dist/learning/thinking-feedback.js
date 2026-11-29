import {compareBinding,replayCompareEvidence} from './compare-evidence.js';
import {plotBinding,replayPlotEvidence} from './plot-evidence.js';
import {convertBinding,replayConvertEvidence} from './convert-evidence.js';
import {scaleBinding,replayScaleEvidence} from './scale-evidence.js';
import {balanceBinding,replayBalanceEvidence} from './balance-evidence.js';
import {rulerBinding,replayRulerEvidence} from './ruler-evidence.js';
import {unitrefineBinding,replayUnitrefineEvidence} from './unitrefine-evidence.js';
import {unitcoverBinding,replayUnitcoverEvidence} from './unitcover-evidence.js';
import {vesselsBinding,replayVesselsEvidence} from './vessels-evidence.js';
import {cupfillBinding,replayCupfillEvidence} from './cupfill-evidence.js';
import {multableBinding,replayMultableEvidence} from './multable-evidence.js';
import {cubeFractionBinding,replayCubeFractionEvidence} from './cubefraction-evidence.js';
import {moneyBinding,replayMoneyEvidence} from './money-evidence.js';
import {orderBinding,replayOrderEvidence} from './order-evidence.js';
import {areaBinding,replayAreaEvidence} from './area-evidence.js';
import {timeBinding,replayTimeEvidence} from './time-evidence.js';
import {timeUnitPartsBinding,replayTimeUnitPartsEvidence} from './time-unit-parts-evidence.js';
import {timeIdentityCardsBinding,replayTimeIdentityCardsEvidence} from './time-identity-cards-evidence.js';
import {weekDayCardsBinding,replayWeekDayCardsEvidence} from './week-day-cards-evidence.js';
import {clockSettingBinding,replayClockSettingEvidence} from './clock-setting-evidence.js';
import {perimeterEdgeBinding,replayPerimeterEdgeEvidence} from './perimeter-edge-evidence.js';
import {unitTileAreaBinding,replayUnitTileAreaEvidence} from './unit-tile-area-evidence.js';
import {directedJumpBinding,replayDirectedJumpEvidence} from './directed-jump-evidence.js';
import {calendarIntervalBinding,replayCalendarIntervalEvidence} from './calendar-interval-evidence.js';
import {calendarDateReadingBinding,replayCalendarDateReadingEvidence} from './calendar-date-reading-evidence.js';
import {timeCompareBinding,replayTimeCompareEvidence} from './timecompare-evidence.js';
import {ratioPairBinding,replayRatioPairEvidence} from './ratiopair-evidence.js';
import {ratioShareBinding,replayRatioShareEvidence} from './ratioshare-evidence.js';
import {ratioShapeBinding,replayRatioShapeEvidence} from './ratioshape-evidence.js';
import {ratioStepsBinding,replayRatioStepsEvidence} from './ratiosteps-evidence.js';
import {pctChangeBinding,replayPctChangeEvidence} from './pctchange-evidence.js';
import {fractionPartsBinding,replayFractionPartsEvidence} from './fractionparts-evidence.js';
import {ratioNotationBinding,replayRatioNotationEvidence} from './rationotation-evidence.js';
import {compoundUnitsBinding,replayCompoundUnitsEvidence} from './compoundunits-evidence.js';
import {unitConversionsBinding,replayUnitConversionsEvidence} from './unitconversions-evidence.js';
import {proportionalStepsBinding,replayProportionalStepsEvidence} from './proportionalsteps-evidence.js';
import {proportionalGraphBinding,replayProportionalGraphEvidence} from './proportionalgraph-evidence.js';
import {pvbenchBinding,replayPVBenchEvidence} from './pvbench-evidence.js';
import {pvSavedBinding,replayPVSavedEvidence} from './pv-saved-evidence.js';
import {positiveOrderBinding,replayPositiveOrderEvidence} from './positive-order-evidence.js';
import {signedOrderBinding,replaySignedOrderEvidence} from './signed-order-evidence.js';
import {unitRateStepsBinding,replayUnitRateStepsEvidence} from './unitrate-steps-evidence.js';
import {estimateStepsBinding,replayEstimateStepsEvidence} from './estimate-steps-evidence.js';
import {wideShiftBinding,replayWideShiftEvidence,wideShiftAddBinding,replayWideShiftAddEvidence} from './wideshift-evidence.js';
import {paperLabBinding,replayPaperLabEvidence} from './paperlab-evidence.js';
import {mixedAxisBinding,replayMixedAxisEvidence} from './mixedaxis-evidence.js';
import {decimalEngineBinding,replayDecimalEngineEvidence} from './decimalengine-evidence.js';
import {fracShareBinding,replayFracShareEvidence} from './fracshare-evidence.js';
import {mixedTradeBinding,replayMixedTradeEvidence} from './mixedtrade-evidence.js';
import {fracDecomposeBinding,replayFracDecomposeEvidence} from './fracdecompose-evidence.js';
import {fdpBoardBinding,replayFdpBoardEvidence} from './fdpboard-evidence.js';
import {scaleChainBinding,replayScaleChainEvidence} from './scalechain-evidence.js';
import {storyLedgerBinding,replayStoryLedgerEvidence} from './storyledger-evidence.js';
// Describe only the submitted, current, replay-validated work. These observations
// are not a score, an assessment of free text, or a claim of general mastery.
import {inspect as inspectTask,validModel as validTask} from './tasks.js';
import * as arguments38 from './phase5/b38-model.js';
import * as patterns34 from './phase5/b34-model.js';
import {sequenceBinding,replaySequenceEvidence} from './sequence-evidence.js';
import {arrayBinding,replayArrayEvidence} from './array-evidence.js';
import {lineBinding,replayLineEvidence} from './line-evidence.js';
import {counterexampleBinding,replayCounterexampleEvidence} from './counterexample-evidence.js';
import {fractionBinding,replayFractionEvidence} from './fraction-evidence.js';
import {unitwalkBinding,replayUnitwalkEvidence} from './unitwalk-evidence.js';
import {placeBinding,replayPlaceEvidence,placeRemovalBinding,replayPlaceRemovalEvidence} from './place-evidence.js';
import {groupwalkBinding,replayGroupwalkEvidence} from './groupwalk-evidence.js';
import {routeBinding,replayRouteEvidence} from './route-evidence.js';
import {angleBinding,replayAngleEvidence} from './angle-evidence.js';
import {portionGroupsBinding,replayPortionGroupsEvidence} from './portiongroups-evidence.js';
import {estimateBinding,replayEstimateEvidence} from './estimate-evidence.js';
import {joinStoryBinding,replayJoinStoryEvidence} from './joinstory-evidence.js';
import {transformBinding,replayTransformEvidence} from './transform-evidence.js';
import {groupsBinding,replayGroupsEvidence} from './groups-evidence.js';
import {fractionOrderBinding,replayFractionOrderEvidence} from './fraction-order-evidence.js';
import {fractionOperationsBinding,replayFractionOperationsEvidence} from './fraction-operations-evidence.js';
import {fractionCaseBinding,replayFractionCaseEvidence} from './fractioncase-evidence.js';
import {divisionBinding,replayDivisionEvidence} from './division-evidence.js';
import {sameFractionBinding,replaySameFractionEvidence} from './samefraction-evidence.js';
import {isEvidenceContext,latestSubmissionMatches,matchesNativeEvidenceTask} from './evidence-contract.js';
import {EVIDENCE_ADAPTERS,createEvidenceAdapterRegistry} from './evidence-adapters.js';

// Isolated, explicit composition. The application continues to call the two
// existing exports below; it does not import a candidate list or this factory.
// In particular, this is not a URL/storage flag that enables unapproved sources.
export function createIsolatedThinkingFeedback({adapters,guideForBinding,feedbackForProof}){
 if(!Array.isArray(adapters)||adapters.some(row=>typeof row?.submitted!=='function')||
    typeof guideForBinding!=='function'||typeof feedbackForProof!=='function')
  throw new TypeError('Isolated feedback requires original submitted contracts and explicit text');
 const candidateIds=new Set(adapters.map(row=>row.id));
 const registry=createEvidenceAdapterRegistry([...EVIDENCE_ADAPTERS,...adapters]);
 const guide=(task,context={})=>{
  const selected=registry.resolve(task,context);
  if(selected.status==='invalid'||selected.status==='ambiguous')return null;
  if(!selected.match||!candidateIds.has(selected.match.adapter.id))return thinkingGuide(task,context);
  try{return guideForBinding(selected.match,task,context);}catch{return null;}
 };
 const feedback=(task,model,record,context={})=>{
  const selected=registry.resolve(task,context);
  if(selected.status==='invalid'||selected.status==='ambiguous')return null;
  if(!selected.match||!candidateIds.has(selected.match.adapter.id))return thinkingFeedback(task,model,record,context);
  if(!isEvidenceContext(context)||!latestSubmissionMatches(model,record))return null;
  try{
   // Do not replace this with replay + latestSubmissionMatches: P007 retains
   // additional original wrong-to-correct Check requirements in submitted().
   const proof=selected.match.adapter.submitted(task,model,record,context);
   return proof?feedbackForProof(selected.match,proof,task,model,record,context):null;
  }catch{return null;}
 };
 return Object.freeze({registry,guide,feedback});
}

// Prompts are reviewed native positions, never inferred from a widget type.
export function thinkingGuide(task,context={}){
  if(task?.type==='x-wideboard'){
    const source=positiveOrderBinding(task,context)||signedOrderBinding(task,context);
    return source?{type:task.type,summary:'想一想：怎样给不同的整数排队？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-pvbench'){
    const fixed=pvbenchBinding(task,context);
    if(fixed)return {type:task.type,summary:'想一想：换个装法，数量怎样保持？（可选）',question:fixed.question};
    const saved=pvSavedBinding(task,context);
    return saved?{type:task.type,summary:'想一想：两次保存的表示为什么总量相同？（可选）',question:saved.question}:null;
  }
  if(task?.type==='x-wideshift'){
    if(task.mode==='add'){
      const source=wideShiftAddBinding(task,context);
      return source?{type:task.type,summary:'想一想：一千与一万怎样交换？（可选）',question:source.question}:null;
    }
    const source=wideShiftBinding(task,context);
    return source?{type:task.type,summary:'想一想：数字换到什么单位？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-paperlab'){
    const source=paperLabBinding(task,context);
    return source?{type:task.type,summary:'想一想：这些小份真的相等吗？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-scalechain'){
    const source=scaleChainBinding(task,context);
    return source?{type:task.type,summary:'想一想：这一轮的整体是哪个量？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-mixedaxis'){
    const source=mixedAxisBinding(task,context);
    return source?{type:task.type,summary:'想一想：不同写法的数怎样共用一条数轴？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-decimalengine'){
    const source=decimalEngineBinding(task,context);
    return source?{type:task.type,summary:'想一想：余数怎样帮助检验小数的预测？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-fracshare'){
    const source=fracShareBinding(task,context);
    return source?{type:task.type,summary:'想一想：这一小份怎样平均分给每个人？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-mixedtrade'){
    const source=mixedTradeBinding(task,context);
    return source?{type:task.type,summary:'想一想：整体和小份怎样换，拿走的量怎样核对？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-fracdecompose'){
    const source=fracDecomposeBinding(task,context);
    return source?{type:task.type,summary:'想一想：怎样留下真正不同的拆法？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-fdpboard'){
    const source=fdpBoardBinding(task,context);
    return source?{type:task.type,summary:'想一想：这些名字表示哪一部分？（可选）',question:source.question}:null;
  }
  if(!isEvidenceContext(context))return null;
  if(task?.type==='x-m28-compare'){
    const source=compareBinding(task,context);
    return source?{type:task.type,summary:'想一想：比较长短时，起点、记录和顺序各起什么作用？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-m28-plot'){
    const source=plotBinding(task,context);
    return source?{type:task.type,summary:'想一想：每条测量记录怎样放到相应刻度？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-m28-convert'){
    const source=convertBinding(task,context);
    return source?{type:task.type,summary:'想一想换单位后，数量怎样表示？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-m28-scale'){
    const source=scaleBinding(task,context);
    return source?{type:task.type,summary:task.kind==='digital'?'想一想：显示的分和秒怎样对应保存的秒数？（可选）':'想一想：图上的位置与保存的读数怎样对应？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-m28-balance'){
    const source=balanceBinding(task,context);
    return source?{type:task.type,summary:task.mode==='compare'?'想一想：天平的样子与这次选择怎样对应？（可选）':'想一想：砝码、平衡与保存的数量怎样对应？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-m28-ruler'){
    const source=rulerBinding(task,context);
    return source?{type:task.type,summary:'想一想：对齐零刻度后，怎样留下读数和单位？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-m28-refine'){
    const source=unitrefineBinding(task,context);
    return source?{type:task.type,summary:'想一想：单位大小改变时，完整单位数和余量怎样对应？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-m28-units'){
    const source=unitcoverBinding(task,context);
    return source?{type:task.type,summary:'想一想：每块一样长，怎样正好盖住这段长度？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-m28-vessels'){
    const source=vesselsBinding(task,context);
    return source?{type:task.type,summary:'想一想：每次倒入的量怎样对应容量和顺序？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-m31-fill'){
    const source=cupfillBinding(task,context);
    return source?{type:task.type,summary:'想一想：同一份水，换大小量杯后杯数为什么不同？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-multable'){
    const source=multableBinding(task,context);
    return source?{type:task.type,summary:'想一想：换成一捆以后，数量去了哪一位？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-m31-cubes'){
    const source=cubeFractionBinding(task,context);
    return source?{type:task.type,summary:'想一想：小块、层与体积怎样对应？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-m33-coins'||task?.type==='x-m33-cart'){
    const source=moneyBinding(task,context);
    return source?{type:task.type,summary:task.type==='x-m33-coins'?
      '想一想：面值、枚数与合计怎样对应？（可选）':'想一想：选了哪些东西，钱的数量怎样对应？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-orderlab'){
    const source=orderBinding(task,context);
    return source?{type:task.type,summary:'想一想：这一小块要先准备什么？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-directedjump'){
    const src=directedJumpBinding(task,context);
    return src?{type:task.type,summary:'想一想：每段方向和长度怎样决定终点？（可选）',question:src.question}:null;
  }
  if(task?.type==='x-a30-grid'){
    const tile=unitTileAreaBinding(task,context);
    if(tile)return {type:task.type,summary:'想一想：每一块方片占多大的面积？（可选）',question:tile.question};
    const edge=perimeterEdgeBinding(task,context);
    if(edge)return{type:task.type,summary:'想一想：沿外边走过的真实长度（可选）',question:edge.question};
  }
  if(typeof task?.type==='string'&&task.type.startsWith('x-a30-')){
    const source=areaBinding(task,context);
    return source?{type:task.type,summary:'想一想：这次图形中的部分、面积和外边（可选）',question:source.question}:null;
  }
  if(task?.type==='x-graphpoints'){
    const source=proportionalGraphBinding(task,context);
    return source?{type:task.type,summary:'想一想：每增加1千克，总价怎样变化，原点为什么也是这张图上的一点？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-r37-pair'){
    const source=ratioPairBinding(task,context);
    return source?{type:task.type,summary:'想一想：是两边一起乘同一倍数，还是两个量的乘积不变？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-r37-share'){
    const source=ratioShareBinding(task,context);
    return source?{type:task.type,summary:'想一想：整个分成几份同样大的小份，怎样按比给每个人？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-r37-steps'){
    const estimateSource=estimateStepsBinding(task,context);
    if(estimateSource)return{type:task.type,summary:'想一想：近似值如何帮助检查本题结果的量级？（可选）',question:estimateSource.question};
    const rateSource=unitRateStepsBinding(task,context);
    if(rateSource)return {type:task.type,summary:'想一想：单位率怎样连接两种数量？（可选）',question:rateSource.question};
    const scaleSource=ratioStepsBinding(task,context);
    if(scaleSource)return{type:task.type,summary:'想一想：先对齐长度单位，再看面积倍数（可选）',question:scaleSource.question};
    const changeSource=pctChangeBinding(task,context);
    if(changeSource)return{type:task.type,summary:'想一想：变化前后哪个量是整体？简单利息按哪笔本金？（可选）',question:changeSource.question};
    const fractionSource=fractionPartsBinding(task,context);
    if(fractionSource)return{type:task.type,summary:'想一想：同单位、真分数、假分数与未约分（可选）',question:fractionSource.question};
    const proportionalSource=proportionalStepsBinding(task,context);
    if(proportionalSource)return{type:task.type,summary:'想一想：单位率、输入和输出怎样保持对应？（可选）',question:proportionalSource.question};
    const conversionSource=unitConversionsBinding(task,context);
    if(conversionSource)return{type:task.type,summary:'想一想：面积两方向、分钟秒数与立方厘米和升怎样换算？（可选）',question:conversionSource.question};
    const unitsSource=compoundUnitsBinding(task,context);
    if(unitsSource)return{type:task.type,summary:'想一想：速度、密度与复合单位的乘除关系（可选）',question:unitsSource.question};
    const notationSource=ratioNotationBinding(task,context);
    return notationSource?{type:task.type,summary:'想一想：等值比的两端共同倍数与最简整数比（可选）',question:notationSource.question}:null;
  }
  if(task?.type==='x-r37-shape'){
    const source=ratioShapeBinding(task,context);
    return source?{type:task.type,summary:'想一想：两条边按同一倍数缩放，面积会变成几倍？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-t32-units'){
    const identity=timeIdentityCardsBinding(task,context);
    if(identity)return {type:task.type,summary:'想一想：正午、午夜与24小时表示（可选）',question:identity.question};
    const weekDay=weekDayCardsBinding(task,context);
    if(weekDay)return {type:task.type,summary:'想一想：一周七天，复名数怎样合成天数？（可选）',question:weekDay.question};
    const source=timeUnitPartsBinding(task,context);
    return source?{type:task.type,summary:'想一想：每段时间在统一单位下有多长？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-t32-calendar'){
    const dateSource=calendarDateReadingBinding(task,context);
    if(dateSource)return {type:task.type,summary:'想一想：你实际选中了哪一天？（可选）',question:dateSource.question};
    const source=calendarIntervalBinding(task,context);
    return source?{type:task.type,summary:'想一想：日期之间有多少个经过的日子？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-t32-clock'){
    const source=clockSettingBinding(task,context);
    return source?{type:task.type,summary:'想一想：长针移动时短针为什么也会慢慢移动？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-t32-compare'){
    const source=timeCompareBinding(task,context);
    return source?{type:task.type,summary:'想一想：开始、结束和经过的时间是不是同一个量？（可选）',question:source.question}:null;
  }
  if(typeof task?.type==='string'&&task.type.startsWith('x-t32-')){
    const source=timeBinding(task,context);
    return source?{type:task.type,summary:'想一想：这次构造中的时间关系（可选）',question:source.question}:null;
  }
  if(task?.type==='x-samefraction'){
    const source=sameFractionBinding(task,context);
    return source?{type:task.type,summary:'想一想：同样大的整体怎样比较？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-divtable'){
    const source=divisionBinding(task,context);
    return source?{type:task.type,summary:'想一想：每一位的余量和最后的答案各表示什么？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-fractioncase'){
    const source=fractionCaseBinding(task,context);
    return source?{type:task.type,summary:'想一想：情境中的量与图上的份怎样对应？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-fracoperations'){
    const source=fractionOperationsBinding(task,context);
    return source?{type:task.type,summary:'想一想：这次运算数的是什么单位？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-portiongroups'){
    const source=portionGroupsBinding(task,context);
    return source?{type:task.type,summary:'想一想：几组和几颗怎样对应？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-estimatecheck'){
    const source=estimateBinding(task,context);
    return source?{type:task.type,summary:'想一想：粗略结果怎样帮助检查？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-storyledger'){
    const source=storyLedgerBinding(task,context);
    return source?{type:task.type,summary:'想一想：每件事从哪个数量继续？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-joinstory'){
    const source=joinStoryBinding(task,context);
    return source?{type:task.type,summary:'想一想：演示和算式怎样对应？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-g25-turn'){
    const source=angleBinding(task,context);
    return source?{type:task.type,summary:'想一想：开口和边的长短怎样比较？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-p24-transform'){
    const source=transformBinding(task,context);
    return source?{type:task.type,summary:'想一想：每个点怎样对应？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-mulgroups'){
    const source=groupsBinding(task,context);
    return source?{type:task.type,summary:'想一想：每份、份数和总量怎样对应？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-fracorder'){
    const source=fractionOrderBinding(task,context);
    return source?{type:task.type,summary:'想一想：这些量怎样比较？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-routecalc'){
    const source=routeBinding(task,context);
    return source?{type:task.type,summary:'想一想：每一步怎样接起来？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-placecalc'){
    const removal=placeRemovalBinding(task,context);
    if(removal)return {type:task.type,summary:'想一想：拿走的是哪一种单位？（可选）',question:removal.question};
    const source=placeBinding(task,context);
    return source?{type:task.type,summary:source.scope==='decimal'?
      '想一想：小数怎样对齐和换单位？（可选）':'想一想：换了单位，总量会变吗？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-unitwalk'){
    const grouped=groupwalkBinding(task,context);
    if(grouped)return {type:task.type,summary:'想一想：一次接几小份？（可选）',question:grouped.question};
    const source=unitwalkBinding(task,context);
    return source?{type:task.type,summary:'想一想：每一小步表示多少？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-fracrename'){
    const source=fractionBinding(task,context);
    return source?{type:task.type,summary:'想一想：换个分法，量会变吗？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-r38-counterexample'){
    const source=counterexampleBinding(task,context);
    return source?{type:task.type,summary:'想一想：怎样检验“总是”？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-s23-lines'){
    const source=lineBinding(task,context);
    return source?{type:task.type,summary:'想一想：怎样检查两条边？（可选）',question:source.question}:null;
  }
  if(task?.type==='x-mularray'){
    const source=arrayBinding(task,context);
    return source?{type:task.type,summary:'想一想：这幅阵列怎样变化？（可选）',question:source.question}:null;
  }
  const crossCourse=crossCourseThinkingKind(task,context);
  if(crossCourse==='reading')
    return {type:task.type,summary:'想一想：先分清已知和问题（可选）',
      question:'故事里哪些数量已经知道？你想找的是什么？有没有暂时用不上的信息？'};
  if(crossCourse==='calculator')
    return {type:task.type,summary:'想一想：怎样选择并检查工具（可选）',
      question:'可以先估一个结果范围；如果选择计算器，输入的每个数和运算符对得上题目吗？'};
  if(task?.type==='x-p34-sequence'){
    const source=sequenceBinding(task,context);
    return source?{type:task.type,summary:'想一想：怎样找出这一步的规律？（可选）',question:source.question}:null;
  }
  return null;
}
// A shared card widget appears in several thinking domains. Link MP.3 only
// for these inspected B38 lesson positions, never solely from task.type.
const VERIFIED_REASONING={show38:[2],because38:[1,2],argument38:[0,2]};

// Two narrowly reviewed cross-course thinking sources. This is not a generic
// B38/B39 widget label: require the exact native task/source and its old prompt.
function crossCourseThinkingKind(task,context={}){
  if(task?.type==='x-r38-chain'&&context?.sessionId==='sense38'&&context.index===0&&
     task.prompt==='原有3颗，又来4颗。先别算：知道什么，想找什么？'&&
     task.cards?.map(card=>card.id).join(',')==='a,b,ask,wrong'&&
     matchesNativeEvidenceTask(task,context,{type:'x-r38-chain',nodeId:'mt_WkKkb7W9Qd'}))
    return 'reading';
  const choice=context?.sessionId==='tools39'&&context.index===0?
    {prompt:'25×4，你会怎样算？',display:'25×4',operands:[25,4]}:
    context?.sessionId==='tools39'&&context.index===1?
    {prompt:'换成167×3。你可以继续选自己的方法。',display:'167×3',operands:[167,3]}:null;
  if(task?.type==='x-s39-choose'&&choice&&
     task.prompt===choice.prompt&&task.display===choice.display&&
     task.operator==='*'&&JSON.stringify(task.operands)===JSON.stringify(choice.operands)&&
     matchesNativeEvidenceTask(task,context,{type:'x-s39-choose',nodeId:'mt_d-WZC2OyMB'}))
    return 'calculator';
  return null;
}

// Only genuine saved work whose latest Check equals its current model can
// reach this function. Replay, native grading, and actual tool execution
// remain separate mandatory gates.
function crossCourseThinkingFeedback(task,model,record,context,attempts){
  const kind=crossCourseThinkingKind(task,context);
  if(!kind)return null;
  try{
    const handler=kind==='reading'?arguments38:null;
    if(kind==='reading'){
      if(!handler.valid(task,model)||!handler.inspect(task,model).correct||model.issue!=='')return null;
    }else{
      if(!validTask(task,model)||!inspectTask(task,model).correct||
         model.method!=='calculator'||model.issue!=='')return null;
      // Checking the last event matters: a previous calculator action must
      // not relabel a later run performed while "mental" was selected.
      const lastRunEvent=model.history.filter(event=>event.a==='run').at(-1);
      const lastRun=model.board.runs.at(-1);
      if(!lastRunEvent||lastRunEvent.c!=='calculator'||lastRunEvent.w!==model.entry||
         !lastRun?.matched||lastRun.entry!==model.entry||lastRun.value===null)return null;
    }
    const details=[];
    if(attempts.slice(0,-1).some(attempt=>{
      try{
        return kind==='reading'?
          arguments38.valid(task,attempt.value)&&!arguments38.inspect(task,attempt.value).correct:
          validTask(task,attempt.value)&&!inspectTask(task,attempt.value).correct;
      }catch{return false;}
    }))details.push('之前有未通过的提交；后来又检查了当前作品。');
    if(record.support)details.push('你曾查看可选提示或比较反馈。');
    if(kind==='reading'){
      const selected=model.board.selected.map(id=>task.cards.find(card=>card.id===id)?.text);
      if(selected.length!==3||selected.some(text=>!text))return null;
      details.push('这里核对的是题目提供的卡片和真实排列，不评价自由解释或能否独立理解其他文字题。');
      return {
        title:'你刚才的办法',
        observation:'你按顺序选择了“'+selected.join('”、“')+'”；检查核对了已知和要找的问题。',
        connection:'下次遇到额外信息，试着指出哪些是已知条件，哪条信息暂时用不上。',
        detail:details,
        method:{nodeId:'mt_WkKkb7W9Qd',label:'读懂问题',code:'ccss-math:MP.1'}
      };
    }
    details.push('这里只验证本题选择并运行了计算器；没有核验心算、笔算或是否选了最合适的工具。');
    return {
      title:'你刚才的办法',
      observation:'这次计算 '+task.display+'，你选择计算器并实际输入“'+model.entry+'”运行，记录结果为 '+model.board.runs.at(-1).value+'；检查确认了输入与本题运算一致。',
      connection:'下次可以先估算结果的范围，再检查计算器中的每个数字和运算符。',
      detail:details,
      method:{nodeId:'mt_d-WZC2OyMB',label:'选择合适的数学工具',code:'ccss-math:MP.5'}
    };
  }catch{return null;}
}

// Exact native reflections for the already admitted measurement/area core positions.
// Consult only after the original source binding, replay and submission gates succeed.
const MEASUREMENT_CORE_REFLECTIONS=Object.freeze({
  "readscales:0": "400到600相差多少克？指针在正中间，为什么读数是500克，而不是400克或600克？",
  "readscales:1": "150和200之间相差50毫升。液面在正中间，要从150再加多少毫升？",
  "readscales:2": "20和22、22和24的间隔都是2度。怎样从22与24之间的位置读出23℃？",
  "readscales:3": "1厘米分成10小格，每格是多长？12厘米再接上7小格，为什么是12.7厘米？",
  "readscales:4": "1分26.4秒中，1分是60秒。为什么把60和26.4相加，而不是把1和26.4相加？",
  "decimalunits:0": "3250克中有几个完整的1000克，还剩多少克？为什么3.25千克表示同一份质量？",
  "decimalunits:1": "1千米是1000米。0.45千米表示1000米的哪一部分？为什么换成米后是450？",
  "decimalunits:2": "1米是100厘米，1厘米是10毫米。为什么从米换到毫米要经过两次单位换算？",
  "unitstories:0": "每份0.75千克，三份是2.25千克。为什么要先求三份合计，再用1000克对应1千克？",
  "unitstories:1": "把2.5升写成2500毫升后，怎样和2450毫升比较？为什么不能直接比较2.5与2450？",
  "unitstories:2": "1.5小时是90分钟。每小时60千米，也就是每分钟1千米；怎样用两个相同的时间单位核对路程？",
  "practicalmeasure:0": "2.5千克写成2500克后，面粉的总量变了吗？为什么平均分之前换成克更方便记录？",
  "lperim:0": "横着的一整段长6，已知其中一段长4，缺的一段为什么是2？沿凹进去的外边走时这段也要算吗？",
  "lperim:1": "沿L形外边走一圈，拐进去的边算不算？为什么两块长方形之间的分界不算外边？",
  "lperim:2": "你搭出的L形外边一圈是40厘米。如果改变两块长方形的接法，怎样检查外边仍然是40厘米？",
  "areaPerim:0": "两个长方形的面积都是24平方厘米。为什么长和宽相乘一样，长和宽相加却可以不一样？",
  "areaPerim:1": "两个长方形的周长都是20厘米。为什么长和宽的和一样，它们的乘积却可以不一样？",
  "areaPerim:2": "2×12和4×6都等于24；2+12和4+6却不相等。这怎样解释面积一样、外边不一样长？",
  "rectsplit:0": "L形拆成两块长方形时，怎样确认没有重叠或遗漏？如果换一条分界，面积合计会变吗？",
  "rectsplit:1": "T形的顶部和下面可以各算一块。为什么接在一起的分界不能让同一块方格被算两次？",
  "rectsplit:2": "3×5和2×4分别表示哪一块房间的面积？为什么15加8得到整个房间的平方米数？",
  "polyArea:0": "梯形中间长方形和两边三角形的面积怎样合起来？为什么也可以用（6＋10）×4÷2核对？",
  "polyArea:1": "8×6的外框包含整个风筝形和四个角。为什么从外框面积减去四个角，就只留下风筝形？",
  "polyArea:2": "花园的长方形是12×8，旁边三角形的底是3、高是8。为什么三角形这一块还要除以2？",
  "prismFormulas:0": "上边6、下边10、高4的梯形面积是32平方厘米。怎样用中间长方形与两侧三角形核对这个数？",
  "circleArea:2": "中间的长方形和两个半圆怎样合出面积？为什么外边只算两条直边和一个圆的周长，不算内部接缝？",
  "netSurface:2": "无盖盒子只需要底面和四个侧面。如果加上30×20的上盖，会增加多少平方厘米的纸面？",
  "convertUnits37:0": "1米是100厘米，1平方米的长和宽都要换成厘米。为什么要乘100×100，而不是只乘100？",
  "convertUnits37:1": "2.5小时先换成150分钟，再换成9000秒。为什么从小时到秒要乘两次60？",
  "convertUnits37:2": "1000立方厘米是1升。2500立方厘米中有2个1000和剩下的500，为什么合起来是2.5升？"
});
const measurementCoreReflection=(context,fallback)=>{
  const key=context.sessionId+':'+context.index;
  return Object.hasOwn(MEASUREMENT_CORE_REFLECTIONS,key)?MEASUREMENT_CORE_REFLECTIONS[key]:fallback;
};

// Exact native reflections for the admitted stage-3 ratio and proportion positions.
const RATIO_CORE_REFLECTIONS=Object.freeze({
  "pctIdeas37:0": "从红2、蓝3变成红4、蓝6，两种颜色都乘了2。为什么红4、蓝5不能保持原来的配比？",
  "ratioProblem37:0": "蓝珠从5变成15，是原来的几倍？要保持红蓝3:5，红珠也要怎样变化？",
  "ratioProblem37:1": "每2个苹果对应5个橙子。20个橙子可以分成几组5个？苹果需要几组2个？",
  "ratioProblem37:2": "红1、蓝4同时乘3，和同时加2，为什么只有前一种保持原来的配比？",
  "rateWords37:0": "2袋有6颗，每袋有几颗？袋数变成4时，为什么总颗数也要翻倍？",
  "rateWords37:1": "工作量相同、每人速度相同时，人数从2变成4，天数为什么要从12变成6？两次的人数乘天数相等吗？",
  "ratioNotation37:0": "红蓝3:2时，全部是5份。为什么红占全部的3/5，而红与蓝的比是3:2？",
  "proportion37:0": "2支笔6元，4支笔12元。每支价格保持多少？为什么4支10元不能保持同一单价？",
  "proportion37:1": "2人12天、4人6天、8人3天，哪一个乘积一直不变？在题目的效率条件下，这个乘积表示什么？",
  "ratioLink37:0": "红2份、蓝5份。把蓝色作比较对象时分母是5，把全部作整体时分母为什么是7？",
  "ratioLink37:1": "从横向2、纵向6到横向3、纵向9，纵向都是横向的几倍？如果横向是4，纵向应是多少？",
  "recipeScale37:0": "4人用200克面粉，每人对应多少克？人数变成6时，怎样保持每人对应的面粉量不变？",
  "recipeScale37:1": "3千克12元，每千克多少钱？单价不变时，5千克的总价怎样得到？",
  "ratioShare37:0": "40颗按3:5分，为什么先除以3+5而不是只除以3或5？甲乙分别拿几份？",
  "ratioShare37:1": "把小乔的数量看成1份，小安有3份，小丁为什么有6份？30颗要平均分成多少小份？",
  "ratioShare37:2": "甲乙按2:3分，甲拿2份，全部有5份。为什么甲占全部的2/5而不是2/3？",
  "ratioDivide37:0": "60元按2:3分，一小份是多少元？怎样用甲乙的金额之和核对没有多分或少分？",
  "ratioDivide37:1": "10颗和14颗都可以按每2颗一小份来数。为什么两数同时除以2得到5:7，配比却不变？",
  "ratioDivide37:2": "按1:2:3分180颗，全部共有几份？为什么丙拿到的90颗是总量的一半？",
  "pctIdeas37:2": "原长2、宽1都乘2后，两条边各是多少？为什么两条对应边必须乘同一个倍数，而不是各加2？",
  "recipeScale37:2": "长4、宽2同时缩成一半后，分别是多少？为什么只把其中一条边缩成一半不能保持原来的形状？",
  "scaleMap37:0": "图上1厘米对应实际50厘米。求实际墙长要乘50，求图上门宽为什么要先统一单位再除以50？",
  "scaleMap37:1": "同一面实际4.5米的墙，从1:50图换到1:100图，为什么图上墙长变成原来的一半，而实际长度不变？",
  "scaleMap37:2": "1:25000的地图上6.5厘米对应实际多少厘米？为什么换成千米还要除以100000？",
  "proportion37:2": "4支笔6元，先求一支的价格，再求10支的价格。为什么不能把6元直接乘10？",
  "ratioLink37:2": "y是x的3倍。把x=4代进去，为什么得到12？如果输入变成5，输出怎样变？",
  "rateWords37:2": "120英里用了2小时，平均每小时走60英里。为什么结果的单位是英里/小时，而不是英里？",
  "proportionGraph37:2": "3千克6元，每千克2元。单价不变时，5千克为什么是10元，0千克为什么是0元？",
  "proportion37:3": "每千克2元，横轴每增加1千克，纵轴就增加2元。为什么这些点在同一直线上，而且经过原点？",
  "proportionGraph37:0": "比较图上的（1，2）、（2，4）和（4，8），每组价格除以千克数都是多少？为什么（0，0）也符合价格等于千克数的2倍？"
});
const ratioCoreReflection=(context,fallback)=>{
  const key=context.sessionId+':'+context.index;
  return Object.hasOwn(RATIO_CORE_REFLECTIONS,key)?RATIO_CORE_REFLECTIONS[key]:fallback;
};

// #378: stage-3-main decimal work. Only successful feedback is specialized;
// adapters still decide source identity and whether the current work is replayable.
const DECIMAL_CORE_REFLECTIONS=Object.freeze({
  "decimalscale:0": "0.4中的4原来表示4个十分之一，向右移一格后表示几个百分之一？0.04是0.4的几分之一？",
  "decimalscale:1": "0.06中的6表示6个百分之一，向左移一格后表示什么？为什么0.6是0.06的10倍？",
  "decimalscale:2": "6000中的6从千位移到千分位，一共移动了几格？为什么6000是0.006的一百万倍？",
  "decimalplaces:1": "0.7的7从十分位移到百分位，为什么变成0.07？十分位的0能省掉吗？",
  "shifttens:0": "把1平均分成10份，每份为什么是0.1？数字1从个位移到了哪个数位？",
  "shifttens:1": "3.45扩大100倍后，3、4、5分别到了哪个数位？为什么得到345，而不是3.4500？",
  "shifttens:2": "72除以1000得到0.072，7和2分别表示几个百分之一、几个千分之一？十分位的0有什么作用？",
  "shifttens:3": "2.5扩大10倍时，2个一变成几个十，5个十分之一变成几个一？怎样合成25？",
  "shiftfine:0": "3.456乘100得到345.6，原来千分位的6现在在哪个数位？为什么所有数字都要向左移动两格？",
  "shiftfine:1": "45.2除以1000得到0.0452，原来的2个十分之一变成几个万分之一？十分位为什么要写0？",
  "shiftfine:2": "3.456除以1000得到0.003456，原来的6个千分之一现在表示几个百万分之一？为什么小数点后先有两个0？",
  "fdpswitch:0": "3/8的最简分母8可以写成2×2×2。逐行除到0.375时，哪一行的余数变成0？为什么这次能分完？",
  "fdpswitch:3": "1除以3时，余数1为什么会再次出现？下一位仍然是3吗？为什么不能把0.3当作1/3的精确值？"
});
const decimalCoreReflection=(context,fallback)=>{
  const key=context.sessionId+':'+context.index;
  return Object.hasOwn(DECIMAL_CORE_REFLECTIONS,key)?DECIMAL_CORE_REFLECTIONS[key]:fallback;
};

// #378: exact stage-3-main fraction names and unit-fraction walks.
// Specialize only the reflection after the existing source and replay gates.
const FRACTION_UNIT_CORE_REFLECTIONS=Object.freeze({
  "recutnames:0": "把每个三分之一再分成2小份，为什么1/3变成2/6？如果分子、分母各加1得到2/4，选出的量还能对齐吗？",
  "recutnames:1": "把4/8合到1/2时，分子和分母为什么要同时除以相同的数？为什么1/2不能再约分？",
  "recutnames:2": "从1/4出发，分别怎样细分才能得到2/8和3/12？为什么三个名字在同一个整体上表示同样的量？",
  "samenames:0": "从2/3得到4/6和6/9，分别把每一份再分成几份？为什么只让分子、分母各加1不能保留原量？",
  "samenames:1": "看你保存的三个名字，选出一个，说明它的分子和分母怎样由3/5同时改变。怎样用另外一个名字核对原量没有变？",
  "samenames:2": "把3个十分之一中的每一份再分成10份，得到几个百分之一？为什么3/10、30/100和0.3表示同一个量？",
  "simplestparts:0": "18和24最大的公因数是多少？一次除以它与先除以2再除以3，为什么都能得到3/4？",
  "simplestparts:2": "从6/8把每2小份合成1份得到3/4，为什么整体和选中的量不变？上下各加1为什么不是同样的操作？",
  "tenthtohundred:0": "7个十分之一，每份再分10份，整个变成100份，选中的变成多少份？为什么7/10和70/100一样大？",
  "tenthtohundred:2": "半张纸的5个十分之一换成百分之一后，为什么选中50份，仍然只占整张纸的一半？",
  "decimalnames:1": "数轴上从0走3个十分之一到了哪里？为什么3/10与0.3在同一点，而不是0.03？",
  "mixedrename:0": "11个四分之一中，每4个能合成1。圈出几个完整的1后，还剩几个四分之一？为什么零头仍用四分之一来数？",
  "mixedrename:1": "3个完整的1各分成5份，共有多少个五分之一？再接2份后，怎样用17/5和3又2/5表示同一个位置？",
  "unitcopies:0": "5/8是几个1/8相加？为什么分子随小步个数增加，而每一小步仍是八分之一？",
  "unitcopies:1": "三个三分之一刚好到1，再走一个三分之一到哪里？为什么越过1以后每一步仍是三分之一？",
  "unitcopies:2": "七个四分之一中，几个小步合成一个1？剩下几步，怎样把七个相同小份写成一个加法和一个带分数？",
  "wholefractions:1": "4个四分之一为什么刚好到1？分子和分母相同意味着选中的份数与一个整体的总份数有什么关系？",
  "wholefractions:2": "6个三分之一中每3个合成1，为什么能刚好到2而没有零头？",
  "wholefractions:3": "8个四分之一和6个三分之一的小步长度不同，为什么两次都到2？分别怎样把小份合成完整的1？",
  "wholefractions:4": "5个二分之一中，每2个合成1。为什么最后位置是2又1/2，不是整数2或3？"
});
const fractionUnitCoreReflection=(context,fallback)=>{
  const key=context.sessionId+':'+context.index;
  return Object.hasOwn(FRACTION_UNIT_CORE_REFLECTIONS,key)?FRACTION_UNIT_CORE_REFLECTIONS[key]:fallback;
};

// #378: the exact stage-3-main fraction ordering replay positions.
// Only used after the existing source, replay and current-submission gates.
const FRACTION_ORDER_CORE_REFLECTIONS=Object.freeze({
  "fractionbench:0": "把3/8与5/12都换成相同大小的小份。若用二十四分之一，各是多少份？为什么现在只比较份数就够了？",
  "fractionbench:1": "比较2/3、3/5、7/10时，看你实际换成的共同小份。如果用三十分之一，各是多少份？为什么能直接按份数排序？",
  "fractionbench:2": "5/8比一半多多少，3/7比一半少多少？不用通分，为什么已经能判断哪个大？",
  "beyondoneorder:0": "3/4、7/8、5/6、11/12都不到1。看你记录的差，哪一个离1最近？为什么离1越近，原来的量越大？",
  "beyondoneorder:1": "7/5和4/3都超过1。如果把每个整体分成15份，各是多少份？为什么越过1后也能用共同小份比较？",
  "beyondoneorder:2": "1又2/5、4/3、7/4都超过1。去掉各自一个完整的1后，剩下多少？为什么比较这些零头就能决定原来的顺序？",
  "beyondoneorder:3": "7/9的分子、分母都比5/6大。如果换成十八分之一，各是多少份？为什么上下的数都大，分数却不一定大？",
  "simplestparts:1": "比较2/3和5/8时，若把每个整体分成24份，各占几份？约分找共同因数，通分找共同倍数，各自怎样保留原来的量？",
  "fdpswitch:2": "30%等于0.3，为什么1/3却比0.3大？把0.35写成分数后，怎样不用截断循环小数就确定三个量的顺序？",
  "fdpswitch:4": "把1/3换成2/5后，30%和0.35的位置为什么不变？2/5可以写成多少个百分之一，新的顺序怎样确定？",
  "fractionsanity:2": "2/5加1/2一定比1/2大。看你摆出的3/7、1/2和9/10，为什么只用一半这个参照就能排除3/7？估计能单独证明准确结果是9/10吗？"
});
const fractionOrderCoreReflection=(context,fallback)=>{
  const key=context.sessionId+':'+context.index;
  return Object.hasOwn(FRACTION_ORDER_CORE_REFLECTIONS,key)?FRACTION_ORDER_CORE_REFLECTIONS[key]:fallback;
};

// #378: exact core representation and integer-ratio replay positions.
// Optional reflection only, after source, replay and latest-submission gates.
const FDP_RATIO_CORE_REFLECTIONS=Object.freeze({
  "decimalnames:0": "0.62里的6和2分别表示几个十分之一、几个百分之一？为什么涂62个百分之一能表示0.62，也能写成62/100？",
  "decimalnames:2": "0.07是7个百分之一，0.7是7个十分之一。如果都用百格来比较，各要涂多少格？为什么十分位上的0不能省掉？",
  "decimalnames:3": "9/100表示9个百分之一。写成小数时，十分位和百分位各要写什么？为什么不能直接写成0.9？",
  "pctNames37:0": "20个百分之一可以合成几个五分之一？为什么20/100、1/5、0.2和20%都落在数轴的同一个位置？",
  "pctNames37:2": "四等份中的三份，如果把同一个整体改分成100份，会占多少份？为什么3/4、0.75和75%表示同一部分？",
  "pctWhole37:0": "35%是这整块百格的35份。若换成大小不同的整体，仍取35%，为什么所取的实际数量可能不同？",
  "pctWhole37:1": "40格是40个百分之一。每10小格合成一个十分之一，能合成几份？为什么0.4和0.40表示同样多？",
  "pctWhole37:2": "把100份平均分成两半，每半有多少份？为什么1/2、0.5和50%表示同一部分，而不是50个固定大小的物品？",
  "pctWhole37:3": "100格全部涂满时，涂出的份数与整体份数有什么关系？为什么100/100、1和100%都表示一个完整的整体？",
  "pctIdeas37:1": "30个百分之一能合成几个十分之一？为什么30/100、3/10、0.3和30%表示同一个量？",
  "pctFraction37:0": "60个百分之一可以合成几个十分之一？把60/100约成最简分数时，为什么分子、分母要同时除以20？",
  "ratioNotation37:1": "把0.5:1.5的两项同时乘2，为什么得到1:3而对应关系不变？如果只把前项乘2，还能保持原来的比吗？",
  "ratioNotation37:2": "1/2与3/4都乘4后，前项和后项各是多少？为什么得到2:3，且2和3没有大于1的公因数？"
});
// #378: exact native core division positions, after source/replay gates.
const REMAINING_LEGACY_CORE_REFLECTIONS=Object.freeze({
  "decimalsum:0": "先估3.45＋2.78，再求精确结果。为什么估计只能帮助判断数量级？怎样用6.23减去其中一个加数核对另一个？",
  "decimalsum:1": "3.45与2.78相加时，百分位的5和8合成几个十分之一、还剩几个百分之一？十分位又怎样向个位进位？",
  "decimalsum:2": "3.4中的4表示4个十分之一。为什么它要和2.78中的7对齐，而不是8？把3.4写成3.40，数量变了吗？",
  "decimalsum:3": "5.03减2.67时，十分位没有可拆的十分之一。怎样先把1个一换成10个十分之一，再换出10个百分之一？",
  "decimalsum:4": "把4.9写成4.90，为什么数量不变？4.90与4.11相差多少？为什么小数写得长不一定更大？",
  "evenhalves:1": "把16颗平均分成2份，每份8颗。怎样用8＋8或2×8核对原来的16颗？为什么没有剩下的一颗？",
  "storylarger:0": "从35元先花12元，再得到5元。为什么第二步从23元开始，而不是从35元重新开始？怎样核对最后的28元？",
  "storylarger:1": "两周的12450个与8372个瓶子先按本轮选定的间隔估计。估计与精确合计20822个各有什么用途？为什么落在估计范围内不等于精确正确？",
  "storylarger:2": "第一周后还差12550个，第二周又收集8372个。为什么继续收集会使剩余差额变小？怎样用已收集的20822个与4178个核对25000个目标？",
  "storylarger:3": "从31550元花掉10750元，先估还剩多少。为什么要估计两数之差而不是相加？怎样用精确余款加回支出核对原预算？",
  "storylarger:4": "41000元依次支付18650元、收到9200元、支付10750元。怎样逐项区分收入与支出，并用最后的20800元倒着核对每一步？",
  "sharesmallpart:0": "把原整体的1/3再平均分给4人。为什么每人的量是原整体的1/12，而不是1/4？怎样把4人的量合回1/3？",
  "sharesmallpart:1": "在你填写的故事里，1/6表示哪个整体的一小份，3表示什么？如果再把这一小份平均分为3份，每份相对于最初整体是多少？",
  "sharesmallpart:2": "原整体的1/4平均分给2人，每人是原整体的几分之几？怎样用每人的1/8乘回2，检查得到原来的1/4？",
  "fractiondividewords:0": "半千克巧克力平均分给3个人，整条表示1千克。为什么每人得到1/6千克，而不是1/3千克？怎样用3份合回半千克？",
  "fractiondividewords:2": "在你填写的故事里，原整体是什么，1/4表示什么，2表示什么？怎样说明每人得到原整体的1/8，并使用故事中相应的单位？",
  "mixedexchange:0": "2又3/5与1又4/5合起来时，7个五分之一可以合成几个整份，还剩几个五分之一？为什么合拢前后总量不变？",
  "mixedexchange:1": "5又3/4拿走3又1/4，为什么整份和四分之一可以分别相减？剩下的2个四分之一怎样写成最简分数？",
  "mixedexchange:2": "4又2/6拿走1又5/6，小份不够时怎样把1个整体换成6个六分之一？为什么换开前后的总量不变？怎样用剩余量加回拿走的量核对？",
  "budgetchoices:0": "预算是60澳元，至少选两样商品。怎样根据你实际选的商品核对总价不超过预算？为什么用60元减去总价就得到余款，换一件商品可能怎样改变余款？",
  "bigproduct:0": "2463×37的两行分别表示7份与30份。为什么第二行是2463×30而不是2463×3？怎样用两行部分积的和核对最后结果？",
  "bigproduct:1": "4762×28的个位8与十位2分别代表8份与20份。为什么第二行要按十位排列？怎样用38096与95240相加核对总积？",
  "negativecontext:1": "温度从−4℃升高7度，先升高4度到0℃，还要升高多少度？为什么终点3℃不是一共升高3度？"
});
const remainingLegacyCoreReflection=(context,fallback)=>{
  const key=context?.sessionId+':'+context?.index;
  return Object.hasOwn(REMAINING_LEGACY_CORE_REFLECTIONS,key)?REMAINING_LEGACY_CORE_REFLECTIONS[key]:fallback;
};

const DIVISION_CORE_REFLECTIONS=Object.freeze({
  "divide16:0": "3648÷16从千位开始，3个千分不到1份时怎样换成百？最后余数为0说明什么？怎样用228乘回除数核对总量？",
  "divide16:1": "商240的个位为什么要留下0？最后余数为0时，怎样用240乘回除数核对4080？",
  "divide16:2": "5米平均分给16人，把余量换成更小的单位时，商的每一位表示什么？为什么最后余数为0说明结果精确？",
  "longdivide:0": "4752÷13得到365余7；把这7继续平均分给13份，每份是多少？为什么要加在整数商365上，而不是写成365.7？",
  "longdivide:1": "80人坐每辆15座的车，余量也要安排。5辆能坐多少人？怎样用少一份的容量和当前容量说明6辆才够？",
  "longdivide:2": "34米绳每段5米，只留下完整份。为什么不能把余量当作另一整份？怎样用6×5加上剩下的长度核对原长？",
  "roundanswers:0": "59÷16逐位记到百分位，题目要求保留到哪里？怎样用百分位的8判断近似值，为什么3.7不是精确值？",
  "roundanswers:1": "10元平均分3份，题目要求保留到哪里？千分位上的3怎样决定近似值？为什么3.33元不是精确值？",
  "roundanswers:2": "80÷15的整数商是5，余量也要安排。为什么不能按最接近的整数来选车数？怎样用少一份的容量和当前容量核对？",
  "roundanswers:3": "34÷5=6.8，题目只留下完整份。为什么不能把余量当作另一整份？0.8段对应多少米？",
  "estimatecheck:3": "估得80÷15接近5，余量也要安排。为什么估得接近不能保证每人有座？怎样用少一份的容量和6辆的容量核对？"
});
const divisionCoreReflection=(context,fallback)=>{
  const key=context.sessionId+':'+context.index;
  return Object.hasOwn(DIVISION_CORE_REFLECTIONS,key)?DIVISION_CORE_REFLECTIONS[key]:fallback;
};

const fdpRatioCoreReflection=(context,fallback)=>{
  const key=context.sessionId+':'+context.index;
  return Object.hasOwn(FDP_RATIO_CORE_REFLECTIONS,key)?FDP_RATIO_CORE_REFLECTIONS[key]:fallback;
};

// #378: exact native stage-3-main fraction arithmetic positions. Existing
// source, replay and current-submission gates precede every lookup.
const FRACTION_CASE_CORE_REFLECTIONS=Object.freeze({
  "mixedexchange:3": "2又3/5和1又4/5分别是多少个五分之一？为什么把整份也换成五分之一后，可以直接接起来，再把结果写回整份和零头？",
  "relatedparts:0": "1/3切成两个1/6时，原来的量为什么不变？再接上1/6，合起来的小份怎样合并成更简单的名字？",
  "relatedparts:1": "3/4中有几个1/8？拿走一个1/8以后，为什么剩下的小份仍然是八分之一？",
  "relatedparts:2": "2/5换成十分之一后有几份？再接上3/10，为什么只需要把相同小份的个数相加？",
  "relatedparts:3": "如果把1/2和3/8都换成八分之一，各是几份？换成十六分之一也能算，为什么得到的总量不变？",
  "unlikeparts:0": "2/3和5/4都换成十二分之一时，各是几份？怎样用同样大的小份算出精确的和，再核对本轮估计的范围？",
  "unlikeparts:1": "3又1/4与1又3/5都换成二十分之一，各是多少份？为什么整份和零头都要参加换算？取走后怎样写回整份和零头？",
  "unlikeparts:2": "5/6和1/4都换成十二分之一，各有几份？为什么只减去第二个量的份数，剩下的小份大小不变？",
  "productfractions:0": "2/3中的4/5怎样对应你选出的两组行列？若每格是1/15，怎样用交集格数核对乘积？为什么它比2/3小？",
  "productfractions:1": "拿4倍的2/3时，为什么不能只取一个整体以内的小格？每3个三分之一合成1，四份2/3能合成几个整份、还剩几个小份？",
  "productfractions:2": "3/4乘2/3得到6个十二分之一。怎样把这些小份成组合并成更简单的分数名字？为什么合并不改变交集的面积？",
  "fractionrecipe:0": "每份配方的用量是2又1/3杯，要做1又1/2份；每份的用量和份数怎样对应图的两边？为什么是一份的用量加上它的一半，而不是另外加半杯？图表示共需多少杯？",
  "fractionrecipe:1": "每份配方的用量是3/4杯，要做1又1/2份。每份的用量与份数各对应图中的哪个方向？为什么结果大于3/4杯？怎样用交集核对需要多少杯？",
  "fractionrecipe:2": "在你填写的故事里，2/3和3/4这两个量各表示什么？交集怎样表示前一个量的3/4？结果应该用故事中的什么单位来说明？",
  "countsmallgroups:0": "4升果汁每杯装1/5升，一个完整的1升可以装几杯？为什么4升能正好装满所有杯子、没有余量？怎样用杯数乘回每杯的量检查4升？",
  "countsmallgroups:1": "在你填写的分装故事里，6表示总量还是份数？1/4表示什么？一个整体可以装几份，怎样用份数乘每份的量核对总量6？",
  "countsmallgroups:2": "3个整体每组装1/2，一个整体能装几组？为什么组的大小不到1时，3除以1/2会比3大？怎样用组数乘回每组的量检查？",
  "fractiondividewords:1": "2杯葡萄干按1/3杯一份分装，已经知道每份的大小，要求的是份数。如果改成平均分给3个人，所求的量与单位会怎样不同？",
  "fractionsanity:0": "2/5和1/3合起来为什么一定比其中任何一个都大？若用十五分之一，怎样算出精确的和，再判断它在一半与1之间的哪个位置？",
  "fractionsanity:1": "把分子和分母分别相加得到3/7，它比1/2还小，为什么不可能是2/5与1/2的和？怎样用共同小份算出精确结果，并核对本轮估计？",
  "fractionsanity:3": "5/12和1/6都用十二分之一表示，精确结果是多少？它是否落在本轮估计的范围内？为什么范围不包含结果时也要如实核对，而不是修改原来的估计？",
  "fractionquotient:0": "总量2/3比一组4/5小，为什么商不到1？把每组的量变成1时，两边要同乘一个数；怎样选这个数，并用图中的组数核对商没有改变？",
  "fractionquotient:1": "总量3/4每组1/2，余下1/4相对一组是几分之几？把每组的量变成1，两边为什么要同乘一个数？怎样用整组和零头核对商没有改变？",
  "fractionquotient:2": "总量5/6、每组2/3，余下的小份相对一组占多少？把每组的量变成1时，两边同乘一个数，怎样用放组和乘回的关系核对商没有改变？"
});
const FRACTION_OPERATIONS_CORE_REFLECTIONS=Object.freeze({
  "mixedrename:2": "6个五分之一与4个五分之一接起来，为什么只加小份的个数？每5个五分之一合成一个整体，10个能合成几个整体，还剩几个小份？"
});

// #378: exact native part/whole and scaling positions. The optional wording
// is selected only after original source, replay and current-submission gates.
const FRACTION_PARTS_CORE_REFLECTIONS=Object.freeze({
  "fractionOf37:0": "2小时换成120分钟后，为什么分母是120而不是2？怎样把45/120化成3/8，且所比较的两段时间都没变？",
  "fractionOf37:1": "这里把6厘米作为比较的整体。15厘米是它的几倍？为什么15/6化成5/2后大于1，换成比较6厘米占15厘米又会怎样？",
  "fractionOf37:2": "24颗是整个，18颗是部分。为什么先写18/24，再把分子和分母同时除以6得到3/4？这两种写法表示的数量关系变了吗？"
});
const FRACTION_PARTS_CORE_OBSERVATIONS=Object.freeze({
  "fractionOf37:0": "先将2小时换为120分钟，再将45/120写成最简分数3/8",
  "fractionOf37:1": "先把15/6写成最简分数5/2，再选择结果大于1",
  "fractionOf37:2": "先记录部分与整体的18/24，再化为最简分数3/4"
});
const SCALE_CHAIN_CORE_REFLECTIONS=Object.freeze({
  "portionoperator:0": "把200颗平均分成4份，每份多少颗？取3份时，为什么取出的量就是本轮结果？怎样用每份的量核对150颗？",
  "portionoperator:1": "20%等于1/5和0.2。把60颗看作整个，为什么取1份五分之一就够了？为什么取出的量就是本轮结果，而不是60减去12？",
  "portionoperator:2": "45元先减去9元得到36元，再以36元为整体算10%的3.6元，最后平分39.6元。为什么每次都要用上一轮的结果作为新整体，而不是一直用45元？",
  "portionoperator:3": "150%等于3/2。以200颗为一个整体，每半份有多少颗？为什么可以取更多份，超过一个整体而整体的大小仍不变？",
  "pctNames37:1": "60个的20%是五等份中的一份。20%、0.2和1/5怎样表示同一个倍数？为什么取出的量就是本轮结果12个？",
  "pctNames37:3": "40元的25%是减少的量，不是折后的价格。怎样从40元减去这一份求剩下的量？为什么折后是原价的75%？",
  "pctFraction37:2": "200颗的150%是一整个再加半个。为什么需要取更多份，但每个整体的大小仍是200颗？150%是原量的几倍？",
  "pctFraction37:3": "100元增加20%，20元是增加的量。为什么还要加上原来的100元才能得到最后的量？最后的金额是原来的百分之几？",
  "pctFraction37:4": "100元的10%是减少的量。怎样从100元拿走10元得到剩下的量？为什么结果是原来的90%而不是10%？"
});
const corePartScaleText=(entries,context,fallback)=>{
  const key=context.sessionId+':'+context.index;
  return Object.hasOwn(entries,key)?entries[key]:fallback;
};

export function thinkingFeedback(task,model,record,context={}){
  // The grid observation describes only the current checked representation.
  // It stays outside the strict source-bound adapters and emits no MP label.
  if((task?.type!=='grid'&&!isEvidenceContext(context))||!latestSubmissionMatches(model,record))return null;
  const attempts=record.attempts;
  const crossCourse=crossCourseThinkingFeedback(task,model,record,context,attempts);
  if(crossCourse)return crossCourse;
  if(task?.type==='x-wideboard'){
    const signed=signedOrderBinding(task,context);
    if(signed){
      const proof=replaySignedOrderEvidence(task,model,context);
      if(!proof)return null;
      const removed=proof.recordedOperations.filter(e=>e.kind==='remove').length;
      const detail=[
        '三个负深度数值是题目提供的模拟数据，不是实测地点或地理深度，也不能证明学生自行生成了这些整数。',
        '原控件真实选择和撤选共 '+proof.recordedOperations.length+' 次，其中撤选 '+removed+' 次；按有符号整数大小核对了最终严格升序。',
        '数轴最终位置与模拟数值一致且从左到右严格递增；只观察最终位置，没有记录滑块每次移动的时间线。',
        '这些记录不能说明学生独立采用了哪种负数比较方法，也不能推断自由解释、理解或长期掌握。'
      ];
      if(attempts.length>1)detail.push('之前错误提交与最新订正均保留；本反馈只验证最新保存的完整作品。');
      if(record.support)detail.push('你曾打开可选引导或比较反馈。');
      return {title:'这次作品中的思考线索',
        observation:'这次实际选择的是 '+proof.selectedOrder.join(' < ')+'，卡片操作与最终数轴顺序符合有符号整数大小关系。',
        connection:signed.question,detail,method:null};
    }
    const source=positiveOrderBinding(task,context);
    if(!source)return null;
    const proof=replayPositiveOrderEvidence(task,model,context);
    if(!proof)return null;
    const removed=proof.recordedOperations.filter(e=>e.kind==='remove').length;
    const detail=[
      '原题的整数卡片由工具提供，不等同于学生独立构造这些整数。',
      '真实选择和撤选共 '+proof.recordedOperations.length+' 次，其中撤选 '+removed+' 次；记录逐项核对了整数的严格升序。',
      '最终数轴位置符合原数值范围及严格从左到右的顺序；没有记录每条滑块移动路径，局部放大也不是滑动历史。',
      '这些操作不证明学生使用了哪种数位比较策略、能够独立解释、已经理解或长期掌握。'
    ];
    if(attempts.length>1)detail.push('此前错误提交与后来订正仍分别保留；当前反馈只核对最新完整提交。');
    if(record.support)detail.push('你曾打开过可选引导或比较反馈。');
    return {title:'这次作品中的思考线索',
      observation:'本次实际选择的整数顺序是 '+proof.selectedOrder.join(' < ')+'；卡片操作和最终数轴位置与从小到大的数学关系一致。',
      connection:source.question,detail,method:null};
  }
  if(task?.type==='x-m28-compare'){
    const source=compareBinding(task,context);if(!source)return null;
    const proof=replayCompareEvidence(task,model);if(!proof)return null;
    const c=proof.construction;
    const detail=[
      '物体长度与图示由工具给定；这里只核对原记录中的起点对齐、选择、纸条记录与排序操作。',
      ...c.objects.map(x=>`${x.name}：图示长度 ${x.length}（题目给定）。`),
      ...(proof.mode==='indirect'?
        [`你实际点击记录了 ${c.recordedItems.length} 个物体的长度；这不等于亲手测量。`]:
        ['本次记录中有起点对齐的实际操作，最后从共同零点比较。']),
      ...(proof.mode==='order'?
        [`当前从短到长排序的原物体编号：${c.orderedIndices.map(x=>x+1).join('、')}。`]:
        [`最后的选择是“${c.choiceHistory.at(-1).value}”；先前的真实选择仍在历史中。`]),
      ...c.questions.map(q=>`“${q.label}”这次填写“${q.raw}”，与给定长度关系一致。`),
      '这里不评定实物尺量、独立证明传递性、自由解释或长期掌握。'
    ];
    if(c.firstWrongChoices.length)detail.push('原历史中的错误选择与之后的纠正都保留了。');
    if(c.clearedOrders.length)detail.push('曾清空的排序与重新排列过程仍保留。');
    if(proof.historyAtCapacity)detail.push('操作历史达到保存上限；未补造之后的操作。');
    if(attempts.length>1)detail.push('此前提交仍保留；这里只描述与当前作品一致的最新提交。');
    if(record.support)detail.push('你曾查看提示或比较反馈。');
    return{title:'这次作品中的思考线索',
      observation:proof.mode==='indirect'?'当前纸条记录与最后比较符合题面长度关系。':
        proof.mode==='order'?'当前排列与题面给出的长短顺序一致。':
        '本轮起点对齐与最后选择符合题面给出的长度关系。',
      connection:source.question,detail,method:null};
  }
  if(task?.type==='x-m28-plot'){
    const source=plotBinding(task,context);if(!source)return null;
    const proof=replayPlotEvidence(task,model);if(!proof)return null;
    const c=proof.construction;
    const detail=[
      '图中的物体和尺子刻度由工具给定；这里只核对这份作品里实际保存的读数和放点操作。',
      ...c.bins.map(bin=>`${bin.length.text} ${c.unit}：放了 ${bin.marks} 个点，对应 ${bin.frequency} 条测量记录。`),
      ...c.questions.map(q=>`当前“${q.label}”填写“${q.raw}”，按本题刻度核算为 ${q.expected.text}。`),
      '不同物体可能有相同长度；每条记录仍各占一个点。最早的有效数字记录和错误后修正仍在原操作历史中。',
      '这里不评定真实尺量、独立取整思路或自由解释。'
    ];
    if(c.hadOriginalBad)detail.push('原历史中曾保留错误读数；纠正没有抹掉首次读数或错误记录。');
    if(proof.issue)detail.push('末尾提示按原模型保留；这里只描述已通过严格重放的完整作品。');
    if(proof.historyAtCapacity)detail.push('操作历史已达到保存上限；这里不补造超出上限后的操作。');
    if(attempts.length>1)detail.push('此前提交保持原样，这里只描述与当前作品完全一致的最新提交。');
    if(record.support)detail.push('你曾查看提示或比较反馈。');
    return{title:'这次作品中的思考线索',observation:'每条测量读数已对应点图刻度；重复长度、刻度频数与当前读图答案一致。',
      connection:source.question,detail,method:null};
  }
  if(task?.type==='x-m28-convert'){
    const source=convertBinding(task,context);if(!source)return null;
    const proof=replayConvertEvidence(task,model);if(!proof)return null;
    const approximate=source.kind==='given-approximation';
    const detail=proof.rows.map(row=>{
      const relation=approximate?`按本题给定的近似关系，${row.source} 约为 ${row.expected} ${row.unit}。`:
        `${row.source} 与 ${row.expected} ${row.unit} 表示同一个量。`;
      return relation+`你在这一行保存的是“${row.raw}” ${row.unit}。`;
    });
    for(const q of proof.currentQuestions)detail.push(`当前“${q.label}”填写“${q.display}”。`);
    detail.push(`第一次成功保存的整组填写（${proof.firstSave.values.map(raw=>'“'+raw+'”').join('、')}）仍保留。`,
      '工具为每一行画出两条数量条；这里核对整组保存值和当前追问填写。换算步骤和自由解释没有在这里评定。');
    if(proof.issue)detail.push('末尾的填写提示与之前有效保存的整组记录都保留了。');
    if(proof.historyAtCapacity)detail.push('操作记录已到保存上限；这里只核对已经保留的记录。');
    if(attempts.length>1)detail.push('此前提交原样保留。这里描述的是与当前完整作品一致的最新提交。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    return {title:'这次作品中的思考线索',observation:approximate?'当前整组保存值符合这道题给出的近似换算关系。':
      '当前整组保存值与题目中的每个量精确对应。',connection:measurementCoreReflection(context,source.question),detail,method:null};
  }
  if(task?.type==='x-m28-scale'){
    const source=scaleBinding(task,context);if(!source)return null;
    const proof=replayScaleEvidence(task,model);if(!proof)return null;
    const c=proof.construction,i=c.instrument,detail=[
      '这幅仪器图或数字显示由工具给定；这里核对这份作品中实际保存的读数和单位。',
      `实际保存的读数原文“${c.record.raw}”、单位“${c.record.unit}”，与题图给定的量精确对应。`
    ];
    if(i.shape==='digital')detail.push(`工具显示 ${i.display}，分别表示分和秒；按每分60秒，这个显示对应 ${task.value} 秒。`);
    else{
      const position={dial:'指针',jug:'液面',thermo:'液面',ruler:'终点'}[i.kind];
      detail.push(`题图中相邻标记是 ${i.lowerLabel.text} 与 ${i.upperLabel.text} ${i.unit}，给定${position}位于这段间隔的 ${i.fractionBetweenLabels.text} 处。`);
      if(i.kind==='ruler')detail.push(`这把图示尺每厘米分成 ${i.minorIntervalsPerMajor.text} 小格，每格表示 ${i.minorStep.text} cm；这些刻度是工具提供的。`);
    }
    for(const q of c.currentQuestions)detail.push(`当前“${q.label}”填写“${q.raw}”，与 ${task.value} ${q.sourceUnit} 表示同一段长度；这里只核对当前填写，没有记录它的填写时刻或独立换算步骤。`);
    detail.push(`第一次有限数字保存的原文“${c.firstMeasure.raw}”仍保留；之后的纠正没有替换它。`,
      '保存读数的记录不能说明你用了哪种求中点、数分度或换算方法；真实测量与自由解释也没有在这里评定。');
    if(proof.issue)detail.push('末尾仍保留工具的真实提示；先前有效保存与后来未成功保存的请求都在原记录中。');
    if(proof.historyAtCapacity)detail.push('操作记录已到保存上限；这里只核对已经保留的读数，不补记之后未保存的动作。');
    if(attempts.length>1)detail.push('此前提交原样保留，这里只描述与当前完整作品一致的最新提交。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    return{title:'这次作品中的思考线索',observation:'当前保存的读数和单位，与工具给定的刻度位置或数字显示精确对应。',connection:measurementCoreReflection(context,source.question),detail,method:null};
  }
  if(task?.type==='x-m28-balance'){
    const source=balanceBinding(task,context);if(!source)return null;
    const proof=replayBalanceEvidence(task,model);if(!proof)return null;
    const c=proof.construction,detail=[];let observation;
    if(c.mode==='compare'){
      const left=c.left.name,right=c.right.name,relationship=c.relation==='equal'?`“${left}”与“${right}”一样重。`:
        c.relation==='left'?`“${left}”比“${right}”重。`:`“${right}”比“${left}”重。`;
      observation='使用天平控件后，这次选择与当前模拟场景的轻重关系对应。';
      detail.push('天平的倾斜或平衡由工具按原题模拟；图中没有显示物体的质量读数，外形大小也不表示质量。',
        relationship,`这次先使用天平控件，再选择“${c.choice.label}”；最早选择“${c.firstChoice.label}”的原记录仍保留。`);
      for(const q of c.currentQuestions){const sourceQuestion=task.questions.find(x=>x.label===q.label),label=sourceQuestion.options.find(x=>String(x[0])===q.raw)[1];
        detail.push(`当前“${q.label}”选择“${label}”，与这份作品中的关系对应；这里只有当前字段，没有记录它填写的时刻。`);}
    }else{
      observation='当前保留的砝码达到模拟平衡，保存的数字与单位和这些加数的精确和一致。';
      detail.push('工具显示已选择的砝码加数与单位，并模拟天平位置；这里核对这份作品的选择、平衡与保存记录。',
        `当前保留的加数为 ${c.weights.map(w=>w.amount).join(' + ')} = ${c.sum.text} ${c.unit}。`,
        `实际保存的数量原文“${c.record.raw}”、单位“${c.record.unit}”，与当前砝码的合计精确一致。`,
        `最早有限数字保存的原文“${c.firstMeasure.raw}”仍在记录中；它可能早于平衡，这里没有把它改写成首次平衡读数。`);
      if(proof.removals.length)detail.push('原记录中的移除请求仍保留；真正改变砝码后，需要重新保存数量和单位。');
      if(proof.weights.some(w=>w.ignoredAtWeightLimit))detail.push('砝码达到30块后没有再加入的请求仍保留，没有把这次点击算成新增砝码。');
    }
    if(proof.issue)detail.push('作品末尾仍保留工具的真实提示；先前有效保存与后来未成功保存的请求都在原记录中。');
    if(proof.historyAtCapacity)detail.push('操作记录已到保存上限；这里只核对已经保留的作品，不补记之后未保存的动作。');
    if(attempts.length>1)detail.push('此前提交原样保留，这里只描述与当前完整作品一致的最新提交。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    return{title:'这次作品中的思考线索',observation,connection:source.question,detail,method:null};
  }
  if(task?.type==='x-m28-ruler'){
    const source=rulerBinding(task,context);if(!source)return null;
    const proof=replayRulerEvidence(task,model);if(!proof)return null;
    const c=proof.construction,detail=[
      '物体长度、参照段和尺刻度由工具绘制；这里核对当前零点位置与有效保存的读数、单位。',
      `零刻度已对齐物体起点；保存的读数原文是“${c.record.raw}”，单位是“${c.record.unit}”，与本题要求的读数精确一致。`,
      `这份作品第一次实际保存的读数原文“${c.firstMeasure.raw}”仍保留；这里描述最后有效保存的这份作品。`
    ];
    if(c.readingRule==='nearest-whole-source-unit')detail.push(`图中给定长度为 ${task.actual} ${c.unit}；按本题要求取最近的整单位，保存的读数为 ${c.expectedReading.text} ${c.unit}。`);
    if(c.selectedToolLabel)detail.push(`当前选择“${c.selectedToolLabel}”，与这道题给出的工具要求对应；该工具选择后的读数已经保存。`);
    if(c.estimation)detail.push(`首次留下的有效估计原文“${c.estimation.rawPrediction}”仍保留；当前填写的差 ${c.estimation.rawError}，与该估计和读数相差 ${c.estimation.differenceFromReading.text} ${c.unit} 精确对应。`);
    if(proof.issue)detail.push('作品末尾仍保留工具的提示；先前有效保存和之后的失败请求都在原记录中。');
    if(proof.historyAtCapacity)detail.push('这份作品的操作记录已到保存上限；这里只核对已经保留的尺位置与保存读数。');
    if(attempts.length>1)detail.push('此前提交原样保留，这里只描述与当前完整作品一致的最新提交。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    return{title:'这次作品中的思考线索',observation:'零刻度已对齐，当前保存的读数与单位符合这道模拟尺题目的要求。',
      connection:source.question,detail,method:null};
  }
  if(task?.type==='x-m28-refine'){
    const source=unitrefineBinding(task,context);if(!source)return null;
    const proof=replayUnitrefineEvidence(task,model);if(!proof)return null;
    const c=proof.construction,detail=[
      '图上的单位大小、连续排放、完整单位数和余量由工具提供；这里核对当前两份有效保存记录。',
      ...c.runs.map(r=>`使用“${r.label}”（大小 ${r.size}）的保存记录为 ${r.count} 个完整单位：${r.count} × ${r.size} + ${r.remainder} = ${c.total}。`),
      `当前选择的单位是“${c.current.label}”，完整单位数为 ${c.current.count}，余量为 ${c.current.remainder}；本次填写的数量与完整单位数精确相等。`,
      '每种单位第一次记录的原文和已有操作记录仍保留；这里核对当前两份有效保存，没有替换最早的原文。'
    ];
    if(proof.issue)detail.push('作品末尾仍保留工具的提示；这里没有把失败请求当作新放入的单位或新保存。');
    if(proof.historyAtCapacity)detail.push('这份作品的操作记录已到可保存的上限；这里只核对已经保留的两份保存。');
    if(attempts.length>1)detail.push('此前提交原样保留，这里只描述与当前完整模型一致的最新提交。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    return{title:'这次作品中的思考线索',observation:'已核对两种单位的有效保存：完整单位所占数量加上余量，都等于同一个总量。',
      connection:'同一个总量，换一种大小的单位后，完整单位数和余量怎样对应？',detail,method:null};
  }
  if(task?.type==='x-m28-units'){
    const source=unitcoverBinding(task,context);if(!source)return null;
    const proof=replayUnitcoverEvidence(task,model);if(!proof)return null;
    const c=proof.construction,detail=[
      '图上的网格、每块长度和“已放”块数由工具提供；这里描述当前摆放和保存的记录。',
      `当前 ${c.count} 个“${c.unit}”各占 ${c.size} 个小格，首尾相接，正好覆盖 ${c.length} 个小格；每个小格只盖一次。`,
      `保存的数量原文是“${c.saved.measure}”，单位是“${c.saved.unit}”；它们与当前摆放表示的数量和单位精确一致。`,
      `这份作品最早保留的数字记录是“${c.firstMeasure.raw}”；这里核对当前保存的记录，没有替换最早的原文。`
    ];
    if(proof.removals.length||proof.clears.length)detail.push('取回和清空的操作记录仍保留；这里描述最后保存的覆盖。');
    if(proof.historyAtCapacity)detail.push('这份作品的操作记录已到可保存的上限；这里只描述已经保存的这份作品。');
    if(attempts.length>1)detail.push('此前提交原样保留，这里只描述与当前完整模型一致的最新提交。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    return{title:'这次作品中的思考线索',observation:`当前 ${c.count} 个相同长度的“${c.unit}”正好覆盖这段长度，保存的数量和单位也与当前摆放一致。`,
      connection:'每块一样长时，怎样检查起点、终点和中间都刚好接上？',detail,method:null};
  }
  if(task?.type==='x-m28-vessels'){
    const source=vesselsBinding(task,context);if(!source)return null;
    const proof=replayVesselsEvidence(task,model,context);if(!proof)return null;
    const c=proof.construction,detail=[
      '容量和量杯大小由屏幕工具给定；这里只核对真实点击倒入、装满确认与当前排序，不推断实物测量或独立选策略。',
      ...c.measurements.map(m=>`第 ${m.container+1} 个容器：实际用同一种“${m.unit}”（每次 ${m.unitAmount}）成功倒入 ${m.count} 次，${m.count} × ${m.unitAmount} = ${m.capacity}，之后才确认装满。`)
    ];
    if(proof.mode==='order')detail.push(`全部容器确认装满后，本次保留的从小到大排列是第 ${c.retainedOrder.map(i=>i+1).join('、')} 个容器。`);
    else detail.push(`题目规定的量杯实际倒入次数与当前填写的“${c.questions[0].raw}”精确相符。`);
    if(c.overflows.length)detail.push(`保留 ${c.overflows.length} 次装不下的请求；没有将失败倒入计入容量。`);
    if(c.clears.length)detail.push(`保留 ${c.clears.length} 次清空与重新排列，未抹去原操作。`);
    if(proof.historyAtCapacity)detail.push('原操作记录已到保存上限；未补造后续动作。');
    if(attempts.length>1)detail.push('较早的错误与提交保留；这里只描述当前最新提交。');
    if(record.support)detail.push('你曾查看提示或比较反馈。');
    return{title:'这次作品中的思考线索',
      observation:proof.mode==='order'?'每个容器都有重复倒入和装满确认，随后按容量排序。':'按题目要求的单位实际逐次倒入，次数与当前填写相符。',
      connection:source.question,detail,method:null};
  }
  if(task?.type==='x-m31-fill'){
    const source=cupfillBinding(task,context);if(!source)return null;
    const proof=replayCupfillEvidence(task,model,context);if(!proof)return null;
    const c=proof.construction,detail=[
      '容器容量、目标水量与量杯大小由屏幕题目给定；这里只核对实际点击倒杯、保存的数字与单位，不代表实物测量、自选策略或通用掌握。',
      ...c.runs.map(run=>`实际选择“${run.unit}”（每杯 ${run.unitAmount} ${c.unit}），成功倒入 ${run.count} 次：${run.count} × ${run.unitAmount} = ${run.goal} ${c.unit}；之后才保存“${run.fields.count}”杯、“${run.fields.amount}”${run.fields.unit}。`)
    ];
    if(c.comparison){
      const small=c.runs.find(x=>x.unit===c.comparison.smallerCup);
      const large=c.runs.find(x=>x.unit===c.comparison.largerCup);
      if(c.comparison.largerCupUsesFewer&&small&&large)
        detail.push(`同一目标 ${c.goal} ${c.unit}，较大杯 ${large.unitAmount} ${c.unit} 倒 ${large.count} 次，较小杯 ${small.unitAmount} ${c.unit} 倒 ${small.count} 次；杯数减少而总量不变。`);
    }
    if(proof.failures.length)detail.push(`原历史保留了 ${proof.failures.length} 次不成功的操作或记录请求，纠正后才形成当前记录。`);
    if(proof.overflows.length)detail.push(`有 ${proof.overflows.length} 次超过容器容量的倒杯请求，没有把这些失败请求算进水量。`);
    if(c.firstRecorded?.record)detail.push(`第一次保存请求中的杯数原文为“${c.firstRecorded.record.count}”，没有替换成后来的数字。`);
    if(attempts.length>1)detail.push('之前的提交仍保留；这里只核对当前作品与最新一次完整提交。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    return{title:'这次作品中的思考线索',
      observation:c.runs.length>1?'同一个壶的两次量杯测量都完整记录：杯越大，需要的整杯次数越少，但总水量相同。':'实际倒入次数与每杯容量、目标水量及记录的单位一致。',
      connection:source.question,detail,method:null};
  }
  if(task?.type==='x-multable'){
    const source=multableBinding(task,context);if(!source)return null;
    const proof=replayMultableEvidence(task,model);if(!proof)return null;
    const c=proof.construction,detail=[
      '列位、计数片和写法由工具给定；这里核对已记录的十换一、进位与部分积，不据此评价独立排版、文字解释或通用算法掌握。',
      `当前重建的作品里有 ${c.trades.length} 次十换一：每次少十个这一位的单位、多一个相邻高位的单位，表示的数量保持不变。`,
      `这份模型最早保留的估计是“${c.firstEstimate.raw}”；当前这段按题目给定的近似数核对 ${c.estimate.estimatedMultiplicand} × ${c.estimate.multiplier} = ${c.estimate.product}，没有替换最早的填写。`
    ];
    for(const row of c.rows)detail.push(`第 ${row.row+1} 行：${c.multiplicand} × ${row.multiplierDigit} × ${row.rowScale} = ${row.value}；这里的 ${row.rowScale} 表示这一行的位值，填写的部分积是“${row.rawValue}”。`);
    detail.push(`当前填写的结果“${proof.submittedAnswer.raw}”与这些部分积的合计相符；这里只核对填写的量，没有把它算作另一个独立的加法过程。`);
    if(proof.resets.length)detail.push(`历史里保留了 ${proof.resets.length} 次重新开始板面的动作和最早估计；这里的换十、进位与部分积只描述最后重新建成的作品。`);
    if(proof.historyAtCapacity)detail.push('这份作品的操作记录已到可保存的上限；这里只描述已经保存的这份作品。');
    if(attempts.length>1)detail.push('此前提交原样保留，这里只描述与当前完整模型一致的最新提交。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    return{title:'这次作品中的思考线索',observation:`当前作品的十换一、逐列进位与 ${c.rows.length} 行部分积相符，各行的位值和当前结果也对应。`,
      connection:remainingLegacyCoreReflection(context,c.rows.length>1?'把十个这一位的单位换成一个相邻高位的单位时，数量为什么不变？第二行乘的是几份一，还是几份十？':'把十个这一位的单位换成一个相邻高位的单位时，数量为什么不变？'),detail,method:null};
  }
  if(task?.type==='x-m31-cubes'){
    const source=cubeFractionBinding(task,context);if(!source)return null;
    const proof=replayCubeFractionEvidence(task,model);if(!proof)return null;
    const c=proof.construction,square=proof.squareUnit,cubic=proof.cubicUnit;
    const detail=[
      '网格、尺寸和小块边长由工具给定；这里核对已记录的填入、取回和保存量，不据此评价独立乘法过程、空间想象、文字解释或实际测量。',
      `当前每层 ${c.perLayer} 块，共 ${c.layers} 层：${c.perLayer} × ${c.layers} = ${c.total} 块。`,
      `每小块边长 ${c.edge.text} ${proof.unit}，三个方向相乘得到 ${c.oneCube.text} ${cubic}；${c.total} 块合计 ${c.volume.text} ${cubic}。`,
      `底面积 ${c.base.text} ${square}，高 ${c.dimensions[2].text} ${proof.unit}；底面积与高相乘也对应 ${c.baseTimesHeight.text} ${cubic}。`,
      `你曾打开各层；当前${c.currentlySpread?'各层仍展开':'各层已合起'}，保存过的块数和大小分别保留。`,
      `本次填写的“小块加起来的体积”是“${model.volume}”，“按长宽高算出的体积”是“${model.product}”，单位是 ${model.unit}；这里只核对当前填写，没有把它们算作两条独立乘法过程。`
    ];
    if(c.failedPlans)detail.push(`本轮保留了 ${c.failedPlans} 次块数保存未通过的请求；第一次填写是每层“${c.first.plan.perLayer}”、层数“${c.first.plan.layers}”、总块数“${c.first.plan.total}”，没有改写成后来的结果。`);
    if(c.failedParts)detail.push(`本轮保留了 ${c.failedParts} 次大小保存未通过的请求；第一次填写是小块体积“${c.first.part.oneCube}”、底面积“${c.first.part.base}”。`);
    const removed=proof.events.filter(e=>e.outcome==='cell-removed').length;
    if(removed)detail.push(`历史保留了 ${removed} 次实际取回；之后的块数和大小经过重新保存。`);
    if(c.emptyRemovals)detail.push(`还有 ${c.emptyRemovals} 次在空盒子上请求取回；这些请求没有拿走任何小块。`);
    if(proof.historyAtCapacity)detail.push('本轮保留的操作记录已达原上限；这里只核对已经保存的历史，不把后续未记录的点击补成操作。');
    if(attempts.length>1)detail.push('此前提交原样保留，这里只描述与当前完整模型一致的最新提交。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    return{title:'这次作品中的思考线索',observation:`当前盒子保留了 ${c.total} 个小立方体，逐块身份与分层块数相符，保存的块数和体积记录也对应。`,
      connection:'如果小块的边长再分成更多份，一小块的体积、每层块数和总块数会怎样一起变化？',detail,method:null};
  }
  if(task?.type==='x-m33-coins'||task?.type==='x-m33-cart'){
    const source=moneyBinding(task,context);if(!source)return null;
    const proof=replayMoneyEvidence(task,model);if(!proof)return null;
    const c=proof.construction,unit=proof.minorUnit;
    const detail=['合计和余款由工具显示；这里核对本次记录的摆放或选择与当前提交，不据此评价独立心算、文字解释、真实付款或长期掌握。'];
    if(attempts.slice(0,-1).some(a=>replayMoneyEvidence(task,a.value)===null))
      detail.unshift('此前的提交原样保留，下面只描述本次重新检查的作品。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    let observation;
    if(proof.kind==='coins'){
      observation=`你保存了 ${c.distinctAccepted} 种不同的合格摆法，每种合计 ${c.targetMinorUnits} ${unit}。下面按当时保存的面值和枚数核对。`;
      // A later clear or failed save need not invalidate earlier qualifying
      // saved compositions. Never describe the current table as that proof.
      for(const savedIndex of c.acceptedSavedIndices){
        const s=c.saves.find(entry=>entry.savedIndex===savedIndex&&entry.qualifies);
        detail.push(`第 ${savedIndex+1} 次保存：${s.terms.map(term=>`${term.count} × ${term.minorUnits}`).join(' + ')} = ${s.totalMinorUnits} ${unit}，共 ${s.coinCount} 枚（或张）。`);
      }
      if(task.mustCounts?.length)detail.push(`题目指定的面额数量也已核对：${task.mustCounts.map(([i,count])=>`${task.denoms[i].label} ${count} 枚（或张）`).join('、')}。`);
      if(c.minimum)detail.push(`这次合格摆法用了 ${c.minimum.coins} 枚；核对器用整数面值检验了最少枚数。这不表示记录里包含你独立证明“不能更少”的过程。`);
      const wrong=c.saves.filter(s=>!s.amountMatches).length,limited=c.saves.filter(s=>!s.stored).length;
      if(wrong)detail.push(`历史保留了 ${wrong} 次金额尚未对上的保存请求及原填写，没有把这些请求算作合格摆法。`);
      if(limited)detail.push(`还有 ${limited} 次保存请求发生在已保存 12 次之后；请求仍在历史里，没有新增保存的摆法。`);
      const capped=proof.events.filter(e=>e.reason==='per-denomination-capacity').length;
      if(capped)detail.push(`历史保留了 ${capped} 次某一面额已达 50 枚后的放入请求；这些请求没有增加枚数。`);
      detail.push(`当前桌面是 ${c.current.coinCount} 枚（或张），工具合计 ${c.current.totalMinorUnits} ${unit}；这与此前保存的摆法分别记录。`);
      if(proof.issue)detail.push('当前保存提示仍在，之前合格的保存记录没有被改写。');
      if(c.relation){const r=c.relation;
        detail.push(r.role==='change'?`题目给定付款 ${r.paid} ${unit}、价格 ${r.price} ${unit}；已保存的 ${r.resultMinorUnits} ${unit} 对应两者之差。`:
          `题目给定价格 ${r.price} ${unit}、已有 ${r.held} ${unit}；已保存的 ${r.resultMinorUnits} ${unit} 对应还差的数量。`);
      }
    }else{
      observation=`你选择了 ${c.items.length} 件商品：${c.items.map(item=>item.name).join('、')}。工具合计 ${c.totalMinorUnits} ${unit}，本次选择记录与这些价格相符。`;
      detail.push(`所选价格按题目中的商品逐项对应：${c.items.map(item=>item.minorUnits).join(' + ')} = ${c.totalMinorUnits} ${unit}。`);
      if(c.requiredItems.length)detail.push('题目要求的商品都在当前篮子里。');
      if(c.budget)detail.push(`当前选择不少于 ${c.minimumItems} 件，合计 ${c.totalMinorUnits} ${unit} 不超过预算 ${c.budget.minorUnits} ${unit}。工具显示余下 ${c.budget.remainingMinorUnits} ${unit}；这条显示不作为一次独立的余款作答。`);
      if(c.payment)detail.push(`题目给定付款 ${c.payment.minorUnits} ${unit}，与当前所选总价之差为 ${c.payment.changeMinorUnits} ${unit}。这是按题意核对的数量关系，没有额外记为一次付款操作。`);
    }
    const clears=proof.events.filter(e=>e.action==='m33-clear').length;
    if(clears)detail.push(`本轮历史保留了 ${clears} 次${proof.kind==='coins'?'重新摆':'重新选'}及前后的数量，旧提交没有删除。`);
    for(const answer of proof.answers){
      const option=answer.kind==='choice'?task.questions[answer.index].options.find(([value])=>value===answer.raw):null;
      const displayed=option?option[1]:answer.raw;
      detail.push(`本次提交的“${answer.label}”是“${displayed}”，与这次记录及题目中的数量关系相符；输入修改的具体时序没有单独记录。`);
    }
    return {title:'这次作品中的思考线索',observation,
      connection:remainingLegacyCoreReflection(context,proof.kind==='coins'?'如果换一组面值或枚数，怎样说明合计仍相同，或者已经改变？':'如果拿出或换进一件商品，哪些金额会改变？怎样根据当前选择说明？'),detail,method:null};
  }
  if(task?.type==='x-orderlab'){
    const source=orderBinding(task,context);if(!source)return null;
    const proof=replayOrderEvidence(task,model);if(!proof)return null;
    const result=proof.built.value[1]==='1'?proof.built.value[0]:proof.built.value.join('/');
    const detail=['这里只核对当前运算树中每一小块的依赖、亲手合成的精确量和本次结果；没有自动评价心算方法、自由解释、故事理解或长期掌握。'];
    if(attempts.slice(0,-1).some(a=>replayOrderEvidence(task,a.value)===null))detail.unshift('你修改后又试了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    if(proof.failedRequests.length)detail.push(`保留的记录中有 ${proof.failedRequests.length} 次未完成的请求；先选了还没准备好的部分、未成功的合成或摆树仍按原样保留，没有当成成功操作。`);
    if(proof.earlierInexactReductions.length)detail.push('旧构造中工具接受过的近似数仍保留；这次核对的是后来重新摆出并逐块精确完成的构造。');
    if(proof.constructions.some(e=>e.kind==='reset'))detail.push('重新做保留了原来的字段、操作与尝试；本轮每一块已经重新核对。');
    if(proof.pending&&!proof.pending.rawMatchesBuilt)detail.push('输入框中的文字与已摆出的关系精确对应，但没有把未点击摆出的文字当成另一轮操作。');
    if(proof.currentIssue)detail.push('末次请求的原提示仍保留；它没有改变已完成的运算树，这次检查核对的是当前完整作品。');
    return{title:'这次作品中的思考线索',observation:`你在当前关系中亲手合过 ${proof.effectiveSteps.length} 块；每块所需的部分先准备好，填写的量与原算式精确对应。最后得到 ${result}，与这次提交的结果一致。`,connection:'如果先换到另一块，它需要的量是否都已准备好？哪些小块互不依赖，哪些必须先后接起来？',detail,method:null};
  }
  if(task?.type==='x-directedjump'){
    const source=directedJumpBinding(task,context);
    if(!source)return null;
    const p=replayDirectedJumpEvidence(task,model,context);if(!p)return null;
    const steps=p.observableSuccessfulJumps.map((e,i)=>
      '第'+(i+1)+'跳：从'+e.from+(e.direction==='left'?'向左':'向右')+'走'+e.unitLength+'，到'+e.to+'。');
    const detail=[
      ...steps,
      '从'+p.start+'开始累加每段有向变化，最终到'+p.end+'。每段长度不等于终点读数。',
      '原历史没有完整记录撤销和改起点。不能复原的时序一律不生成严格反馈，也不补造历史。',
      '箭头和数轴由工具生成；不评价最初猜想正确性、徒手绘图、自由解释或长期掌握。'
    ];
    if(attempts.length>1)detail.push('此前Check快照仍保留；这里只描述最新一次真实提交。');
    if(record.support)detail.push('曾查看可选提示。');
    return {title:'这次作品中的思考线索',
      observation:'你实际保留了'+steps.length+'段有向跳跃，从'+p.start+'走到'+p.end+'，方向和长度与原题相符。',
      connection:remainingLegacyCoreReflection(context,source.question),detail,method:null};
  }
  if(task?.type==='x-a30-grid'){
    const tile=unitTileAreaBinding(task,context);
    if(tile){
      const p=replayUnitTileAreaEvidence(task,model,context);if(!p)return null;
      const detail=[
        '原来的方格和单位由工具提供；你实际点选了 '+p.selectedOrder.length+' 块方片，完整覆盖原图，每块占1平方厘米。',
        '你点击的方格编号依次为 '+p.selectedOrder.map(n=>n+1).join('、')+'；不重叠、不遗漏，对应 '+p.areaSquareCentimeters+' 平方厘米。',
        '这是原历史中可复核的点选和最新面积填写，并非你独立画出图形或证明通用面积公式。'
      ];
      if(p.toggles.length)detail.push('之前还有 '+p.toggles.length+' 次再次点格以取消选择的请求。');
      if(p.undos.length)detail.push('之前还有 '+p.undos.length+' 次撤销最后一格的请求。');
      if(p.clears.length)detail.push('之前还有 '+p.clears.length+' 次清空所有方片并重铺的请求。');
      if(attempts.length>1)detail.push('错误检查已保留在原学习记录中，这里只描述最新一次提交。');
      if(record.support)detail.push('曾查看可选提示。');
      return {title:'这次作品中的思考线索',
        observation:'你实际铺满 '+p.areaSquareCentimeters+' 块边长1厘米的方片，填写面积 '+p.areaSquareCentimeters+' 平方厘米。',
        connection:tile.question,detail,method:null};
    }
    const source=perimeterEdgeBinding(task,context);
    if(source){
      const p=replayPerimeterEdgeEvidence(task,model,context);if(!p)return null;
      const detail=[
        '原图、方格与可选边段由工具提供；这里只核对实际点击外边与最后填写，没有说成你自己画了边界或解释了计算方法。',
        '真实点击顺序（边段编号）为 '+p.chronologicalRequests.filter(e=>e.action==='edge').map(e=>e.index+1).join('、')+'。',
        '当前选中 '+p.selectedOrder.length+' 条外边直段，对应单位长度 '+p.runs.map(r=>r.length).join(' + ')+' = '+p.perimeter+' '+p.unit+'。',
        '每条长直段要按端点的实际格长计算，不能把段数当周长；内部接缝没有计入。',
        '旧操作、撤销和清空都保留，不等于你独立证明了周长公式、自由解释或长期掌握。'
      ];
      if(p.toggles.length)detail.push('历史中保留了 '+p.toggles.length+' 次取消已点亮边段的请求。');
      if(p.undone.length)detail.push('历史中保留了 '+p.undone.length+' 次撤回最后选中边段的请求。');
      if(p.clears.length)detail.push('历史中保留了 '+p.clears.length+' 次清空全部边段并重走的请求。');
      if(p.answers.length)detail.push('对应原题附问：'+p.answers.map(a=>a.label+' = '+a.raw).join('；')+'；这不代替独立文字论证。');
      if(attempts.length>1)detail.push('之前的错误或正确检查快照仍按原 State-v2 保留；这里只描述最新一次完整提交。');
      if(record.support)detail.push('曾查看可选提示。');
      return {title:'这次作品中的思考线索',observation:'你实际巡检了 '+p.selectedOrder.length+' 条外边直段，依每段长度合计 '+p.perimeter+' '+p.unit+'；面积和外边是不同的量。',connection:measurementCoreReflection(context,source.question),detail,method:null};
    }
  }
  if(typeof task?.type==='string'&&task.type.startsWith('x-a30-')){
    const source=areaBinding(task,context);if(!source)return null;
    const proof=replayAreaEvidence(task,model);if(!proof)return null;
    const c=proof.construction,h=proof.history,detail=[];let observation,connection;
    if(proof.kind==='partition'||proof.kind==='design'){
      const pieces=c.rectangles.map(r=>`${r.width}×${r.height}=${r.area}`).join('，');
      observation=proof.kind==='partition'?`你实际放下了 ${c.rectangles.length} 块长方形：${pieces}。这些格位没有重叠或遗漏，合起来是 ${c.totalArea} ${c.unit}²，与这次填写的面积相符。`:
        `你实际放下的 ${c.rectangles.length} 块长方形组成一个 L 形。包围它的长方形是 ${c.shape.box.width}×${c.shape.box.height}，缺去一个角的 ${c.shape.removedCorner.width}×${c.shape.removedCorner.height}；当前外边一圈为 ${c.perimeter} ${c.unit}，内部的分界不计入这一圈。`;
      detail.push('这里只核对你实际放下的矩形、格位和当前数量；没有把工具显示的方格或边界计算说成你已经写出的独立推导。');
      if(proof.pending.unapplied)detail.push(`当前还有 ${proof.pending.corners.length} 个待放的角点；它们尚未形成新的矩形，不计入已经放好的部分。`);
      connection=proof.kind==='partition'?'如果换一种切法，怎样确认面积合计仍相同，且没有重叠或遗漏？':'转动或翻转这个 L 形后，哪些长度保持？怎样分清外边和内部的接缝？';
    }else if(proof.kind==='compare'){
      observation=`你实际摆出的两个长方形是 ${c.dimensions[0]}×${c.dimensions[1]} 和 ${c.dimensions[2]}×${c.dimensions[3]}。它们的面积分别是 ${c.areas.join('、')} cm²，周长分别是 ${c.perimeters.join('、')} cm，满足${c.condition==='area'?'面积相同而周长不同':'周长相同而面积不同'}的两个条件。`;
      detail.push('这里的尺寸来自最近实际摆出并保留的矩形；图和读数由工具显示，没有据此评价独立心算过程。');
      if(proof.pending.unapplied)detail.push('输入框还有未重新摆出的填写；这里只按已摆出的长和宽核对，没有把待应用输入当作新的精确边长。');
      connection='只知道面积或周长，能确定另一个量吗？试着用另一个具体长方形说明。';
    }else if(proof.kind==='pieces'){
      const terms=c.parts.map(p=>`${p.name} ${p.area}`).join('，');
      observation=`你实际记下了这些部分的面积：${terms}。${c.operation==='subtract'?`外框 ${c.outerArea} 减去这些角的合计 ${c.partsTotal}`:`各部分相加 ${c.parts.map(p=>p.area).join(' + ')}`} = ${c.area} ${c.unit}，与当前合计相符。`;
      detail.push('这些预切部分来自工具；这里只核对各部分身份、逐次记下的面积与当前合计，没有把预切图形说成你亲自完成了分割。');
      if(proof.pending.unapplied)detail.push('当前“这一块的面积”还有待应用的填写；尚未点击记下，不替代已经保留的各部分记录。');
      connection='怎样用每一部分在图上的位置解释相加或相减？如果重复算一块，会多算多少？';
    }else if(proof.kind==='stadium'){
      observation=`你选定的外边是上直边、下直边和两段半圆弧，内部接缝不计入周长。两个半圆合成一个圆，按题目给定 π≈3.14，外边约 ${c.displayPerimeter} ${c.unit}，长方形与两个半圆的面积合计约 ${c.displayArea} ${c.unit}²。`;
      detail.push('这里核对真实选择和指定近似值；预切部分与圆周拉直来自工具，不据此声称你自己切分或推导了圆的公式。');
      connection='内部接缝为什么不属于整个图形的外边？它对分块面积又有什么作用？';
    }else{
      observation=`你当前选中底面和四个侧面，没有把上盖计入。当前各面的面积是 ${c.faces.map(f=>`${f.name} ${f.area}`).join('，')}，合计 ${c.surface} ${c.unit}。`;
      detail.push('这里只核对所选面的身份、当前各面填写与合计；立体与展开图由工具提供，记录没有保存每个面积字段的唯一编辑时刻。');
      if(c.storedUnselected[0].raw!=='')detail.push('以前选过又取消的上盖仍保留原填写，但它没有计入当前盒子的表面积。');
      connection='如果加上盖子，表面积会增加哪一块？为什么这和盒子里面的体积不是同一个量？';
    }
    if(h.failedRequests.length)detail.push(`记录保留了 ${h.failedRequests.length} 次当时未达到条件的请求；这些错误与后来的纠正都没有删除，未改变的成功部分仍按实际保留值核对。`);
    if(h.approximateAccepted.length)detail.push('先前填写过与精确数量不完全相同的数；旧请求仍保留，这里只采用后来实际重新摆出或记下的精确数量。');
    if(h.clears.length||h.undone.length)detail.push('重新搭或撤回只改变当前作品，旧操作与首次记录仍保留；已撤去的矩形不计入当前面积。');
    if(attempts.length>1)detail.push('以前的检查快照仍保留；这里对应最新一次检查的完整作品。');
    detail.push('这里只描述本次可核对的构造关系，没有自动评价自由解释、独立证明或长期掌握。');
    if(record.support)detail.push('你打开过提示或比较反馈。');
    return {title:'这次作品中的思考线索',observation,connection:measurementCoreReflection(context,connection),detail,method:null};
  }
  if(task?.type==='x-graphpoints'){
    const source=proportionalGraphBinding(task,context);if(!source)return null;
    const proof=replayProportionalGraphEvidence(task,model,context);if(!proof)return null;
    const p=proof.construction;
    const detail=[
      '原题已经给出五组数对与千克/价格坐标轴；连线由工具自动显示，不是学生独立画线或完成一般正比例证明。',
      ...p.attempts.map(a=>'第 '+(a.index+1)+' 次真实放点请求（'+a.x+'，'+a.y+'）：'+
        (!a.placed?'超出原图允许范围，未成功放点':a.consistent?'所放位置满足价格=2×千克':'已放下但不符合本题的单位率')+'。'),
      ...p.unitSteps.map(s=>'从（'+s.from.join('，')+'）到（'+s.to.join('，')+'），横轴加'+s.dx+'千克，纵轴加'+s.dy+'元。'),
      '本次填写的单位率为2元/千克，零千克对应零元；均只按题给具体数对独立计算。'
    ];
    if(p.replacements.length)detail.push('同一个千克数重新放点 '+p.replacements.length+' 次，旧位置保留在操作历史里，当前图只显示最新位置。');
    if(p.invalidIndices.length)detail.push('原记录另有 '+p.invalidIndices.length+' 次超出范围的放点请求，没有把它们计作有效落点。');
    if(p.resets.length)detail.push('曾重新摆放 '+p.resets.length+' 次，原始首点尝试和旧操作没有被删除；反馈只描述目前的五个有效点。');
    if(attempts.length>1)detail.push('以前提交的检查单独保留；这里只核对最新完整作品。');
    if(record.support)detail.push('曾打开过提示或比较反馈。');
    detail.push('这不是自主发现函数、独立证明过原点、自由解释、迁移或长期掌握的测量。');
    return {title:'这次作品中的思考线索',
      observation:'本次真实放下的五个点与题给正比例数表一致；相邻每增加1千克，总价增加2元，已通过独立整数核对。',
      connection:ratioCoreReflection(context,source.question),detail,method:null};
  }
  if(task?.type==='x-r37-pair'){
    const source=ratioPairBinding(task,context);if(!source)return null;
    const proof=replayRatioPairEvidence(task,model,context);if(!proof)return null;
    const c=proof.construction;
    const direct=c.relation==='direct';
    const relation=direct?'两种数量的同倍关系':'两个数量的乘积恒定关系';
    const detail=[
      '以下关系只对应题目给出的模拟数量和本次真实保存的比较。工具画出的条形图不表示实物测量，也不证明独立选择了解题策略。',
      `原来两量是 ${c.base[0]} 与 ${c.base[1]}。${direct?'比较前项×原后项与后项×原前项是否相等。':'比较两个量的乘积是否与原来的乘积一致。'}`,
      ...c.comparisons.map((r,i)=>{
        const arithmetic=c.crossProducts[i],same=arithmetic.left===arithmetic.right;
        return `第 ${i+1} 次确实摆出 ${r.pair[0]} 和 ${r.pair[1]}，随后选择“${r.guess==='same'?'关系不变':'关系改变'}”，保存为${r.correct?'与题目关系一致':'与题目关系不一致'}。独立核算 ${arithmetic.left} ${same?'=':'≠'} ${arithmetic.right}。`;
      }),
      `最早保存的猜测为“${c.firstSave.guess==='same'?'保持一样':'已经改变'}”；本次共真正摆出 ${c.placements} 组，保存 ${c.comparisons.length} 次比较。`
    ];
    if(c.wrongSaveIndices.length)detail.push(`原记录保留 ${c.wrongSaveIndices.length} 次比较结论错误的操作，以及后来真实保存的纠正。`);
    if(attempts.length>1)detail.push('此前检查保留；这里只描述与当前完整作品一致的最新一次检查。');
    if(record.support)detail.push('你曾打开提示或比较反馈。');
    detail.push('没有记录你是否自己想到倍数或乘积方法，也不评定自由解释、实际计量或长期掌握。');
    return{title:'这次作品中的思考线索',
      observation:`实际摆出、选择并保存的数量关系，最后对应${relation}；已经按本题给定数值独立核算。`,
      connection:ratioCoreReflection(context,source.question),detail,method:null};
  }
  if(task?.type==='x-r37-share'){
    const source=ratioShareBinding(task,context);if(!source)return null;
    const proof=replayRatioShareEvidence(task,model,context);if(!proof)return null;
    const c=proof.construction,unit=task.unit||'个';
    const detail=[
      '题目给出总量和比；分配块大小由工具提供。这里只核对原控件分配事件及本次填写，不评价是否独立发现了解题方法。',
      '整个 '+c.total+' '+unit+' 按 '+c.parts.join(':')+' 分成 '+c.totalSlots+' 个同样大的小份；独立核算一份为 '+c.total+' ÷ '+c.totalSlots+' = '+c.partSize+' '+unit+'。',
      ...c.parts.map((n,i)=>task.labels[i]+'实际得到 '+c.counts[i]+' 份；'+n+' × '+c.partSize+' = '+c.amounts[i]+' '+unit+'，占整个 '+c.fractions[i].numerator+'/'+c.fractions[i].denominator+'。'),
      ...c.answers.map(a=>'你填写“'+a.label+'”为“'+a.raw+'”，与独立核算的 '+a.numerator+(a.denominator===1?'':'/'+a.denominator)+' 相同；填写顺序未单独记录。'),
      '原控件实际分配 '+c.assigned+' 次，撤回 '+c.removed+' 次，改分给另一人 '+c.reassigned+' 次；最终 '+c.totalSlots+' 份全部分完。'
    ];
    if(c.removed||c.reassigned)detail.push('历史保留了重新分配或取回的动作；它们本身不是已经提交的错误答案。');
    if(attempts.length>1)detail.push('此前实际检查的快照仍保留；这里只核对与最新完整提交相同的当前作品。');
    if(record.support)detail.push('你曾打开过提示或比较反馈。');
    detail.push('这里没有自动检查自由解释、独立策略、现实分物活动或长期掌握。');
    return{title:'这次作品中的思考线索',
      observation:'这次实际分配 '+c.totalSlots+' 个等份，份数符合 '+c.parts.join(':')+'；'+c.amounts.join(' + ')+' = '+c.total+' '+unit+'，当前提交已按给定总量独立核算。',
      connection:ratioCoreReflection(context,source.question),detail,method:null};
  }
  if(task?.type==='x-r37-steps'){
    const estimateSource=estimateStepsBinding(task,context);
    if(estimateSource){
      const proof=replayEstimateStepsEvidence(task,model,context);
      if(!proof)return null;
      const p=proof.construction;
      const detail=[
        '题卡已经给出了近似步骤；这里只核对实际保存的数字与最后的量级判断，不证明学生自主提出估算策略。',
        ...p.records.map((v,i)=>'第 '+(i+1)+' 次真实操作（第 '+(v.index+1)+' 步）保存“'+v.answer+'”；'+(v.correct?'与本步独立数学计算一致':'与本步数学计算不一致')+'。'),
        ...p.steps.map(v=>'步骤“'+v.originalLabel+'”：独立复核的数值为 '+v.quantity+'。'),
        '本题独立核算：'+p.reference+'。',
        '估算和精确结果的关系只在这道原题的给定数值下复核，不把接近当作一般准确性证明。',
        '末步真实选择了“'+p.terminalChoice+'”。题卡原有的步骤与选项不代表自由解释、通用数量级定理或长期掌握。'
      ];
      if(p.wrongStepIndices.length)detail.push('原始历史同时保留首次错误与真实更正。');
      if(attempts.length>1)detail.push('旧Check记录仍保留；这里只描述最新一致的提交。');
      if(record.support)detail.push('曾查看原有提示或比较反馈。');
      return{title:'这次作品中的思考线索',
        observation:'依原题的提示，实际保存了 '+p.steps.length+' 个估算数值并作出一次量级判断；已按两个独立来源的数学关系核验。',
        connection:estimateSource.question,detail,method:null};
    }
    const rateSource=unitRateStepsBinding(task,context);
    if(rateSource){
      const proof=replayUnitRateStepsEvidence(task,model,context);if(!proof)return null;
      const p=proof.construction;
      const detail=[
        '原来的题卡提供已知数量和步骤；这里只核对真实保存的每步输入，不证明学生独立发现了单位率或选择了策略。',
        ...p.records.map((v,i)=>'第 '+(i+1)+' 次实际操作（第 '+(v.index+1)+' 步）输入“'+v.answer+'”；'+(v.correct?'与独立计算一致':'与本题关系不一致')+'。'),
        ...p.steps.slice(0,2).map(s=>'第 '+(s.index+1)+' 步“'+s.originalLabel+'”：按给定数量独立计算为 '+s.quantity+' '+s.unit+'。'),
        '末步实际选择了“'+p.steps[2].choice+'”，按题目条件核对单位或零输入对应关系。',
        '没有评定自主提出步骤、自由解释、一般比例关系证明或长期掌握。'
      ];
      if(p.wrongStepIndices.length)detail.push('最初错误与其后的真实纠正都保存在原来的操作记录中。');
      if(attempts.length>1)detail.push('旧Check快照保留，本反馈仅对应最新完整提交。');
      if(record.support)detail.push('曾查看提示或比较反馈。');
      return {title:'这次作品中的思考线索',
        observation:'实际完成三个单位率步骤（包括最后的单位或零输入选择），原生操作与独立计算一致。',
        connection:ratioCoreReflection(context,rateSource.question),detail,method:null};
    }
    const source=ratioStepsBinding(task,context);
    if(!source){
      const pctSource=pctChangeBinding(task,context);
      if(!pctSource){
      const fractionSource=fractionPartsBinding(task,context);
      if(!fractionSource){
        const proportionalSource=proportionalStepsBinding(task,context);
        if(proportionalSource){
          const proof=replayProportionalStepsEvidence(task,model,context);
          if(!proof)return null;
          const p=proof.construction;
          const detail=[
            '题目给出了价格、数量或 y=3x 的关系和步骤卡；这里只核对实际输入，不证明学生自主选择函数或方法。',
            ...p.records.map((r,i)=>'第 '+(i+1)+' 次真实操作（第 '+(r.index+1)+' 步）输入“'+r.answer+'”；'+
              (r.correct?'符合独立有理数核算':'不符合独立有理数核算')+'。'),
            ...p.steps.map(s=>'第 '+(s.index+1)+' 步“'+s.originalLabel+'”：独立计算 '+s.quantity+' '+s.unit+'。'),
            '数量关系：'+p.equation+'。'
          ];
          if(p.wrongStepIndices.length)detail.push('原始步骤保留首次错误和实际纠正，不以正确输入覆盖旧错误。');
          if(attempts.length>1)detail.push('旧Check快照单独保留；本反馈只对应最新一致提交。');
          if(record.support)detail.push('曾查看提示或反馈。');
          detail.push('不自动评价自主策略、一般比例证明、单位解释或长期理解。');
          return {title:'这次作品中的思考线索',
            observation:'真实完成 '+p.completedSteps+' 个正比例数量步骤；原生记录与独立数学合同一致。',
            connection:ratioCoreReflection(context,proportionalSource.question),detail,method:null};
        }
        const conversionSource=unitConversionsBinding(task,context);
        if(conversionSource){
          const conversionProof=replayUnitConversionsEvidence(task,model,context);
          if(!conversionProof)return null;
          const p=conversionProof.construction;
          const detail=[
            '长度、2.5小时和2500立方厘米以及步骤卡均由题目提供；仅复核当前真实输入，不说明学生自主设计方法。',
            ...p.records.map((r,i)=>'第 '+(i+1)+' 次真实输入（第 '+(r.index+1)+' 步）“'+r.answer+'”；'+
              (r.correct?'符合独立的单位换算':'不符合本步的单位换算')+'。'),
            ...p.steps.map(v=>'第 '+(v.index+1)+' 步“'+v.originalLabel+'”：独立推导为 '+v.quantity+' '+v.unit+'。'),
            '单位关系：'+p.equation+'。'
          ];
          if(p.wrongStepIndices.length)detail.push('首次错误和随后纠正的步骤仍在原始历史中。');
          if(attempts.length>1)detail.push('旧Check快照另存；只描述最新一致的提交。');
          if(record.support)detail.push('曾使用提示或反馈。');
          detail.push('不自动评价自主策略、单位解释、实际测量或长期理解。');
          return {title:'这次作品中的思考线索',
            observation:'实际完成 '+p.completedSteps+' 个单位换算步骤，面积、时间或体积的量纲与有理数已独立核对；'+
              (p.wrongStepIndices.length?'原历史保留错误与纠正。':'原记录未见错误步骤。'),
            connection:measurementCoreReflection(context,conversionSource.question),detail,method:null};
        }
        const unitsSource=compoundUnitsBinding(task,context);
        if(unitsSource){
          const unitsProof=replayCompoundUnitsEvidence(task,model,context);
          if(!unitsProof)return null;
          const p=unitsProof.construction;
          const detail=[
            '已知距离、时间、质量、体积及原步骤由题目给出；这里只独立核对真实步骤事件和对应单位，不代表自行设计换算。',
            ...p.records.map((r,i)=>'第 '+(i+1)+' 次实际操作（第 '+(r.index+1)+' 步）输入“'+r.answer+'”；'+
              (r.correct?'符合独立的复合单位乘除核算':'与该步的单位或乘除核算不符')+'。'),
            ...p.steps.map(s=>'第 '+(s.index+1)+' 步“'+s.originalLabel+'”：独立计算为 '+s.quantity+' '+s.unit+'。'),
            '单位关系：'+p.equation+'。'
          ];
          if(p.wrongStepIndices.length)detail.push('原历史保留第一次错误和实际纠正，不以正确答案覆盖先前输入。');
          if(attempts.length>1)detail.push('此前Check的原快照仍单独保留；这里只观察最新一致的提交。');
          if(record.support)detail.push('曾使用过提示或反馈。');
          detail.push('不自动认定学生自选策略、解释单位的能力、实际测量或长期掌握。');
          return {title:'这次作品中的思考线索',
            observation:'实际完成 '+p.completedSteps+' 个速度或密度步骤，复合单位和乘除逆关系已独立核算；'+
              (p.wrongStepIndices.length?'先前错误与纠正均有原记录。':'本次没有保存错误步骤。'),
            connection:unitsSource.question,detail,method:null};
        }
        const notationSource=ratioNotationBinding(task,context);if(!notationSource)return null;
        const notationProof=replayRatioNotationEvidence(task,model,context);if(!notationProof)return null;
        const p=notationProof.construction;
        const detail=[
          '原始小数比或分数比、共同倍数与各步骤均由题卡提供；这里只复核真实逐步输入和最简整数比，不说明学生自行找到倍数。',
          ...p.records.map((r,i)=>'第 '+(i+1)+' 次真实步骤（第 '+(r.index+1)+' 步）输入“'+r.answer+'”；'+
            (r.correct?'符合原比同时乘相同倍数的独立有理数核算':'不符合该步共同倍数或整数比的核算')+'。'),
          ...p.steps.map(s=>'第 '+(s.index+1)+' 步“'+s.originalLabel+'”：独立数理核对为“'+s.quantity+'”。')
        ];
        if(p.wrongStepIndices.length)detail.push('原记录中保留了最初错误步骤及随后实际纠正，没有把正确答案冒充首次输入。');
        if(attempts.length>1)detail.push('历史的Check快照另行保留；这里只描述与最新提交完全一致的真实作品。');
        if(record.support)detail.push('曾打开过提示或比较反馈。');
        detail.push('最简整数比满足共同因数为1；不自动评定自选倍数、解释证明、口头推理或长期掌握。');
        return {title:'这次作品中的思考线索',
          observation:'真实完成 '+p.completedSteps+' 个等值比整数化步骤；共同乘数和最简整数比逐次独立核算，'+
            (p.wrongStepIndices.length?'最初错误与纠正可回看。':'本次记录无错误步骤。'),
          connection:fdpRatioCoreReflection(context,notationSource.question),detail,method:null};
      }
      const fractionProof=replayFractionPartsEvidence(task,model,context);if(!fractionProof)return null;
      const p=fractionProof.construction;
      const detail=[
        '原题条件与步骤卡由学习工具给出；这里只核对实际步骤事件，不证明学生独立发明算法或理解了数学解释。',
        ...p.records.map((r,i)=>'第 '+(i+1)+' 次操作（第 '+(r.index+1)+' 步）输入“'+r.answer+'”；'+
          (r.correct?'符合本题独立的单位、分子分母或比较核算':'不符合本题该步的单位、分数形式或比较')+'。'),
        ...p.steps.map(s=>'第 '+(s.index+1)+' 步“'+s.originalLabel+'”：按原条件核对为“'+s.quantity+
          '”（'+(s.kind==='rawfraction'?'保留未约分分子分母':s.kind==='simple'?'必须是最简分数':s.kind==='choice'?'实际选择比较结果':'按相同单位计算')+'）。')
      ];
      if(p.wrongStepIndices.length)detail.push('首次错误输入与后面的纠正操作都保留，没有把最终正确值当作第一次答案。');
      if(attempts.length>1)detail.push('旧Check原快照另行保留；这里只描述与最新实际提交一致的作品。');
      if(record.support)detail.push('曾打开过提示或比较反馈。');
      detail.push('没有自动核验学生自主策略、口头推理、实地测量或长期掌握。');
      return {title:'这次作品中的思考线索',
        observation:'真实完成 '+p.completedSteps+' 个部分与整体的步骤，'+corePartScaleText(FRACTION_PARTS_CORE_OBSERVATIONS,context,'逐项核对原题的步骤记录')+'；'+
          (p.wrongStepIndices.length?'此前错误和后续纠正均可核对。':'本次原记录未出现错误步骤。'),
        connection:corePartScaleText(FRACTION_PARTS_CORE_REFLECTIONS,context,fractionSource.question),detail,method:null};
      }
      const pctProof=replayPctChangeEvidence(task,model,context);if(!pctProof)return null;
      const p=pctProof.construction;
      const detail=[
        '原题的金额、折扣或利率与步骤卡由工具预设；这里仅独立核对当前真实输入和先后事件，不能推断学习者自创解题方法。',
        ...p.records.map((r,i)=>'第 '+(i+1)+' 次真实步骤输入（第 '+(r.index+1)+' 步）“'+r.answer+'”；'+(r.correct?'与本题独立比例算式相同':'与本题独立比例算式不同')+'。'),
        ...p.steps.map(s=>'第 '+(s.index+1)+' 步“'+s.label+'”：按原来的量与指定百分率独立核对为 '+s.quantity+'。')
      ];
      if(p.wrongStepIndices.length)detail.push('前面有错误步骤，后来重新输入才完成；原来的错误与第一次输入仍保留。');
      if(attempts.length>1)detail.push('以前检查的原快照另行保留；这里仅对应最新真实检查的完整作品。');
      if(record.support)detail.push('曾打开过提示或比较反馈。');
      detail.push('简单利息是按原本金算，不是逐年复利；没有记录独立策略、口头解释、实际金融活动或长期掌握。');
      return {title:'这次作品中的思考线索',
       observation:'实际完成 '+p.completedSteps+' 个百分变化或简单利息步骤，按原整体独立核算，'+
         (p.wrongStepIndices.length?'早先错误与纠正都有记录。':'本次没有记录错误步骤。'),
       connection:pctSource.question,detail,method:null};
    }
    const proof=replayRatioStepsEvidence(task,model,context);if(!proof)return null;
    const c=proof.construction;
    const detail=[
      '原图和逐步题卡由工具提供；这里只核对真实输入的步骤与本题已知比例尺和单位，不能推断学生自己提出了解法。',
      ...c.records.map((r,i)=>'第 '+(i+1)+' 次真实操作（第 '+(r.index+1)+' 步）：输入 '+r.answer+'；'+(r.correct?'独立单位换算一致':'不符合该步的长度或面积换算')+'。'),
      ...c.steps.map(s=>'第 '+(s.index+1)+' 步“'+s.originalLabel+'”：按独立换算核对为 '+s.quantity+'。')
    ];
    if(c.wrongStepIndices.length)detail.push('此前确有错误步骤及后来重新输入纠正，首次输入与全部记录仍保留。');
    if(attempts.length>1)detail.push('以前检查的原始快照单独保留；这里只描述最新真实提交的完整作品。');
    if(record.support)detail.push('曾打开过提示或比较反馈。');
    detail.push('没有自动评定自主构思、实地测量、自由解释或长期掌握。');
    return {title:'这次作品中的思考线索',
      observation:'实际完成 '+c.completedSteps+' 个步骤，'+(context.sessionId==='scaleMap37'?'按比例尺与长度单位换算核算；':'逐步用相同单位与面积倍数平方核算；')+
       (c.wrongStepIndices.length?'先前的错误与纠正仍保留。':'本次记录未发现错误步骤。'),
      connection:ratioCoreReflection(context,source.question),detail,method:null};
  }
  if(task?.type==='x-r37-shape'){
    const source=ratioShapeBinding(task,context);if(!source)return null;
    const proof=replayRatioShapeEvidence(task,model,context);if(!proof)return null;
    const c=proof.construction;
    const detail=[
      '原图和可选倍数由题目、工具提供；这里只核对实际选定的倍数、保存的两条边与本次填写，不推断学生独立证明了相似图形。',
      ...c.records.map((r,i)=>'第 '+(i+1)+' 次实际保存：倍数 '+r.factor+'，长 '+r.width+'、宽 '+r.height+'；按原边×倍数应为 '+r.expectedWidth+' 和 '+r.expectedHeight+'，对应面积 '+r.expectedArea+'、面积倍数 '+r.expectedAreaFactor+'；'+(r.correct?'两条边符合缩放':'至少有一条边不符合缩放')+'。'),
      ...c.answers.map(a=>'本次填写“'+a.label+'”为“'+a.raw+'”，按该原题数学关系核对为“'+a.expected+'”。'),
      '原面积 '+c.originalArea+'，最后保存的面积 '+c.scaledArea+'；两方向都乘 '+c.lastFactor+'，面积乘 '+c.areaFactor+'。'
    ];
    if(c.wrongSaveIndices.length)detail.push('以前有保存错误边长、后来真实纠正的操作，历史仍保留；未提交的编辑不冒称已经检查的错误答案。');
    if(attempts.length>1)detail.push('以前的检查快照仍保留；这里仅对应最新一次真实检查的完整作品。');
    if(record.support)detail.push('曾打开提示或比较反馈。');
    detail.push(Object.hasOwn(RATIO_CORE_REFLECTIONS,context.sessionId+':'+context.index)?'原题核对边长缩放及相应填写，没有评定对应角、独立证明、实际测量、自由解释或长期掌握。':'对应角不变只按原选择题核对；没有记录独立证明、实际测量、自由解释或长期掌握。');
    return {title:'这次作品中的思考线索',observation:'实际保存了 '+c.records.length+' 次长宽缩放；最后长 '+c.lastWidth+'、宽 '+c.lastHeight+'，两条边同乘 '+c.lastFactor+'，面积由 '+c.originalArea+' 变为 '+c.scaledArea+'，即 '+c.areaFactor+' 倍。',connection:ratioCoreReflection(context,source.question),detail,method:null};
  }
  if(task?.type==='x-t32-units'){
    const identity=timeIdentityCardsBinding(task,context);
    if(identity){
      const proof=replayTimeIdentityCardsEvidence(task,model,context);if(!proof)return null;
      const detail=[
        '原工具给出 '+proof.cards.length+' 张时刻牌，记录 '+proof.observedEvents.length+' 次真实选择或取消。',
        '按日内分钟独立核对：'+proof.cards.map(c=>c.label+' = '+String(c.hour24).padStart(2,'0')+':'+String(c.minute).padStart(2,'0')).join('；')+'。',
        '卡片由工具提供；这些记录不证明孩子独立推导换算、自由解释或长期掌握。'
      ];
      if(attempts.length>1)detail.push('此前的错误Check和后来的更正仍保留；这里仅审最新作品。');
      if(record.support)detail.push('曾查看可选提示。');
      return {title:'这次作品中的思考线索',
        observation:'你选齐了题目给出的时刻牌，最新填写与它们的上午、下午、正午及午夜身份相符。',
        connection:identity.question,detail,method:null};
    }
    const weekDay=weekDayCardsBinding(task,context);
    if(weekDay){
      const proof=replayWeekDayCardsEvidence(task,model,context);if(!proof)return null;
      const detail=[
        '原工具提供9张时间牌，其中8张是1周、1张是3天；实际记录 '+proof.observedEvents.length+' 次选择或取消，最后九张全部选中。',
        '独立数学核对：每张1周都按7天计，8 × 7 + 3 = '+proof.totalDays+' 天。取消和重选只按最终选中牌计数。',
        '原卡片与单位由工具提供；这些操作不证明孩子独立推导一周七天、自由解释、自己的换算方法或长期掌握。'
      ];
      if(attempts.length>1)detail.push('此前错误检查与后来的更正保留在原记录中；这里只核对最新一次正确检查的作品。');
      if(record.support)detail.push('此前查看过可选提示。');
      return {title:'这次作品中的思考线索',
        observation:'你选齐了8张1周和1张3天的原单位牌，当前答案59天与逐张归一化核对一致。',
        connection:weekDay.question,detail,method:null};
    }
    const source=timeUnitPartsBinding(task,context);if(!source)return null;
    const proof=replayTimeUnitPartsEvidence(task,model,context);if(!proof)return null;
    const detail=[
      '原工具提供每张时间牌的单位和长度；你亲自选择了 '+proof.sourceCards.map(x=>x.label).join('、')+'，最后全部选齐。',
      '独立按这些预置长度换算，共 '+proof.totalSeconds+' 秒；当前填写的结果分别为 '+proof.expectedAnswers.join('、')+'。',
      '共保留 '+proof.controlEvents.length+' 次真实原控件选择或取消。取消后重选留有记录，不重复计入最终总时长。',
      '这里只复核时间牌与当前答案，不证明独立口算、自己提出换算方法、自由解释或长期掌握。'
    ];
    if(attempts.length>1)detail.push('此前错误检查与后来的更正都在原记录里；这里只复核最新检查作品。');
    if(record.support)detail.push('此前查看过可选提示。');
    return {title:'这次作品中的思考线索',
      observation:'你选齐了题目给定的时间牌，当前填写的时长或整份余数与这些牌合计相符。',
      connection:source.question,detail,method:null};
  }
  if(task?.type==='x-t32-calendar'){
    const dateSource=calendarDateReadingBinding(task,context);
    if(dateSource){
      const p=replayCalendarDateReadingEvidence(task,model,context);if(!p)return null;
      const detail=[
       '原生控件记录了 '+p.observedDateClicks+' 次真实日期点击，当前选中 '+p.selectedDate+'；取消和重新选择按实际顺序保留。',
       '独立公历核对：'+p.selectedDate+' 是 '+p.weekdayLabel+'，月份日期为 '+p.dayOfMonth+'；这是日历关系的计算结果。',
       '日历格子与星期是工具提供的，不能从点击与填写推出你自己推导了星期、口头解释或长期掌握。'
      ];
      if(attempts.length>1)detail.push('之前的错误检查和更正仍留在原记录里；这里只验证最新提交。');
      if(record.support)detail.push('曾查看过可选提示。');
      return {title:'这次作品中的思考线索',
        observation:'你在原生日历上选中了 '+p.selectedDate+'，当前答案与这一天的日期信息相符。',
        connection:dateSource.question,detail,method:null};
    }
    const source=calendarIntervalBinding(task,context);if(!source)return null;
    const proof=replayCalendarIntervalEvidence(task,model,context);if(!proof)return null;
    const detail=[
      '你实际在原生日历中选择了 '+proof.firstDate+' 和 '+proof.lastDate+'，保存了 '+proof.observedDayClicks+' 次日期点击。',
      '按公历逐日计算，从起始日之后开始计，到结束日共经过 '+proof.elapsedDays+' 天；起始日不重复算。',
      '跨月时必须使用各月真实天数；2024年是闰年，2月有29天。',
      '日历格子与星期由工具绘制；这里只证明选日与最新填写的间隔一致，不证明你独立心算、自由解释或长期掌握。'
    ];
    if(attempts.length>1)detail.push('先前的错误Check仍保留，这里只描述最新一次真实提交。');
    if(record.support)detail.push('曾查看可选提示。');
    return {title:'这次作品中的思考线索',observation:'从 '+proof.firstDate+' 到 '+proof.lastDate+'，你选出两端日期，填写了相隔 '+proof.elapsedDays+' 天。',connection:source.question,detail,method:null};
  }
  if(task?.type==='x-t32-clock'){
    const source=clockSettingBinding(task,context);if(!source)return null;
    const proof=replayClockSettingEvidence(task,model,context);if(!proof)return null;
    const final=String(proof.hour||12)+':'+String(proof.minute).padStart(2,'0'),next=proof.hour%12+1;
    const detail=[
      '工具提供钟面刻度并自动画出两根指针；这里只核对原小时选择、分钟移动与记录顺序。',
      '从原来的 1:05 出发，当前钟面为 '+final+'；长针转到 '+proof.minute+' 分钟，短针沿 '+proof.hour+' 点至 '+next+' 点之间连续移动。',
      '短针数学角度为 '+proof.hourHandHalfDegrees+'/2 度，长针为 '+proof.minuteHandDegrees+' 度；角度由钟面关系计算，并非学习者亲自测量。',
      '已保存的 '+proof.chronologicalControls.length+' 次真实控件请求全部逐条重放；首次设置及中途改正未删除。',
      '这里没有评价独立读钟、徒手画针、自由解释、一般证明或长期掌握。'
    ];
    if(attempts.length>1)detail.push('此前检查的错误或正确快照仍在原记录；这里只描述最新检查后的当前作品。');
    if(record.support)detail.push('你曾打开提示或比较反馈。');
    return {title:'这次作品中的思考线索',
      observation:'你记录了小时选择与分钟移动，最后调成 '+final+'。短针随分钟继续向下一小时移动，而不停在整点。',
      connection:source.question,detail,method:null};
  }
  if(task?.type==='x-t32-compare'){
    const source=timeCompareBinding(task,context);if(!source)return null;
    const proof=replayTimeCompareEvidence(task,model,context);if(!proof)return null;
    const c=proof.construction;
    const time=n=>c.unit==='秒'?`${n} 秒`:`${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;
    const relationship=c.kind==='longer'?'经过时间（结束减开始）':c.kind==='earlier'?'开始时刻':'结束时刻';
    const relation=c.expected==='equal'?'两项相同':c.expected==='left'?`“${c.metrics[0].name}”符合题目比较要求`:`“${c.metrics[1].name}”符合题目比较要求`;
    const detail=[
      '以下起止时间来自题目设置的模拟场景，不能作为真实活动计时或独立解题策略的证明。',
      ...c.metrics.map(x=>`“${x.name}”：开始 ${time(x.start)}，结束 ${time(x.end)}，经过 ${x.duration} ${c.unit}（结束减开始）。`),
      `本题比较的是${relationship}，两项对应 ${c.numbers[0]} 和 ${c.numbers[1]} ${c.unit}；${relation}。`,
      `你先选“${c.firstGuess}”作为猜测，再点击展开时间；揭示后最后选择“${c.finalChoice}”，与题目比较要求一致。`
    ];
    if(!c.firstGuessCorrect)detail.push('第一次猜测不正确，原记录仍保留；猜测本身不是正式核对选择。');
    if(c.wrongChoices.length)detail.push(`揭示之后曾有 ${c.wrongChoices.length} 次与结果不符的选择，后来实际纠正，原历史仍保留。`);
    if(attempts.length>1)detail.push('此前提交仍保留；这里仅核对最新一次提交对应的完整作品。');
    if(record.support)detail.push('你曾打开提示或反馈。');
    return{title:'这次作品中的思考线索',
      observation:`先猜测、展开时间、再比较：这次实际选择与${relationship}的数值关系一致。`,
      connection:source.question,detail,method:null};
  }
  if(typeof task?.type==='string'&&task.type.startsWith('x-t32-')){
    const source=timeBinding(task,context);if(!source)return null;
    const proof=replayTimeEvidence(task,model);if(!proof)return null;
    const c=proof.construction,h=proof.history,detail=[];let observation,connection;
    if(proof.kind==='order'){
      const references={'relative-day':'以故事中的今天为参照','time-of-day':'同一天内的时刻',duration:'同为分钟的时长',weekday:'题目指定从周一开始的一周',month:'题目指定从1月开始的一年'};
      observation=`你逐张放入项目，当前排列是 ${c.labels.join(' → ')}。按${references[c.reference]}核对，对应的${c.unit}数为 ${c.values.join(' ≤ ')}。`;
      detail.push('这里只核对实际放入的身份和当前顺序，没有记录每次比较的理由，也没有据此判断独立比较策略。');
      if(h.wrongOrders.length)detail.push(`先前留下过 ${h.wrongOrders.length} 次尚未按要求排好的完整排列；原顺序和后来的调整都保留。`);
      connection='如果只改变一个项目所表示的时间，相邻的顺序需要怎样重新核对？';
    }else if(proof.kind==='parts'){
      observation=`工具给定的一整段是 ${c.whole} ${c.unit}，平均分成 ${c.equalParts} 份。你实际选中了第 ${c.identities.map(i=>i+1).join('、')} 份，共 ${c.count} 份，是这个整体的 ${c.fraction}，对应 ${c.amount} ${c.unit}，与当前回答相符。`;
      detail.push(`每份对应 ${c.unitPart} ${c.unit}；等分来自工具，这里没有把选择一份说成自己完成了分割或写出了除法推导。`);
      if(task.requiredParts)detail.push('这道题还核对了所选区域的先后位置：相同份量不能替代题目指定的前半场。');
      else detail.push('题目没有指定必须选哪一块等份；这里核对份量，不把所选区域说成特定起点开始的计时路径。');
      connection='整体变长或变短时，同样的一份会是多少？怎样用整个活动与所选区域说明？';
    }else if(proof.kind==='roman'){
      observation=`你把十二个符号分别放到了钟面的对应位置：${c.positions.map(p=>`${p.label} → ${p.position||12}`).join('，')}。每个符号只有一个位置；当前填写的 IIII = ${c.four} 也已核对。`;
      detail.push('这里记录的是选符号、摆放、移动或重新摆，不是从最后的钟面补写一条操作路径。');
      if(proof.first.place){const first=proof.first.place;detail.push(`第一次实际摆放把 ${['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][first.numeral]} 放到第 ${first.position||12} 个位置；这次最初摆放仍保留，不称作事先预测。`);}
      connection='换一种数字写法，哪些位置保持不变？把一个符号移走时，原来的位置怎样处理？';
    }else if(proof.kind==='stopwatch'){
      observation=`你用按钮让模拟计时实际前进 ${c.ticks.length} 次：${c.ticks.join(' + ')} = ${c.elapsed} 秒，也就是 ${c.minutes} 分钟，最后在 ${c.elapsed} 秒停表。`;
      detail.push(`首次实际停止在 ${c.firstStop} 秒；如果当时活动尚未结束，暂停和后来的继续分别保留。`);
      detail.push('这是手动推进的模拟活动，显示读数由工具生成，没有据此评价真实活动计时或独立实测。');
      if(h.failedRequests.some(e=>e.action==='tick'))detail.push('超过终点的前进请求没有推进任何秒数；没有截取其中一部分，也没有把请求步长计入总时长。');
      connection='暂时停下以后继续，哪些已经经过的秒数要保留？怎样核对秒与分钟的关系？';
    }else{
      observation=`你当前保留下来的分段是 ${c.segments.map(s=>s.step).join(' + ')} = ${c.duration} 分钟，从 ${c.startClock} 接到 ${c.endClock}。${c.answerRole==='end-time'?`当前回答的结束时刻为 ${proof.answers[0].expected}。`:`当前回答表示经过的 ${c.duration} 分钟。`}`;
      detail.push(`这些段依次对应 ${c.segments.map(s=>`${s.fromClock} ＋ ${s.step} 分钟 → ${s.toClock}`).join('；')}。时间坐标由工具显示，这里核对实际分段与这些坐标的关系，不称作已经记录了独立时刻换算。`);
      if(h.undone.length)detail.push(`实际退回过 ${h.undone.length} 个末段；退回记录保留，但那些段不计入当前保留的合计。`);
      if(proof.jumpInput.pending)detail.push('当前步长框还有待应用的输入；它与最后一次走段请求不同，没有形成新的已记录分段，不计入上述合计。');
      connection='如果换一种分段，怎样保持起点、终点与合计时间一致？跨过整点时要留意什么？';
    }
    detail.push(`记录中保留了 ${h.events.length} 次原控件请求；这里只描述当前构造，未自动评价自由解释、独立证明或长期掌握。`);
    if(h.clears.length)detail.push(`你请求重新构造 ${h.clears.length} 次；先前的操作与首次记录没有删除，当前关系只使用最后保留下来的作品。`);
    if(h.failedRequests.length)detail.push(`其中 ${h.failedRequests.length} 次请求当时没有达到相应条件；原输入、实际结果和提示逐条保留，不把这些请求说成成功完成。`);
    if(h.noops.length)detail.push(`另有 ${h.noops.length} 次请求没有改变构造；这些真实点击保留，但不增加份量、时长或新的摆放。`);
    if(attempts.length>1)detail.push('以前的检查快照仍保留；这里对应最新一次检查的完整作品。');
    if(record.support)detail.push('你打开过提示或比较反馈。');
    return {title:'这次作品中的思考线索',observation,connection,detail,method:null};
  }
  if(task?.type==='x-pvbench'&&pvSavedBinding(task,context)){
    const source=pvSavedBinding(task,context);
    const proof=replayPVSavedEvidence(task,model,context);if(!proof)return null;
    const formName={blocks:'方块',sticks:'线条和点'};
    const describe=rep=>[3,0,1,2].filter(i=>rep.units[i]>0)
      .map(i=>rep.units[i]+' 个 '+['百','十','一','千'][i]).join('、')||'零';
    const detail=[
      '这里只核对按保存顺序留下的两份数位表示，不把未记录的逐次添取、画法切换时刻或搭建顺序说成真实操作历史。',
      ...proof.representations.map((rep,i)=>'第 '+(i+1)+' 份保存的是'+formName[rep.form]+'表示：'+describe(rep)+'，总量 '+rep.total+'。'),
      '两份都按百、十、一、千的单位值重新求和，数值相同；原图形和百数表由工具提供，不证明独立作图或长期掌握。'
    ];
    if(proof.sourceSpecificFirstUnits)detail.push('第一份确实保留了 11 个十和 2 个一，第二份为另一种装法。');
    if(proof.chartSelection!==null)detail.push('本次百数表选中了 '+proof.chartSelection+'，与两份表示的总量相符。');
    if(proof.expanded)detail.push('本次填写的展开记录 '+proof.expanded.join(' + ')+' = '+proof.total+'，只是本次填写值。');
    if(attempts.length>1)detail.push('此前检查及错误尝试原样保留；只对最新完整提交对应的作品给出反馈。');
    if(record.support)detail.push('你曾查看过提示或比较反馈。');
    return {title:'这次作品中的思考线索',
      observation:'本次实际保存了两份不同画法的数位表示，每份核对的总量都是 '+proof.total+'；保存顺序可见，但搭建过程没有完整事件记录。',
      connection:source.question,detail,method:null};
  }
  if(task?.type==='x-pvbench'){
    const source=pvbenchBinding(task,context);if(!source)return null;
    const proof=replayPVBenchEvidence(task,model);if(!proof)return null;
    const units={hundreds:'百',tens:'十',ones:'一',thousands:'千'};
    const form=u=>[3,0,1,2].filter(i=>u[i]>0).map(i=>`${u[i]} 个 ${units[proof.unitOrder[i]]}`).join('、');
    const examples=proof.swaps.slice(0,3).map(s=>`${s.fromCount} 个 ${units[s.fromUnit]} 换成 ${s.toCount} 个 ${units[s.toUnit]}（都是 ${s.quantity}）`);
    const detail=['这里只核对记录中的成功交换和当前提交；没有自动评价自由解释、独立证明或长期掌握。',
      '没有留下交换记录的点击，不据此判断有没有尝试或为什么没有变化。'];
    if(attempts.slice(0,-1).some(a=>replayPVBenchEvidence(task,a.value)===null))detail.unshift('你修改后又试了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    if(proof.saved){
      detail.push(`已保存 ${proof.saved.count} 种装法：${proof.saved.representations.map(s=>form(s.units)).join('；')}。它们都表示 ${proof.total}，保存顺序可以与记录中的交换路径对应。`);
      detail.push('这里只核对保存装法与交换路径的对应关系，不能确定每次保存发生在第几次交换之后。');
      if(proof.saved.goal==='specified-end')detail.push(`留下的装法中包含题目要求的 ${form(proof.final)}。`);
      if(proof.saved.goal==='before-after-one-ten')detail.push('保存记录中有原装法，也有把其中1个十换成10个一后的装法。');
    }
    if(proof.submitted.packReport)detail.push(`你这次提交的记录是 ${proof.submitted.packReport.packs} 包十颗，余 ${proof.submitted.packReport.remainder} 颗；这里核对的是一共可装的整十包数。`);
    if(proof.submitted.expanded)detail.push(`你这次提交的展开记录是 ${proof.submitted.expanded.join(' + ')} = ${proof.total}，这些填写值与当前总量相符。`);
    return {title:'这次作品中的思考线索',
      observation:`本次记录里有 ${proof.swapCount} 次成功交换：合并 ${proof.combined} 次、拆开 ${proof.split} 次。${examples.join('；')}${proof.swapCount>3?'；其余已记录交换也逐条核对':''}。每条记录中的交换前后，总量都是 ${proof.total}。当前装法为 ${form(proof.final)}，与你这次填写的总量 ${proof.submitted.answer} 相符。`,
      connection:task.packReport?'一共能装多少包十颗，与十位上的数字有什么不同？试着用现在的装法说明。':
       '块数或条数变了，总量为什么还能保持？试着说明十个小单位和一个相邻大单位之间的关系。',
      detail,method:null};
  }
  if(task?.type==='x-wideshift'&&task.mode==='add'){
    const source=wideShiftAddBinding(task,context);if(!source)return null;
    const proof=replayWideShiftAddEvidence(task,model,context);if(!proof)return null;
    const detail=['这里只核对这份新作品中实际记录的成功添取、换位和位置选择；没有记录的点击不作推断。',
      '原题的筹码数位由工具绘制，不证明独立心算、一般规律或长期掌握。',
      '最初留下的猜想是 '+proof.prediction.value+
       (proof.prediction.matchesResult?'，与实际结果相符。':'，和实际结果不同；原猜想没有被改写。')];
    if(proof.exchanges)detail.push('实际换位 '+proof.exchanges+' 次，换位前后的总量逐条相等。');
    if(proof.regrouping==='ten-thousands-carry')
      detail.push('9500 再添一千变成 10500，万位和千位都改变，不能说只有千位变化。');
    if(proof.regrouping==='ten-thousands-borrow')
      detail.push('先把一万拆成十个千，才能从 10500 拿走一千。');
    if(attempts.length>1)detail.push('较早的提交和纠正历史仍独立保留；这里只对应最新一次检查。');
    if(record.support)detail.push('你打开过可选引导。');
    return {title:'这次作品中的思考线索',
     observation:'从 '+proof.start+' 开始，实际记录 '+proof.successfulMoves+
       ' 次成功添取一千、'+proof.exchanges+' 次成功十进换位；目前是 '+
       proof.end+'，与你此次填写的答案相符。换位不改变总量，添取一次改变一千。',
     connection:'仔细看万位和千位，哪些动作改变总量，哪些只是交换同样大小的数量？',
     detail,method:null};
  }
  if(task?.type==='x-wideshift'){
    const source=wideShiftBinding(task,context);if(!source)return null;
    const proof=replayWideShiftEvidence(task,model);if(!proof)return null;
    const detail=['这里只核对记录到的成功移动，没有核对每一次点击；不据此评价自由解释、独立作图或长期掌握。',
      `你最初留下的猜想是 ${proof.display.guess}，${proof.guess.matchesResult?'与这次得到的数相符':'与这次得到的数不同'}；猜想和后来的移动分别保留。`,
      '小数点固定在个位和十分位之间，数位行由工具按当前的数自动画出。'];
    if(attempts.slice(0,-1).some(a=>replayWideShiftEvidence(task,a.value)===null))detail.unshift('你修改后又试了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    if(proof.leftMoves&&proof.rightMoves)detail.push(`记录保留了向左 ${proof.leftMoves} 次、向右 ${proof.rightMoves} 次的来回探索；总的变化按全部成功移动一起核对。`);
    const relation=proof.scientific?`${proof.display.end} × 10^${proof.scientific.exponent} = ${proof.display.start}`:
      `${proof.display.start} ${proof.direction==='times'?'×':'÷'} ${proof.display.factor} = ${proof.display.end}`;
    return {title:'这次作品中的思考线索',
      observation:`从 ${proof.display.start} 出发，记录里有 ${proof.successfulMoves} 次成功移动。每次向左一格乘10，向右一格除10；现在表示 ${proof.display.end}，与你这次填写的数一致。${proof.scientific?'第一部分至少1、小于10，用填写的指数乘回去得到原数：':'合起来的数量关系是：'}${relation}。`,
      connection:decimalCoreReflection(context,proof.scientific?'第一部分向左放大时，为什么需要负指数把它还原？试着把这个表示乘回原数。':'如果先向左再向右移动，数字所代表的单位怎样变化？试着用原数和现在的数核对总的倍数。'),
      detail,method:null};
  }
  if(task?.type==='x-paperlab'){
    const source=paperLabBinding(task,context);if(!source)return null;
    const proof=replayPaperLabEvidence(task,model);if(!proof)return null;
    const details=['工具预先画出的纸格和折痕不算独立作图；这里只核对实际按下的对折、切分、选取、判断、涂色与保存记录。'];
    let observation='',connection='';
    if(proof.mode==='paint'){
      const draft=proof.currentDraft;
      const state=draft.valid?(draft.alreadySaved?'当前涂色与已经保存的一种分界相同。':'当前草稿达到每色4格，但还没有保存成另一种作品。'):'当前未保存草稿还没有做到每种颜色各4格，不能混入已经保存的作品。';
      observation='你在最后一轮已经保存 '+proof.savedWork.length+' 种不同的等面积分法；每种保存作品的四种颜色都各占16格中的4格。'+state;
      connection='只是交换颜色名称，为什么不能算新的等面积分界？试着比一比各组真正占着哪些格。';
      for(const [i,saved]of proof.savedWork.entries())details.push('已保存第 '+(i+1)+' 种：四组分别占 '+saved.groups.map(g=>g.length).join('、')+' 格，分界按格子的身份比较，而不是看颜色名称。');
    }else if(proof.mode==='classify'){
      const correct=proof.judgements.filter(j=>j.correct);
      observation='你在最后一轮逐张核对了 '+correct.length+' 种分法：除了分成几份，还检查了各份大小是否相同。';
      connection='如果切成了规定的块数，但其中一块比另一块大，为什么不能把每一块都叫作整个的 1/'+proof.d+'？';
      for(const j of correct){
        const count=j.observedShares.length,equalSized=j.observedShares.every(n=>n===j.observedShares[0]);
        const conclusion=j.truth?'是题目要求的 '+proof.d+' 个相等份':equalSized?
          '这 '+count+' 份大小相同，但题目要求 '+proof.d+' 个相等份':
          count===proof.d?'份数是要求的 '+proof.d+' 份，但各份大小不同':
          '共有 '+count+' 份，题目要求 '+proof.d+' 份，而且各份大小不同';
        details.push('第 '+(j.caseIndex+1)+' 张：各份占 '+j.observedShares.join('、')+' 格；'+conclusion+'。');
      }
      if(proof.first!==null)details.push('第一次判断的原选择是“'+({yes:'是',no:'不是'}[proof.first]||'未选择')+'”，以后纠正没有覆盖这条历史。');
    }else{
      observation='你把一个整体实际分成 '+proof.d+' 个单位份，选中了 '+proof.selectedIds.length+' 份，提交的量与 '+proof.answer[0]+'/'+proof.answer[1]+' 对上了。';
      connection='为什么分出来的每一份必须一样大？所选小份全部拼回去，还能和原来的整体对上吗？';
      if(proof.mode==='fold')details.push('操作记录留下 '+proof.folds.length+' 次当前轮对折按钮操作，系统显示的折痕方向与单位份数分别核对；不表示实际折过实体纸张。');
      if(proof.mode==='build')details.push('行、列和选中小格的真实身份已独立核对；改变分法必须重新核算单位份，不能只看最后填写的名字。');
    }
    if(proof.failures.length)details.push('记录保留了 '+proof.failures.length+' 次不成立的切分、判断或保存请求；正确作品没有抹去先前失败。');
    if(proof.resets.length)details.push('记录保留了 '+proof.resets.length+' 次重摆，第一次判断与原历史没有被当作新结果覆盖。');
    if(proof.issue)details.push('上次操作提示仍保留；当前提交依据已经完成的作品核对，没有把失败请求改成成功。');
    details.push('这里只描述当前完整提交与记录，不核验自由解释或长期掌握；历史最多保留2000条动作，不能恢复未记录的按键顺序或后续点击。');
    if(record.support)details.push('你曾查看可选提示或比较反馈，不能据此认定没有获得工具帮助。');
    return {title:'这次作品中的思考线索',observation,connection,detail:details,method:null};
  }
  if(task?.type==='x-scalechain'){
    const source=scaleChainBinding(task,context);if(!source)return null;
    const proof=replayScaleChainEvidence(task,model);if(!proof)return null;
    const unit=proof.unit||'',name=r=>{
      const scaled=BigInt(r[0])*100n,den=BigInt(r[1]);
      if(unit==='元'&&scaled%den===0n){
        const cents=scaled/den,absolute=cents<0n?-cents:cents;
        return `${cents<0n?'-':''}${absolute/100n}.${String(absolute%100n).padStart(2,'0')}`;
      }
      return r[1]===1?String(r[0]):r.join('/');
    };
    const observations=proof.stages.map((step,index)=>{
      const ending=step.mode==='off'?'从本轮整体减去这部分，留下':step.mode==='add'?'把这部分加回本轮整体，得到':'把取出的量作为本轮结果，得到';
      const relation=step.decimalRequired?`你填写的 ${step.submitted.decimal} 倍与题目的 ${step.percent}%（${step.ratio.join('/')}）等值。`:
        `本轮按题目取整体的 ${step.ratio.join('/')}。`;
      const partition=step.selectedCount>step.denominator?`工具显示多个同样大的整体，每个整体平均分成 ${step.denominator} 份`:`平均分成 ${step.denominator} 份`;
      return `第 ${index+1} 轮以 ${name(step.before)}${unit} 为整体，${partition}，每份 ${name(step.pieceValue)}${unit}。你选了 ${step.selectedCount} 份，取出 ${name(step.amount)}${unit}；${ending} ${name(step.result)}${unit}。${relation}`;
    });
    const detail=['框和等分格由工具显示；这里只核对保留的选份、数量记录与当前提交，不判断独立作图、建模或长期掌握。'];
    if(attempts.slice(0,-1).some(a=>replayScaleChainEvidence(task,a.value)===null))detail.unshift('你修改后又试了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    if(proof.failedRequests.length)detail.push(`记录保留了 ${proof.failedRequests.length} 次未成功的请求；这些请求没有被当成成功完成的一轮，后来的纠正仍能核对。`);
    if(proof.resets.length)detail.push('重做前的操作和最初填写仍保留；上面的各轮对应当前留下的结果。');
    if(proof.stages.length>1)detail.push('后一轮使用前一轮留下的结果作为新整体，不能直接沿用最初的整体。');
    const first=proof.stages[0];
    const connection=proof.stages.length>1?'每一轮以哪个量为整体？减去、增加和直接取量时，取出的量与本轮结果分别怎样对应？为什么下一轮要用上一轮的结果作为新整体？':
      first.mode==='off'?'这次取出的是减少的量。怎样从本轮整体和取出的量求出剩下的量？':
      first.mode==='add'?'这次取出的是增加的量。怎样从本轮整体和增加的量求出最后的量？':
      first.selectedCount>first.denominator?'一个整体只有这么多小份，为什么这次可以取出更多份？每个整体的大小有没有变？':
      '直接取量时，取出的量就是本轮结果。怎样用每小份的量和选中的份数说明这个结果？';
    return {title:'这次作品中的思考线索',observation:observations.join(' '),connection:corePartScaleText(SCALE_CHAIN_CORE_REFLECTIONS,context,connection),detail,method:null};
  }
  if(task?.type==='x-mixedaxis'){
    const source=mixedAxisBinding(task,context);if(!source)return null;
    const proof=replayMixedAxisEvidence(task,model);if(!proof)return null;
    const quantity=value=>value[1]===1?String(value[0]):value.join('/');
    const ordered=proof.order.indices.map(index=>task.cards[index]).join(' → ');
    const detail=['系统根据已经放下的坐标绘制数轴、刻度和点；这里只核对现存操作与提交，没有自动评价独立画图、自由解释或长期掌握。'];
    if(attempts.slice(0,-1).some(attempt=>replayMixedAxisEvidence(task,attempt.value)===null))detail.unshift('你修改后又试了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    for(const group of proof.order.equalValueGroups)detail.push(`卡片 ${group.indices.map(index=>task.cards[index]).join('、')} 表示同一个数 ${quantity(group.value)}，落在同一点；它们之间的先后不改变大小关系。`);
    if(proof.comparisons.length)detail.push(`已确认的 ${proof.comparisons.length} 句比较同时核对了两边的数值与题目指定的说法，包括“严格”和“允许相等”的区别。`);
    const draft=proof.currentDraft;
    if(draft.status==='invalid-number')detail.push('当前输入还不是工具可接受的数轴坐标；图中这张卡仍保留在已经放下的位置。');
    else if(draft.status==='outside-axis')detail.push('当前输入超出这条数轴的范围；图中这张卡仍保留在已经放下的位置。');
    else if(draft.status==='different-from-card')detail.push('当前输入与这张卡已经放下的正确坐标不同；这份反馈核对的是已经应用的落点，当前输入尚未改变它。');
    else if(!draft.matchesLastPlacementInput)detail.push('当前输入与这张卡的落点数值相同，但写法不同；这里只确认已经留下的落点，当前写法尚未成为新的放置记录。');
    else detail.push('当前输入与最近一次放下这张卡时留下的输入一致。');
    const wrongPlacements=proof.events.filter(event=>event.action==='place'&&event.accepted&&!event.placement.matchesCard).length;
    const invalidPlacements=proof.failedRequests.filter(event=>event.action==='place').length;
    const rejectedComparisons=proof.failedRequests.filter(event=>event.action==='symbol').length;
    if(wrongPlacements)detail.push(`历史保留了 ${wrongPlacements} 次曾经放错的位置；当前每张卡的落点已重新核对，旧错误没有删去。`);
    if(invalidPlacements)detail.push(`还有 ${invalidPlacements} 次无效或越界的坐标请求；当时没有放下新点，也没有把它们算成首次落点。`);
    if(rejectedComparisons)detail.push(`记录保留了 ${rejectedComparisons} 次未通过的比较请求及其输入和提示，后来确认的正确比较分别核对。`);
    if(proof.resets.length){
      const first=proof.firstPlacement,current=proof.currentRoundFirstPlacement;
      detail.push(`记录保留了 ${proof.resets.length} 次重摆。最早实际放下的是卡片 ${first.card}，当时坐标为 ${quantity(first.value)}；本轮第一次实际放下的是卡片 ${current.card}，坐标为 ${quantity(current.value)}。首次位置即使曾经放错也仍保留。`);
    }
    return {title:'这次作品中的思考线索',
      observation:`本次已经把 ${proof.cards.length} 张卡放在 ${proof.axis.min} 到 ${proof.axis.max} 的同一条数轴上，各卡的数值与已应用坐标相符。留下的从小到大顺序是 ${ordered}。`,
      connection:'如果两张卡写法不同却落在同一点，怎样说明它们的量相同？再看看输入框：改了文字之后，图上的点什么时候才会移动？',
      detail,method:null};
  }

  if(task?.type==='x-decimalengine'){
    const source=decimalEngineBinding(task,context);if(!source)return null;
    const proof=replayDecimalEngineEvidence(task,model);if(!proof)return null;
    const quantity=value=>value[1]===1?String(value[0]):value.join('/');
    const prediction=value=>value==='stop'?'会分完':'会循环';
    const detail=['下一行输入、单位、重复余数检测和循环提示由工具生成；这里只核对保留的输入与逐行数量关系，没有自动评价独立约分、自由解释、一般证明或长期掌握。'];
    if(attempts.slice(0,-1).some(attempt=>replayDecimalEngineEvidence(task,attempt.value)===null))detail.unshift('你修改后又试了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    detail.push(`本轮输入的表示是 ${proof.reduction.raw}，工具保存为 ${quantity(proof.simple)}；这里只核对提交表示与原量相同。`);
    if(proof.reduction.toolNormalized)detail.push('这个输入经过工具规范化；记录没有包含逐步求公因数或分子分母同除的过程。');
    const last=proof.rows.at(-1);
    detail.push(`最后一行记录为 ${last.input} = ${last.quotient} × ${proof.simple[1]} + ${last.remainder}，这一行每个单位是 ${quantity(last.unit)}。`);
    if(proof.expansion.kind==='stop')detail.push('最后余数为0，本次记录的除法在这里分完。');
    else{
      const prefix=proof.expansion.nonrepeatingDigits;
      detail.push(`记录中的余数 ${proof.expansion.firstRepeatedRemainder} 再次出现，工具标出的重复段为 ${proof.expansion.repeatingDigits}，从小数第 ${proof.expansion.cycleStartFractionalPlace} 位开始。${prefix?'前面的 '+prefix+' 是不重复的一段。':'循环前没有不重复的小数位。'}`);
    }
    const first=proof.firstPrediction,current=proof.currentRoundFirstPrediction;
    detail.push(`最早实际留下的预测是“${prediction(first.value)}”，${first.matchesExpected?'与本题核对结果相符。':'它与本题核对结果不同，原预测仍保留。'}`);
    if(proof.resets.length)detail.push(`保留了 ${proof.resets.length} 次重做；本轮第一次实际留下的预测是“${prediction(current.value)}”。重做没有删除最早预测或旧操作。`);
    if(proof.failedRequests.length)detail.push(`历史保留了 ${proof.failedRequests.length} 次没有推进构造的请求；当时的输入和提示分别保留，后来成功的步骤另行核对。`);
    const wrongPredictions=proof.events.filter(event=>event.action==='predict-stop'&&event.accepted&&!event.mathematicallyCorrect).length;
    if(wrongPredictions)detail.push(`记录中有 ${wrongPredictions} 次与结果不符的预测，最后实际记录的判断已与逐行结果核对。`);
    detail.push('关于10的质因子和重复余数的说明是本次选择的固定选项；独立解释需要另外观察。');
    return {title:'这次作品中的思考线索',
      observation:`你留下的分母因子是 ${proof.factorization.factors.join(' × ')}。逐行商位和余数核对得到 ${task.n}/${task.d} = ${proof.expansion.notation}。`,
      connection:decimalCoreReflection(context,proof.expansion.kind==='stop'?'为什么要先看最简分母？用每一行余数说明，这次怎样走到了0？':'找一找第一次重复的余数：从它继续计算，哪几步会再次出现？'),
      detail,method:null};
  }

  if(task?.type==='x-fracshare'){
    const source=fracShareBinding(task,context);if(!source)return null;
    const proof=replayFracShareEvidence(task,model);if(!proof)return null;
    const name=r=>r[1]===1?String(r[0]):r.join('/'),unit=proof.unit||'个整体';
    const detail=[
      '整条、等分、归属颜色和每人块数由工具显示；这里只核对保留的分配操作与当前提交，不评价独立作图、实物分享、自由解释或长期掌握。',
      `最初填写的猜测“${proof.firstGuess.raw}”仍保留；本轮开始时填写的是“${proof.currentGuess.raw}”。猜测和最后提交分别记录。`
    ];
    if(attempts.slice(0,-1).some(a=>replayFracShareEvidence(task,a.value)===null))detail.unshift('你修改后又试了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    if(proof.failedRequests.length)detail.push(`记录保留了 ${proof.failedRequests.length} 次未成功的开始或细分请求；这些请求没有被当成成功分配，后来的纠正仍能核对。`);
    if(proof.cutRequests.filter(request=>request.accepted).length>1)detail.push('重新切分后，小块需要重新分配；较早的分配仍保留在操作记录中。');
    if(proof.resets.length)detail.push('重做保留了原输入和最初猜测；这里核对的是本轮留下的分配和最新提交。');
    if(proof.issue)detail.push('最后一次细分请求的提示仍保留；这里核对的是已有小块和改回合法分法后的当前提交，没有把那次失败说成成功。');
    if(proof.story.required)detail.push('你填写的故事原文仍保留；这里没有判断故事语义、作者或解释是否充分。');
    return {title:'这次作品中的思考线索',
      observation:`整条表示 1${unit}，原来要分的是 ${name(proof.originalQuantity)}${unit}。当前的 ${proof.totalPieces} 个小块全部分给了 ${proof.people} 人，每人 ${proof.recipients[0].count} 块；每小块是 ${name(proof.pieceValue)}${unit}，每人得到 ${name(proof.result)}${unit}。你本次提交的答案“${proof.answer.raw}”与各人的量等值；逆算“${proof.inverse.raw}”把每人的量乘回人数，回到原来的 ${name(proof.originalQuantity)}${unit}。`,
      connection:remainingLegacyCoreReflection(context,'如果再把每小块切细，块数和每块大小会怎样一起变化？为什么每人的量乘回人数应回到原来要分的那一小份？'),
      detail,method:null};
  }
  if(task?.type==='x-mixedtrade'){
    const source=mixedTradeBinding(task,context);if(!source)return null;
    const proof=replayMixedTradeEvidence(task,model);if(!proof)return null;
    const name=r=>r[1]===1?String(r[0]):r.join('/'),b=proof.finalConstruction,
      detail=[
        proof.operation==='+'?'最初两部分合在一起的图由工具摆出；这里只核对后来的实际换单位操作和当前提交。':'最初的量、整体图和数量说明由工具显示；这里只核对实际换单位、拿走的量和当前提交。',
        `首次成功摆图时留下的猜测“${proof.firstGuess.raw}”仍保留；本轮开始时填写的是“${proof.currentGuess.raw}”。猜测与最后提交分别记录。`,
        '这些记录没有自动评价独立作图、自由解释或长期掌握。'
      ];
    if(attempts.slice(0,-1).some(a=>replayMixedTradeEvidence(task,a.value)===null))detail.unshift('你修改后又试了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    const failedStarts=proof.failedRequests.filter(event=>event.action==='start').length,
      failedRemovals=proof.failedRequests.filter(event=>event.action!=='start').length;
    if(failedStarts)detail.push(`记录保留了 ${failedStarts} 次没有成功摆出图的请求；这些填写没有被当成有效的首次猜测。`);
    if(failedRemovals)detail.push(`记录保留了 ${failedRemovals} 次小份不足等未成功的拿取和原提示；之后的换开与纠正仍逐步核对。`);
    if(proof.removals.some(event=>event.removedAs==='fraction-pieces'&&event.action==='take-whole'))
      detail.push(`有一次或多次拿走一个整体时，工具直接拿走了 ${proof.denominator} 个小份；没有另算一次“合成整体”的操作。`);
    if(proof.exchanges.some(event=>event.action==='all-pieces'&&event.wholesExchanged>1))
      detail.push('“全部换成小份”的一次请求可以换开多个整体；按钮次数和换开的整体数分别保留。');
    if(proof.resets.length)detail.push('重摆前的输入、最初猜测和全部操作仍保留；这里核对最后一轮的作品和最新提交。');
    const operation=proof.operation==='+'?
      `工具先把 ${name(proof.operandA)} 与 ${name(proof.operandB)} 摆在一起，初始总量是 ${name(proof.initialQuantity)}。`:
      `从 ${name(proof.operandA)} 出发，记录实际拿走 ${b.takenW} 个整体和 ${b.takenP} 个小份，共 ${name(proof.removedQuantity)}。`;
    return {title:'这次作品中的思考线索',
      observation:`${operation}每个小份是 1/${proof.denominator}。当前剩下 ${b.w} 个整体、${b.p} 个小份，总量为 ${name(proof.result)}。本次填写的整体“${proof.whole.raw}”、零头“${proof.part.raw}”和总量“${proof.answer.raw}”分别与当前图一致。`,
      connection:remainingLegacyCoreReflection(context,proof.operation==='+'?'先全部换成小份，与先把够一整个的小份合起来，有什么相同和不同？怎样核对换单位前后的总量不变？':'先全部换成小份，与只在小份不够时换开一个整体，有什么相同和不同？怎样核对留下的量与拿走的量仍合成原来的量？'),
      detail,method:null};
  }
  if(task?.type==='x-fracdecompose'){
    const source=fracDecomposeBinding(task,context);if(!source)return null;
    const proof=replayFracDecomposeEvidence(task,model);if(!proof)return null;
    const q=value=>value[1]===1?String(value[0]):value.join('/'),draft=proof.currentDraft;
    const draftMessage=draft.savedSnapshotMatches?'当前分组和等式与已有的一种保存记录一致。':
      !draft.isSplit?'当前草稿还没有拆成两组，未作为新的拆法保存。':
      !draft.equation.valid?'当前草稿的等式还没有与当前分组对上；这里只确认已保存的作品。':
      draft.sameDecompositionSavedIndices.length?'当前草稿只是已有分组的顺序或写法变化，没有增加一种新的拆法。':
      '当前草稿的分组与等式已经对上，但还没有保存成新的作品。';
    const detail=[
      '工具提供等大的小份，并按切口画出分组、显示每组小份数；这里核对实际切口和保存等式，不评价独立作图、自由解释或长期掌握。',
      ...proof.savedDecompositions.map((saved,index)=>`已保存第 ${index+1} 种：各组有 ${saved.parts.join('、')} 个小份，对应的量为 ${saved.groupQuantities.map(q).join('、')}；你留下的等式是“${saved.equation.raw}”。等式各项与这些组一一对应，但记录没有把书写先后指定为图上组的顺序。`)
    ];
    const first=proof.firstAttempt;
    detail.push(`第一次保存请求的分组是 ${first.decomposition.parts.join('、')} 个小份，填写“${first.fields.equation||'（空）'}”；${first.accepted?'当时已成功保存':'当时未保存成功，原填写和提示仍保留'}。`);
    if(proof.failedRequests.length)detail.push(`记录保留了 ${proof.failedRequests.length} 次未保存成功的请求，包括当时的分组、等式和提示，没有把这些请求算作新拆法。`);
    if(proof.issue)detail.push('最后一次保存未成功的提示仍保留；已经保存的作品与这次未成功的请求分别核对。');
    if(proof.newGroups.length)detail.push('“换一种分组”只清开当前切口，先前保存的拆法和原填写仍保留。');
    if(proof.resets.length)detail.push(`记录保留了 ${proof.resets.length} 次重摆。这里列出最后一轮的保存成果；更早的保存与失败仍在操作记录中，第一次保存请求也没有被替换。`);
    if(attempts.slice(0,-1).some(a=>replayFracDecomposeEvidence(task,a.value)===null))detail.push('你修改后又检查了一次；较早的检查记录仍保留。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    return {title:'这次作品中的思考线索',
      observation:`你已经保存 ${proof.savedDecompositions.length} 种不同的分组；每个小份是 ${q(proof.unitValue)}，每种保存作品的分组与等式都拼回原来的 ${q(proof.totalQuantity)}。${draftMessage}`,
      connection:'把分组交换先后，为什么还是同一种拆法？试着指出等式中的每一项分别对应哪些小份。',
      detail,method:null};
  }
  if(task?.type==='x-fdpboard'){
    const source=fdpBoardBinding(task,context);if(!source)return null;
    const proof=replayFdpBoardEvidence(task,model);if(!proof)return null;
    const shape=proof.baseRepresentation==='hundred-grid'?'百格图':'圆图';
    const submitted=proof.fraction.submitted;
    const detail=['这里只核对本次记录中的涂色、擦除和当前提交；没有自动评价自由解释、独立换算、作图能力或长期掌握。'];
    if(attempts.slice(0,-1).some(a=>replayFdpBoardEvidence(task,a.value)===null))detail.unshift('你修改后又试了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    const displays=[proof.systemRepresentations.line?'数轴位置':null,
      proof.systemRepresentations.additionalCircle?'附加圆图':null].filter(Boolean);
    if(displays.length)detail.push(`系统按当前涂出的 ${proof.selectedCount}/${proof.denominator} 自动显示${displays.join('和')}；视图请求只确认显示，图中的量会随涂色更新。`);
    if(proof.viewRequests.some(view=>!view.addedToDisplay))detail.push('重复请求视图只确认显示，不增加涂色操作。');
    if(proof.resets.length)detail.push('重摆前的操作和输入记录仍保留；这里核对的是最后涂出的部分和当前提交。');
    return {title:'这次作品中的思考线索',
      observation:`当前${shape}平均分成 ${proof.denominator} 份，实际涂了 ${proof.selectedCount} 份，还有 ${proof.unselectedCount} 份未涂。你本次提交的分数 ${submitted.numerator}/${submitted.denominator}、小数 ${proof.decimal.raw} 和百分数 ${proof.percent.raw}% 都与图中涂出的 ${proof.selectedCount}/${proof.denominator} 表示同一部分。`,
      connection:fdpRatioCoreReflection(context,'如果擦去一份，哪些名字需要一起改变？试着说明整体和涂出的部分分别对应哪个数。'),
      detail,method:null};
  }
  if(task?.type==='x-samefraction'){
    const source=sameFractionBinding(task,context);if(!source)return null;
    const proof=replaySameFractionEvidence(task,model);if(!proof)return null;
    const left=proof.left.fraction.join('/'),right=proof.right.fraction.join('/'),detail=[
      '这里只核对本次实际选份、显示请求和当前提交；没有自动评价自由解释、独立证明或长期掌握。',
      `你本轮留下的预测是“${proof.currentPrediction.value}”；本次最终提交的比较是“${proof.relation}”。`
    ];
    if(attempts.slice(0,-1).some(a=>replaySameFractionEvidence(task,a.value)===null))detail.unshift('你修改后又试了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    const emptyPredictions=proof.failedRequests.filter(e=>e.action==='predict').length,
      failedRefinements=proof.failedRequests.filter(e=>e.action==='refine').length;
    if(emptyPredictions)detail.push(`记录还保留了 ${emptyPredictions} 次尚未选择比较符号的请求；空选择没有被计为第一次或本轮预测。`);
    if(failedRefinements)detail.push(`记录保留了 ${failedRefinements} 次未画出新共同网格的请求及原填写和提示；当时已有的选份与网格没有改变。`);
    if(proof.issue)detail.push('最后一次细分请求的提示仍保留；这里核对的是已有共同网格和本次提交，没有把那次失败说成成功。');
    if(proof.resets.length)detail.push(`记录保留了 ${proof.resets.length} 次重摆；第一次留下的预测“${proof.firstPrediction.value}”与本轮预测分别保留。`);
    if(proof.overlays.some(request=>request.left[0]!==proof.left.selectedCount||request.right[0]!==proof.right.selectedCount))
      detail.push('较早请求的叠图显示当时所选的量；系统随后会按你的新选择更新显示。');
    if(proof.common)detail.push(`你请求显示 ${proof.common.denominator} 等份的共同网格，由系统画出。你本次提交的新分数 ${proof.common.left.join('/')} 和 ${proof.common.right.join('/')}，分别与 ${left} 和 ${right} 等值。`);
    return {title:'这次作品中的思考线索',
      observation:`工具提供了同样大的两个整体。你当前在上边 ${proof.left.denominator} 个等份中选了 ${proof.left.selectedCount} 份（${left}），在下边 ${proof.right.denominator} 个等份中选了 ${proof.right.selectedCount} 份（${right}）。系统按当前选择自动显示叠图；你本次提交的比较是 ${left} ${proof.relation} ${right}，并选择了“两边整体一样大”。`,
      connection:'如果两边每一小份大小不同，怎样从同一个整体出发比较所选的量？试着说明，为什么只看分母还不能比较所有分数。',
      detail,method:null};
  }
  if(task?.type==='x-divtable'){
    const source=divisionBinding(task,context);if(!source)return null;
    const proof=replayDivisionEvidence(task,model);if(!proof)return null;
    const unit=power=>power>=0?['一','十','百','千','万'][power]:['十分之一','百分之一','千分之一','万分之一','十万分之一','百万分之一'][-power-1];
    const notation=proof.method.value==='short'?'紧凑':'展开乘减';
    const detail=[proof.method.origin==='task-default'?`本题题目给定${notation}记法；本轮没有记录选择记法的操作。`:
      `你在这一轮选择了${notation}记法。这表示本次使用的记录形式。`,
      '工具显示本次带下和换单位的数值示意；这里核对填写的数值，不据此评价独立画图、逐物分配或长期掌握。'];
    if(attempts.slice(0,-1).some(a=>replayDivisionEvidence(task,a.value)===null))detail.unshift('你修改后又检查了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    const wrongDigits=proof.failedRequests.filter(e=>e.action==='b14-div-step').length,
      emptyMethods=proof.failedRequests.filter(e=>e.action==='b14-method').length,
      containerLimits=proof.failedRequests.filter(e=>e.action==='b14-container').length;
    if(wrongDigits)detail.push(`记录保留了 ${wrongDigits} 次尚未对上的逐位请求，原填写和提示仍在；它们没有增加已完成位数。下面只描述后来实际完成的逐位关系。`);
    if(emptyMethods)detail.push(`记录保留了 ${emptyMethods} 次尚未选择记法的请求，没有把空选择当作一种记法。`);
    if(containerLimits)detail.push(`记录保留了 ${containerLimits} 次份数已到工具上限后的添份请求；当时份数没有变化，也不计作一次容器增加。`);
    for(const s of proof.steps)detail.push(`第${s.position+1}步，单位是${unit(s.power)}：${s.current} = ${s.quotientDigit} × ${proof.divisor} + ${s.remainder}；乘回填写 ${s.used}，余数 ${s.remainder} 小于 ${proof.divisor}。`);
    detail.push(`提交的倒算核对了整数商、除数和原单位余数：${proof.integerQuotient} × ${proof.divisor} + ${proof.remainingOriginal} = ${proof.dividend}。`);
    if(proof.answer.role==='keep')detail.push(`你提交的整数商是 ${proof.integerQuotient}，剩下 ${proof.remainingOriginal} 个原来的单位。`);
    if(proof.answer.role==='fraction')detail.push(`你提交的每份结果 ${proof.answer.raw} 与 ${proof.dividend}/${proof.divisor} 精确相等。整数部分后余 ${proof.remainingOriginal} 个原来的单位；继续平均分到每份，对应 ${proof.answer.fractionalShare.join('/')}。`);
    if(proof.answer.role==='decimal')detail.push(`你提交的每份小数 ${proof.answer.raw} 与 ${proof.dividend}/${proof.divisor} 精确相等。逐位记录到${unit(-proof.calculated.places)}，这一位的余数已经是0。`);
    if(proof.rounding){
      const r=proof.rounding,c=proof.calculated;
      detail.push(`逐位记录只到 ${c.written}，此时还余 ${c.remainder} 个${unit(-c.places)}的原量。按题目要求保留${r.places}位小数，提交的近似结果是 ${r.formatted}。`);
      detail.push(`近似值按精确分数 ${proof.dividend}/${proof.divisor} 核对，恰在中点时向上取；实际逐位操作范围仍是已记录的${c.places}位小数。`);
      if(r.precisionChosen)detail.push(`当前精度选择是${r.places}位小数，与题目要求相符。`);
    }
    if(proof.containers){
      const c=proof.containers;
      if(task.interpret==='down'&&proof.events.some(e=>e.action==='b14-container'&&e.accepted&&!e.allSelectedCanBeFull))
        detail.push('记录保留了曾经试添超过原量可装满的份数及后续调整；中间状态不作为所有份都已装满的证据。这里只核对记录的份数和数量关系，不据此还原当时的说明文字。');
      detail.push(c.minimumSufficient?`当前 ${c.count} 份每份最多 ${c.perContainer}，可放 ${c.capacity}，足够安排 ${proof.dividend}；少一份只能放 ${c.adjacentCapacity}，还不够。`:
        `当前 ${c.count} 份都是完整的 ${c.perContainer}，用去 ${c.capacity}，剩 ${proof.remainingOriginal}；再加一整份需要 ${c.adjacentCapacity}，超过原来的 ${proof.dividend}。`);
      detail.push(`本轮记录了 ${c.events.length} 次容器增减，最后份数是 ${c.count}。容器示意由工具按份数自动填充，不据此评价逐个物品的分配。`);
    }
    if(proof.resets.length)detail.push(`历史保留了 ${proof.resets.length} 次重新做；上面的逐位步骤对应最近一轮。`);
    return {title:'这次作品中的思考线索',
      observation:`你为 ${proof.dividend} ÷ ${proof.divisor} 逐位填写了商、乘回量和余数。当前商的逐位记录为 ${proof.calculated.written}${proof.steps.some(s=>s.quotientDigit===0)?'，其中的0也保留在相应数位':''}。每一步的单位和数量关系已核对。`,
      connection:divisionCoreReflection(context,proof.answer.role==='up'?
        '本题的余量也要安排，为什么整数商还不够？怎样用少一份的容量和当前容量核对？':
        proof.answer.role==='down'?
        '本题只留下完整份，为什么不能把余量当作另一整份？怎样核对当前完整份和剩余量？':
        proof.answer.role==='fraction'?
        '原单位的余量继续平均分时，每份得到多少？为什么这个分数要加在整数商上？':
        proof.answer.role==='decimal'?
        '继续把余量换成更小的单位时，商的下一位表示什么？怎样从最后余数为0确认小数结果是精确的？':
        proof.answer.role==='round'?
        '逐位记录到哪里，题目要求保留到哪里？怎样用下一位和仍有的余量判断近似值，而不把它当作精确值？':
        proof.remainingOriginal===0?
        '最后余数为0说明什么？怎样用整数商乘回除数，核对原来的总量？':
        '整数商与余数分别表示什么？为什么余数必须小于除数，怎样用商乘除数再加余数核对原量？'),detail,method:null};
  }
  if(task?.type==='x-fractioncase'){
    const source=fractionCaseBinding(task,context);if(!source)return null;
    const proof=replayFractionCaseEvidence(task,model);if(!proof)return null;
    const core=proof.construction,name=r=>r[1]===1?String(r[0]):r.join('/'),result=name(proof.quantities.result);
    const kinds={negative:'比0小',zero:'等于0',part:'在0与1之间',one:'等于1',more:'比1大'};
    const detail=['这里只核对本次记录中的选择、图示和当前提交；工具生成的图和读数不等于独立构造或证明，没有自动评价自由解释、故事的意义或长期掌握。'];
    if(attempts.slice(0,-1).some(a=>replayFractionCaseEvidence(task,a.value)===null))detail.unshift('你修改后又试了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    if(proof.failedRequests.length)detail.push(`记录保留了 ${proof.failedRequests.length} 次未被工具接受的开始或换算请求；最初填写、失败提示和原操作记录仍在，没有把失败算成成功开始或正确换算。后续纠正与当前作品分别核对。`);
    if(core.failedRequests.length)detail.push(`图示记录还保留了 ${core.failedRequests.length} 次未被工具接受的请求；这些请求没有改变当时的构造，也不计作成功接合、放组或余量显示。`);
    if(proof.estimate){
      const e=proof.estimate;
      detail.push(`最初开始时填写的范围是 ${proof.firstAttempt.low||'未填写'} 到 ${proof.firstAttempt.high||'未填写'}；本轮填写的范围是 ${e.bounds[0]} 到 ${e.bounds[1]}，包含两个端点。工具根据本轮区间中点自动记下量级估计，这不是额外一次作答。当前图示表示 ${result}，${e.inside?'在':'不在'}本轮区间内，与本次提交的判断相符；范围没有包含结果也可以如实核对。`);
    }else{
      detail.push(`最初填写的量级猜想是“${kinds[proof.firstAttempt.guess]||'未选择'}”；本轮开始填写的是“${kinds[proof.currentStart.guess]}”。工具把本轮猜想带入图示，未把它算作第二次预测；当前构造得到的量${kinds[core.resultKind]}，猜想和后来的操作分别保留。`);
    }
    if(proof.resets.length)detail.push(`你重新摆放了 ${proof.resets.length} 次，之前的记录和最初猜想仍保留；下面只描述当前留下的有效构造。`);
    let observation,connection;
    if(core.product){
      const p=core.product;
      observation=`你实际选择了 ${p.columns.length} 列和 ${p.rows.length} 行，每个小格表示 ${name(p.cellArea)} 个面积单位。工具显示交集有 ${p.cellCount} 小格，合计 ${result} 个面积单位；行列选择、交集面积与当前填写的答案分别核对。`;
      connection='情境中的两个量各对应哪一边的小份？换一种等值分法时，每格的面积和格数怎样一起改变？';
      if(!p.contiguousColumns||!p.contiguousRows)detail.push('这次包含不连续的行或列；核对的是所有交集小格的面积，没有把它们当作一块连续长方形。');
    }else if(core.division){
      const d=core.division;
      observation=`你选中了 ${d.originalPieces} 小份作为原来的量、${d.groupPieces} 小份作为一组的量，每小份是 ${name(core.common.unit)}。当前构造记录了 ${d.wholeGroups} 次有效放组，工具显示余下 ${d.remainingPieces} 小份；余量是原单位的 ${name(d.remainingAmount)}，也是一组的 ${name(d.fractionOfGroup)}。${d.wholeGroups} 整组加上这一部分，与当前填写的 ${result} 相符。`;
      connection='在这个情境里，答案数的是多少个什么？不足一组的余量，相对原单位和相对一组各怎样命名？';
    }else{
      const c=core.combination,unit=name(core.common.unit);
      observation=`你把情境中的两个量分别表示为 ${c.leftCount} 个 ${unit} 和 ${c.rightCount} 个 ${unit}。点击“${c.operator==='+'?'把两部分接起来':'从第一部分拿走第二部分'}”后，工具显示 ${c.resultCount} 个 ${unit}，表示 ${result}；原量、实际选份、共同单位与当前答案分别核对。`;
      connection='情境中哪些量被接起来或拿走？换成同样大的小份时，怎样保持每个原量不变？';
    }
    if(proof.simple)detail.push(`本次提交的最简名字 ${proof.simple.raw} 与图示结果等值；这里只核对填写的名字，没有把它记成一次独立约分操作。`);
    if(proof.mixed)detail.push(`本次提交的整份 ${proof.mixed.submitted.whole} 和余下部分 ${proof.mixed.submitted.part}，分别表示 ${proof.mixed.whole} 整与 ${name(proof.mixed.part)} 个原单位，合在一起与当前结果相符。`);
    if(proof.tile)detail.push(`本次提交的每格面积 ${proof.tile.submitted.tile} 和格数 ${proof.tile.submitted.count}，与实际交集的单位 ${name(proof.tile.unit)}、${proof.tile.count} 小格相符；填写这些数本身不是额外一次构造。`);
    if(proof.inverse)detail.push(`本次提交的算式 ${proof.inverse.raw} 已核对：组数 ${name(proof.inverse.result)} 与每组的量 ${name(proof.inverse.group)} 相乘，等于原来的量 ${name(proof.inverse.total)}。这里只核对提交的关系，没有把算式当成另外一次计算操作。`);
    if(proof.normalized){
      const n=proof.normalized,factor=name(n.factor);
      detail.push(`你请求工具显示换算；本次记录的两边同乘 ${factor}：${name(proof.quantities.a)} × ${factor} = ${name(n.scaledA)}，${name(proof.quantities.b)} × ${factor} = 1。两边使用相同倍数，商保持不变。这里核对的是与已完成图示兼容的换算关系，不能确定换算发生的精确时刻。`);
    }
    // Keep the reflection on the mathematical relationship that this exact
    // source asked the learner to investigate, not just the widget operation.
    if(proof.normalized)connection='把每组的量变成1时，原来的量和每组的量为什么要同乘一个数？怎样用放组的结果核对商没有改变？';
    else if(context.sessionId==='fractionsanity'&&context.index===1)
      connection='为什么把分子和分母分别相加不一定能得到正确的和？试着用共同小份和最初的估计检查。';
    else if(context.sessionId==='fractionsanity'&&context.index===3)
      connection='精确结果落在最初估计的范围内吗？如果没有落在里面，下次怎样调整估计并如实核对？';
    else if(context.sessionId==='fractionrecipe'&&[0,1].includes(context.index))
      connection='每份配方的用量和要做的份数各对应图中的哪个方向？怎样用交集所表示的量说明实际需要多少杯？';
    else if(context.sessionId==='fractionrecipe'&&context.index===2)
      connection='在你填写的故事里，两个量各表示什么？图中的交集怎样对应你所求的量？';
    if(proof.storyProvided)detail.push('你填写的故事仍然保留；这里没有自动判断故事是否完整说明了数学关系。');
    const coreKey=context.sessionId+':'+context.index;
    if(Object.hasOwn(FRACTION_CASE_CORE_REFLECTIONS,coreKey))connection=FRACTION_CASE_CORE_REFLECTIONS[coreKey];
    return {title:'这次作品中的思考线索',observation,connection,detail,method:null};
  }
  if(task?.type==='x-fracoperations'){
    const source=fractionOperationsBinding(task,context);if(!source)return null;
    const proof=replayFractionOperationsEvidence(task,model);if(!proof)return null;
    const name=r=>r[1]===1?String(r[0]):r.join('/'),result=name(proof.quantities.result);
    const detail=['这里只核对本次记录中的选份、操作和当前提交；工具生成的结果图不等于独立构造或证明，没有自动评价自由解释或长期掌握。'];
    if(attempts.slice(0,-1).some(a=>replayFractionOperationsEvidence(task,a.value)===null))detail.unshift('你修改后又试了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    const kinds={negative:'比0小',zero:'等于0',part:'在0与1之间',one:'等于1',more:'比1大'};
    detail.push(`最初记录的估计是“${kinds[proof.firstPrediction]}”；当前构造得到的量${kinds[proof.resultKind]}。估计与构造结果分别保留。`);
    if(proof.resets.length)detail.push(`你重置了 ${proof.resets.length} 次，之前的操作和最初估计仍保留；下面只描述当前留下的有效构造。`);
    const emptyPredictions=proof.failedRequests.filter(e=>e.action==='predict-op').length,
      unfinishedRequests=proof.failedRequests.length-emptyPredictions;
    if(emptyPredictions)detail.push(`记录保留了 ${emptyPredictions} 次空选择请求；它们没有留下估计，也没有改变作品。`);
    if(unfinishedRequests)detail.push(`记录保留了 ${unfinishedRequests} 次尚未完成的请求；这些请求没有改变当时的构造，也不计作成功接合、放组或余量显示。后续实际纠正与当前作品分别核对。`);
    let observation,connection;
    if(proof.product){
      const p=proof.product;
      observation=`你实际选择了 ${p.columns.length} 列和 ${p.rows.length} 行，每个小格表示 ${name(p.cellArea)}。工具显示两种选择的交集共 ${p.cellCount} 小格，表示 ${result}；所选行列、交集面积与当前答案已分别核对。`;
      connection=proof.resultKind==='more'?
        `横着选的 ${p.columns.length} 列和竖着选的 ${p.rows.length} 行怎样确定交集的小格数？每格是 ${name(p.cellArea)}，多少格合成一个整体，为什么这次的结果超过1？`:
        `横着选的 ${p.columns.length} 列和竖着选的 ${p.rows.length} 行怎样确定交集的小格数？每格是 ${name(p.cellArea)}，怎样用小格数和每格大小说明乘积？`;
      if(!p.contiguousColumns||!p.contiguousRows)detail.push('这次有不连续的选择；核对的是所有交集小格的面积，不把它们冒充一块连续的长方形。');
    }else if(proof.division){
      const d=proof.division;
      observation=`你选出了 ${d.originalPieces} 小份作为被分的量、${d.groupPieces} 小份作为每组的量，每小份是 ${name(proof.common.unit)}。当前构造记录了 ${d.wholeGroups} 次有效放组；工具显示还余 ${d.remainingPieces} 小份。余量是原来单位的 ${name(d.remainingAmount)}，也是一组的 ${name(d.fractionOfGroup)}；${d.wholeGroups} 整组加上这一部分，与填写的 ${result} 相符。`;
      connection=d.remainingPieces===0?
        `每组有 ${d.groupPieces} 小份，原来有 ${d.originalPieces} 小份。为什么正好能放 ${d.wholeGroups} 整组，没有余量？怎样用组数乘回每组的量检查？`:
        `还余 ${d.remainingPieces} 小份。为什么相对原来的整体是 ${name(d.remainingAmount)}，相对一组却是 ${name(d.fractionOfGroup)}？商里的零头表示哪一个量？`;
    }else{
      const c=proof.combination,unit=name(proof.common.unit);
      observation=`你在同一单位下分别选中了 ${c.leftCount} 个 ${unit} 和 ${c.rightCount} 个 ${unit}。点击“${c.operator==='+'?'把两部分接起来':'从第一部分拿走第二部分'}”后，工具显示 ${c.resultCount} 个 ${unit}，表示 ${result}；两边原量、共同单位和当前答案已分别核对。`;
      connection=c.operator==='-'?
        `为什么两边要换成同样大的小份？从 ${c.leftCount} 个 ${unit} 中拿走 ${c.rightCount} 个，剩下的每个小份为什么仍是 ${unit}？`:
        c.resultCount>=proof.common.denominator?
        `接起来时为什么可以直接加小份的个数？每 ${proof.common.denominator} 个 ${unit} 合成一个整体，这次合成几个整体，还剩几个小份？`:
        `为什么接起来时只加同样大的小份的个数，而每个小份仍是 ${unit}？怎样用小份数说明总量？`;
    }
    const coreKey=context.sessionId+':'+context.index;
    if(Object.hasOwn(FRACTION_OPERATIONS_CORE_REFLECTIONS,coreKey))connection=FRACTION_OPERATIONS_CORE_REFLECTIONS[coreKey];
    return {title:'这次作品中的思考线索',observation,connection,detail,method:null};
  }
  if(task?.type==='x-portiongroups'){
    const source=portionGroupsBinding(task,context);if(!source)return null;
    const proof=replayPortionGroupsEvidence(task,model);if(!proof)return null;
    const detail=['这里只核对本次记录中物品的身份、分放、所选的组和当前提交；没有自动评价自由解释、独立计算步骤或长期掌握。'];
    if(attempts.slice(0,-1).some(a=>replayPortionGroupsEvidence(task,a.value)===null))detail.unshift('你修改后又试了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    detail.push(`按组来看，当前选了 ${proof.fraction.groups[0]}/${proof.fraction.groups[1]}；按物品来看，当前选了 ${proof.fraction.tokens[0]}/${proof.fraction.tokens[1]}。这里的整体都是全部 ${proof.total} 颗物品，不能只把未选中的物品当作整体。`);
    if(proof.fraction.submitted){
      const name=proof.fraction.submitted;
      detail.push(`你提交的分数 ${name.numerator}/${name.denominator} 与这部分等值；这个分数的写法和实际选中的 ${proof.selectedGroups.length} 组、全部 ${proof.partitions} 组已分别核对。`);
    }
    if(proof.equation)detail.push(`你提交的等式 ${proof.equation.raw} 与当前分组数量相符；等式是本次填写的关系，本控件没有记录一个独立的计算过程。`);
    if(proof.confirmations.length)detail.push(`记录中还有 ${proof.confirmations.length} 次点击已在当前组里的物品；这些点击没有换组，也没有增加或取走物品，不算新的移动。`);
    if(proof.resets.length)detail.push(`你按过 ${proof.resets.length} 次重新摆；之前的事件仍保留，当前分组按最后留下的物品位置核对。`);
    return {title:'这次作品中的思考线索',
      observation:`这次的 ${proof.total} 颗物品最终分成 ${proof.partitions} 组，每组 ${proof.each} 颗。你当前选中了 ${proof.selectedGroups.length} 组，包含 ${proof.selectedTotal} 颗；未选中的还有 ${proof.unselectedTotal} 颗。每颗物品只有一个位置；每次分放后，各组里的物品加上尚未分放的物品，总量保持一致。`,
      // These native source positions are already verified by portionGroupsBinding.
      // Match the reflection to their actual mathematical goals, not just the shared widget.
      connection:({
        'halfpaper:0':'如果8颗分成3颗和5颗两组，为什么都不能叫整个的一半？怎样分才一样多？',
        'quarterpaper:1':'12颗平均分4组和每4颗装一组，有什么不同？哪一种分法的一组是整个的四分之一？',
        'setfractions:0':'10÷2与1/2×10为什么都能表示取一半？算式里的2和图上的两组怎样对应？',
        'setfractions:2':'15的三分之一与10的二分之一都是5颗。为什么分数不同，取出的颗数却可以一样多？',
        'unitsets:0':'为什么一组是整个的四分之一，而不只是任意3颗？另外三组和这一组合起来是多少颗？',
        'unitsets:1':'同样是12颗分四等份，取一份和取三份有什么不同？为什么取三份的颗数是一份的3倍？',
        'unitsets:2':'按组数写成1/4，按颗数写成3/12，为什么是同一个分数？分母为什么不是没选中的9颗？',
        'unitsets:3':'12颗取四分之三是9颗，20颗取四分之三是15颗。为什么分数相同，取出的颗数不同？',
        'nonunitamount:0':'20÷5求出的4表示什么？为什么还要把3个这样的份接起来，才是20的3/5？',
        'nonunitamount:1':'18÷3×2中的3和2分别对应图上的什么？怎样用每份6颗解释最后的12颗？',
        'nonunitamount:2':'24÷8只找到了哪一份？3份八分之一为什么是3×3颗，而不是3颗？',
        'precise38:0':'三份四分之一和四分之三为什么是同一个量？请用全部四组和选中的三组说明。',
        'multiShape38:2':'20的一半是10颗。为什么3/5比1/2大，所以取出的12颗应该比10颗多？'
      })[context.sessionId+':'+context.index]||'为什么选中的组数与全部组数的比，等于选中的颗数与全部颗数的比？',
      detail,method:null};
  }
  if(task?.type==='x-estimatecheck'){
    const source=estimateBinding(task,context);if(!source)return null;
    const proof=replayEstimateEvidence(task,model);if(!proof)return null;
    const detail=[`这里只核对保留的 ${proof.estimateEventCount} 次估计提交、最后成功锁定的估计与这次提交的数值关系；没有自动评价自由解释、独立逆算过程或长期掌握。`];
    if(proof.failedEstimateCount)detail.unshift(`记录中保留了 ${proof.failedEstimateCount} 次尚未锁定的估计提交；你随后更正并成功锁定。首尝试仍然保留，没有被后来的估计覆盖。`);
    if(attempts.slice(0,-1).some(a=>replayEstimateEvidence(task,a.value)===null))detail.unshift('你修改后又试了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    detail.push(`系统依据你选择的间隔推得范围：结果${proof.bounds.lowerInclusive?'不小于':'大于'} ${proof.display.low}，小于 ${proof.display.high}。这个范围由系统推导，没有据此判断你已自行构造或证明了范围。`);
    detail.push(`你提交的逆运算等式是 ${proof.display.inverse}，其中的数量关系成立；本控件没有记录一个独立的逆运算操作过程。`);
    if(proof.accuracy)detail.push('这次选择的间隔满足题目事先要求的误差保证；不能只凭这一次碰巧接近就换用更粗的间隔。');
    if(proof.claim)detail.push(proof.claim.plausible?
      `给出的 ${proof.display.claim} 落在这个估计范围内，属于可能的结果。${proof.claim.exactCorrect?'它也与本题精确结果相同。':`但 ${proof.display.claim} 不等于本题精确结果 ${proof.display.answer}，可能并不代表精确正确。`}`:
      `给出的 ${proof.display.claim} 不在这个估计范围内；本次提交的“不可能”与这个范围相符。`);
    return {title:'这次作品中的思考线索',
      observation:`你最后成功锁定的间隔是 ${proof.display.unit}，把 ${proof.display.values[0]}、${proof.display.values[1]} 分别取为 ${proof.display.rounded[0]}、${proof.display.rounded[1]}，留下估计 ${proof.display.rounded[0]} ${proof.operation==='+'?'+':'−'} ${proof.display.rounded[1]} = ${proof.display.estimate}。当前填写的精确结果是 ${proof.display.answer}；估计记录和精算结果已分别核对。`,
      connection:remainingLegacyCoreReflection(context,'如果把间隔换细一些，估计范围会怎样变化？一个数落在范围内，为什么还需要精算？'),
      detail,method:null};
  }
  if(task?.type==='x-storyledger'){
    const source=storyLedgerBinding(task,context);if(!source)return null;
    const proof=replayStoryLedgerEvidence(task,model);if(!proof)return null;
    const places=String(proof.scale).length-1,display=n=>{
      const value=BigInt(n),negative=value<0n,a=negative?-value:value;
      return (negative?'-':'')+String(a/BigInt(proof.scale))+(places?'.'+String(a%BigInt(proof.scale)).padStart(places,'0'):'');
    };
    const equations=proof.accepted.map(e=>`${display(e.balanceBefore)} ${e.expectedOperation==='+'?'+':'−'} ${display(e.expectedAmount)} = ${display(e.balanceAfter)}`);
    const quantity=source.role==='remaining-goal'?'距离目标还差的数量':source.role==='smaller-comparison'?'比较中要找的较小数量':source.role==='remaining-length'?'余下的长度':'账本里留下的数量';
    const observation=`这次保留的记录从 ${display(proof.start)} ${proof.unit} 开始，依次提交了 ${equations.join('；')}。${quantity}最后是 ${display(proof.end)} ${proof.unit}；每条被保存的结果都与下一件事的起点接上。`;
    const detail=['这里只描述保留的逐步提交与当前已检查作品，不把填写结果当作逐件操作、独立证明或长期掌握；没有自动评价自由解释。'];
    if(proof.failed.length)detail.push(`保留的记录中有 ${proof.failed.length} 次未推进的提交：它们没有改变当时的数量或进入下一件事；随后同一步的更正仍保留，首尝试与后来保存的正确条目分别核对。`);
    if(record.support)detail.push('你看过提示或比较反馈。');
    if(source.role==='smaller-comparison')detail.push('这里用已知较大的数量减去两者的差，求较小数量；提交的减法不表示实际拿走了物品。');
    if(source.role==='remaining-goal')detail.push('这里追踪距离目标还差多少；继续收集会减小这个差额，没有把它当成已收集数量在减少。');
    detail.push('你选择的“在心里想”“画一画或写下来”或“借助计算工具”只作为自己的方法记录保留，这里没有验证实际心算、书写或工具使用过程。');
    return {title:'这次作品中的思考线索',observation,detail,connection:remainingLegacyCoreReflection(context,source.role==='remaining-goal'?'如果再收集一些，剩余差额怎样变？怎样用目标和已收集量检查它？':'如果漏掉中间一件事，后面的起点会怎样变化？你可以怎样检查每一步的数量关系？'),method:null};
  }
  if(task?.type==='x-joinstory'){
    const source=joinStoryBinding(task,context);if(!source)return null;
    const proof=replayJoinStoryEvidence(task,model);if(!proof)return null;
    const d=proof.latest,p=proof.firstPrediction,first=proof.demonstrations[0];
    const role=p.role==='a'?'原来的一堆':p.role==='b'?(task.op==='+'?'另一部分':'要取走的数量'):task.compare?'两排相差的数量':'合并或取走后的数量';
    const relation=r=>`${r.a} ${r.op==='+'?'+':'−'} ${r.b} = ${r.result}`;
    const detail=[
      `记录中保留了 ${proof.demonstrations.length} 次演示请求和 ${proof.swaps.length} 次交换显示；数量图和演示结果由系统生成。`,
      `首次留下的猜想是 ${p.value}。本题要找的是${role}，当前作品核对得到 ${p.expected}，与这个猜想${p.correct?'相同':'不同'}。`,
      '这里只核对保存的演示请求、交换和当前提交；没有记录逐颗操作或每一次尝试，也没有自动评价自由解释、独立证明或长期掌握。'
    ];
    if(!first.matchesTask&&first.guess.displayExpected!==null)detail.push(`最初那次探索记录的是 ${relation(first)}；其中对应猜想框的量是 ${first.guess.displayExpected}，与当时猜想${first.guess.matchesDisplay?'相同':'不同'}。这次探索与本题所求的量分别核对。`);
    if(proof.insufficientAttempts.length)detail.push(`记录中还保留了 ${proof.insufficientAttempts.length} 次物品不够拿的尝试；这些请求没有被当作成功取走，也没有把负数说成实物剩余。后面的演示和当前算式另外核对。`);
    if(proof.limitedDisplays.length)detail.push(`有 ${proof.limitedDisplays.length} 次早先预览没有完整对应请求的数量或动作；这些记录仍然保留，不用它们判断数量关系。这里核对的是最后与题目对应的演示和算式。`);
    if(proof.demonstrations.some(e=>!e.matchesTask))detail.push('其他数量或动作的探索仍保留在记录中；当前算式核对最新一次符合题目条件的演示。');
    if(proof.demonstrations.some(e=>e.sameAsPreviousRecordedDisplay))detail.push('你又请求过相同数量和动作的演示；这些请求没有被累计成更多物品。');
    if(proof.reference)detail.push(`另一边的 ${proof.reference.parts[0]} 与 ${proof.reference.parts[1]} 是工具给定的参照，共 ${proof.reference.total}；你当前提交的等式把演示中的两部分与这个参照对应。`);
    if(proof.swaps.length){
      const current=proof.currentDisplay;
      if(current.kind==='insufficient')detail.push(`交换后的当前显示从 ${current.available} 个中尝试取走 ${current.requested} 个。系统最多划去已有的 ${current.shownRemoved} 个，仍少 ${current.missing} 个，实物不够；你提交的选择也表示“不够”。`);
      else detail.push(`交换后的当前显示是 ${current.parts[0]} 与 ${current.parts[1]}，系统显示总数仍为 ${current.total}。你提交的交换后算式是「${proof.submitted.otherEquation.raw}」。`);
    }
    if(attempts.length>1)detail.push('以前的提交仍保留；这里描述的是最新一次检查的完整作品。');
    if(record.support)detail.push('你打开过提示或比较反馈。');
    const observation=d.display.kind==='comparison'?
      `最后一次记录的演示使用 ${d.a} 与 ${d.b} 两排。系统配对显示 ${d.display.paired} 对，第一排还多 ${d.display.leftUnpaired} 个；这是数量比较。当前提交的算式「${proof.submitted.equation.raw}」与这些数量对应。`:
      d.op==='+'?`最后一次记录的演示选择 ${d.a} 与 ${d.b} 两部分，系统显示合起来共 ${d.result} 个${d.b===0?'；增加0个，数量保持不变':''}。当前提交的算式「${proof.submitted.equation.raw}」与这次演示对应。`:
      `最后一次记录的演示从 ${d.a} 个中表示取走 ${d.b} 个，系统图显示还剩 ${d.result} 个${d.b===0?'；取走0个，数量保持不变':''}。当前提交的算式「${proof.submitted.equation.raw}」与这次演示对应。`;
    return{title:'这次作品中的思考线索',observation,
      connection:task.compare?'如果两排一样多，配对后会留下多少？怎样用算式说明？':
        task.swap?'交换两部分后，合并与取走各会怎样？试着说明数量相同与实物够不够的区别。':
        task.hidden?'把找到的那一部分代回完整故事，怎样核对它和已知数量的关系？':
        '如果只改变其中一部分，演示的结果和写下的算式怎样一起改变？',detail,method:null};
  }
  if(task?.type==='x-g25-turn'){
    const source=angleBinding(task,context);if(!source)return null;
    const proof=replayAngleEvidence(task,model);if(!proof)return null;
    const detail=['这里只核对本次指定并留下的开口、边长等级与当前回答；没有自动评价自由解释、独立连续推导或长期掌握。'];
    if(proof.failedRequests.length)detail.push(`记录中保留了 ${proof.failedRequests.length} 次没有改变开口或边长的失败请求；原来的输入和提示仍在，这些请求没有被算作转动或新增记录。`);
    if(proof.confirmations)detail.push(`相同开口、边长或记录的重复确认也已保留，没有重复累计角度或记录。`);
    if(attempts.slice(0,-1).some(a=>replayAngleEvidence(task,a.value)===null))detail.unshift('你修改后又试了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    if(proof.lengthComparison)detail.push(`你分别留下了短边、长边时同为 ${proof.lengthComparison.angle}° 的记录；改变边的长短没有改变这两份记录中的开口。`);
    if(proof.cross)detail.push(`按当前 ${proof.cross.angle}° 的开口核对，对顶角为 ${proof.cross.opposite}°，邻角为 ${proof.cross.adjacent}°；相邻两角合计180°，交点周围四角合计360°。`);
    if(proof.differences.length)detail.push(`本题指定的目标记录之间的差为：${proof.differences.map(r=>`${r.to}° − ${r.from}° = ${r.difference}°`).join('；')}。这些是记录间的数量关系。`);
    if(proof.triangle)detail.push(`按这些累计开口得到的三部分为 ${proof.triangle.parts.join('°、')}°，合计 ${proof.triangle.sum}°，超过三角形内角和180°。本次没有实际构造三角形。`);
    if(proof.advances.length)detail.push(`按钮留下的实际变化包括：${proof.advances.slice(0,5).map(r=>r.wrapped?'从整圈到下一圈的90°位置':`${r.from}° 到 ${r.to}°，增加 ${r.degrees}°`).join('；')}${proof.advances.length>5?'；其余变化也已逐条核对':''}。`);
    return {title:'这次作品中的思考线索',
      observation:`你按先后留下了本题要求的开口 ${proof.targetRecords.map(r=>r.angle+'°').join('、')}；当前控件的开口为 ${proof.angle}°。实际操作、保存的记录与这次填写的关系已分别核对。`,
      // Reflections correspond to each already-admitted native angle task.
      connection:({
        "anglecorner:0":"60°的两条边画长后，为什么开口仍是60°？如果只改变转过的角度，又会怎样？",
        "anglecorner:1":"半圈比四分之一圈多转了多少度？用90°和180°说明为什么开口更大。",
        "angleparts:0":"橙色边转到另一个位置时，两条边的共同起点在哪里？为什么顶点不是边的末端？",
        "angleparts:2":"同样是120°，边可以画得很长或很短。为什么比较角的大小不能比较边长？",
        "rightcheck:2":"每转90°记一次，为什么两个直角是半圈、四个直角是一整圈？",
        "anglestraight:0":"从180°再转到360°，还要转多少度？为什么两个半圈合成一整圈？",
        "anglestraight:2":"同两条边之间，转过270°后另一侧的开口是多少？为什么两侧开口合计360°？",
        "degreeunit:0":"一整圈有360个一度，平均分成四份，每份为什么是90°？",
        "degreeunit:1":"45°包含多少个一度？它和90°的直角有什么数量关系？",
        "degreeunit:2":"把90°的两条边画长，为什么度数仍是90°？怎样用四分之一圈说明？",
        "angleadd:0":"已知半圈180°和其中65°，怎样用相加与相减检查剩下的115°？",
        "angleadd:1":"从35°转到75°只增加了40°。为什么75°是两部分合起来，而不是新增加的开口？",
        "angleadd:2":"120°与90°先合成210°，怎样用一整圈减去210°找到余下的开口？",
        "anglearound:0":"直线的一侧为什么是180°，而围绕一点的全部开口是360°？两者怎样联系？",
        "anglearound:1":"把开口从60°变成120°，对面的角和与它合成直线的邻角分别怎样变？",
        "anglearound:2":"270°是三个直角，再加几个直角才是一整圈？怎样用度数检查？",
        "anglecross:0":"开口从60°变到100°时，对顶角和邻角怎样变化？为什么四个角的总和仍是360°？",
        "anglecross:1":"只知道65°时，怎样用对顶角相等、相邻两角合成直线分别求另外两个不同位置的角？",
        "anglecross:2":"四个角什么时候才会都一样大？为什么120°时对顶角相等但邻角不相等？",
        "anglechain:0":"从65°找到115°用的是哪条关系？找到65°的对顶角又用哪条关系？",
        "anglechain:1":"如果先找115°的对顶角，再找邻角，结果与先找邻角有什么联系？每一步用了哪条关系？",
        "anglechain:2":"45°与135°为什么能合成直线？为什么不能说相交处任意两个角相加都是180°？",
        "trianglepossible:6":"100°、50°、40°合起来是190°，比三角形内角和多多少？如果只减小最后一个角，改成多少才满足180°？"
      })[context.sessionId+':'+context.index]||(proof.lengthComparison?'保持开口不动，只把两条边画长些，哪些记录会变？':'如果换一个开口，怎样用已记录的角度解释它与半圈、整圈或相邻开口的关系？'),
      detail,method:null};
  }
  if(task?.type==='x-p24-transform'){
    const source=transformBinding(task,context);if(!source)return null;
    const proof=replayTransformEvidence(task,model);if(!proof)return null;
    const detail=['这里只核对本次选择的变换参数、工具生成的对应坐标和当前提交；没有自动评价自由解释、独立作图、独立量取或长期掌握。'];
    if(proof.failedRequests.length)detail.push(`记录中保留了 ${proof.failedRequests.length} 次尚未形成预测或变换的请求；这些失败没有被当作成功变换，也没有覆盖首次留下的输入。`);
    if(proof.confirmations)detail.push(`相同图形或读数的重复确认仍在记录中，没有被累计成新的图形变化或独立测量。`);
    if(attempts.slice(0,-1).some(a=>replayTransformEvidence(task,a.value)===null))detail.unshift('你修改后又试了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    detail.push(proof.prediction.correct?'你留下的有效坐标猜想与这次第一个对应点相符。':'你留下的有效坐标猜想与这次第一个对应点不同；猜想和后来的操作已分别核对。');
    if(proof.invariants.edgeSquared.length)detail.push(`按实际对应点核对，对应边长是原来的 ${proof.display.lengthFactor} 倍；边长平方是原来的 ${proof.display.squaredLengthFactor} 倍。`);
    if(proof.invariants.anglesPreserved)detail.push('这些对应点形成的角保持相同；这只核对本次图形。');
    if(proof.measurementCount)detail.push(`你请求工具显示过 ${proof.measurementCount} 次读数；这些读数由工具生成，没有据此判断你已独立量取。`);
    const pairs=proof.display.sourcePoints.map((point,i)=>`${point} → ${proof.display.imagePoints[i]}`);
    return {title:'这次作品中的思考线索',
      observation:`你最后选择了${proof.display.operation}。工具每次都从原图计算，当前对应点是 ${pairs.join('；')}。实际记录中的 ${proof.operationCount} 次变换参数与对应坐标已逐一核对。`,
      // Distinguish coordinate rules, mirror lines, centers and similarity.
      connection:({
        "pointmove:0":"点A向右3格时，为什么横坐标加3而纵坐标不变？如果改成向左3格呢？",
        "pointmove:1":"三角形每个点都向右4格、向上2格。怎样从三个对应点检查它们遵循同一移动规则？",
        "pointmove:2":"向右3格、向上2格，怎样分别计算新横坐标与新纵坐标？如果只向上走，哪个坐标不变？",
        "gridmotion:0":"整个三角形平移后，为什么对应边长不变？用各点相同的移动方向和距离说明。",
        "gridmotion:1":"沿竖轴反射时，为什么横坐标变号而纵坐标不变？对应点到竖轴的距离怎样比较？",
        "gridmotion:2":"绕原点逆时针转90°时，各点离原点的距离怎样变化？改成顺时针转90°，终点会一样吗？",
        "flipandmove:0":"沿竖轴翻过去后，A的横坐标和纵坐标分别怎样变化？为什么对应边长不变？",
        "flipandmove:1":"如果每个顶点都加上相同的横向3格和竖向2格，为什么图形不会被拉长或缩短？",
        "flipandmove:2":"沿横轴反射后，位置与朝向怎样变化？为什么对应边长和对应角仍相等？",
        "geometrylab:0":"平移前后，对应点之间的移动量相同。怎样用对应边的长度检验图形的大小是否保持？",
        "geometrylab:1":"反射前后，怎样用镜线两侧对应点的距离与对应角说明形状没有改变？",
        "geometrylab:2":"以A点为旋转中心，为什么A的位置不变？其他点旋转后到A的距离怎样变化？",
        "axisrules:0":"向右3格、向下2格，为什么横坐标加3而纵坐标减2？向左和向上又怎样写？",
        "axisrules:1":"以横轴为镜子，为什么纵坐标变号而横坐标不变？如果一个点就在横轴上呢？",
        "axisrules:2":"以竖轴为镜子，为什么横坐标变号而纵坐标不变？如果一个点就在竖轴上呢？",
        "gridchange:0":"沿y=x反射时，为什么横坐标和纵坐标交换？原来就在y=x上的点会怎样？",
        "gridchange:1":"绕(1,1)旋转与绕原点旋转有什么不同？怎样先确定点相对于旋转中心的位置？",
        "gridchange:2":"向左2格、向上3格时，怎样逐点核对横坐标减2、纵坐标加3？对应边为什么不变长？",
        "growshape:0":"以原点放大到2倍时，各点到中心的距离与对应边长都怎样变化？为什么对应角不变成2倍？",
        "growshape:1":"3变成6、5变成10，为什么这是同一个放大倍数？如果每条边都加3，还能保持原来的形状吗？",
        "growshape:2":"以(1,1)为中心放大2倍，要比较的是到中心的距离。为什么3×5变成8×10不是同一个放大倍数？",
        "similar37:1":"三角形放大到2倍时，对应边长与对应角分别怎样变化？怎样区别边长变2倍和角度变2倍？",
        "tooladv39:1":"点A向右3格后，怎样从原坐标预测横坐标和纵坐标？工具生成的位置能怎样帮助检查猜想？"
      })[context.sessionId+':'+context.index]||'如果换一个点或换一种参数，怎样先猜它的对应位置？试着说明哪些量会改变，哪些量会保持。',
      detail,method:null};
  }
  if(task?.type==='x-mulgroups'){
    const source=groupsBinding(task,context);if(!source)return null;
    const proof=replayGroupsEvidence(task,model);if(!proof)return null;
    const detail=[proof.total===0?'这里只核对本次记录中空容器的数量、每份0和当前提交；没有自动评价自由解释、独立建模或长期掌握。':'这里只核对本次记录中物品的身份、实际分放和当前提交；没有自动评价自由解释、独立建模或长期掌握。'];
    if(proof.history.resetCount)detail.push(`你重新摆了 ${proof.history.resetCount} 次。下面核对最后一轮的物品；前面的摆放和重新开始记录也已逐条核对。`);
    if(proof.history.failedRequests.length)detail.push(`记录中有 ${proof.history.failedRequests.length} 次请求没有被教具采纳；它们保留在尝试中，没有算作物品移动或增加。`);
    if(attempts.slice(0,-1).some(a=>replayGroupsEvidence(task,a.value)===null))detail.unshift('你修改后又试了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    if(proof.rounds)detail.push(`你实际逐轮分了 ${proof.rounds} 轮，每轮给每份一个；每个物品的去向都已核对。`);
    if(proof.remainder)detail.push(`桌上剩下 ${proof.remainder} 个，比 ${proof.groups} 份少，已经不够每份再分一个。`);
    if(proof.each===0)detail.push(`你实际建立了 ${proof.groups} 份空的容器；每份0个，合在一起仍是0个。`);
    const role=proof.resultRole==='total'?'全部物品的总量':proof.resultRole==='each'?'每份的数量':'份数';
    return {title:'这次作品中的思考线索',
      observation:proof.total===0?`你实际建立了 ${proof.groups} 份空容器，每份0个，合计0个。填写的 ${proof.result} 表示${role}；容器数量、等量关系和算式已分别核对。`:`你${proof.mode==='build'?'实际建立并放入物品':'实际分放原有的物品'}，最后有 ${proof.groups} 份，每份 ${proof.each} 个${proof.remainder?`，桌上剩下 ${proof.remainder} 个`:''}，合计 ${proof.total} 个。每个物品只在一个位置，分放时没有漏算或重复计算。填写的 ${proof.result} 表示${role}；分放、等量关系和算式已分别核对。`,
      connection:remainingLegacyCoreReflection(context,proof.mode==='build'?'如果份数不变、每份多一个，总量会怎样改变？每份都是0时又怎样？':'同一个总量，已知份数与已知每份数量时，答案分别在说什么？试着用实际物品说明。'),
      detail,method:null};
  }
  if(task?.type==='x-fracorder'){
    const source=fractionOrderBinding(task,context);if(!source)return null;
    const proof=replayFractionOrderEvidence(task,model);if(!proof)return null;
    const sign=proof.direction==='descending'?' ≥ ':' ≤ ',detail=[
      '这里只核对本次记录中的涂份、定位和比较操作；没有自动评价自由解释、独立证明或长期掌握。'
    ];
    if(proof.history.resetCount)detail.push(`你重新摆了 ${proof.history.resetCount} 次；先前预测和操作都保留，下面描述最后一轮的构造。`);
    if(proof.history.failedRequests.length)detail.push(`有 ${proof.history.failedRequests.length} 次请求未改变相应构造；失败请求与后来的有效操作分别核对，没有把它们当成成功定位或改名。`);
    if(proof.history.placementAttempts.some(p=>!p.matchesCard))detail.push('记录中曾试过其他位置；这些尝试与当前核对正确的位置分别保留。');
    if(attempts.slice(0,-1).some(a=>replayFractionOrderEvidence(task,a.value)===null))detail.unshift('你修改后又试了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    if(proof.aligned)detail.push('你实际把原来不一样长的整体对齐，再比较它们表示的量。');
    if(proof.common)detail.push(`你把每个整体分成 ${proof.common.denominator} 个相同的小份，并记录等量的新名字：${proof.common.renames.map(r=>`${r.card} = ${r.name}`).join('；')}。`);
    if(proof.gaps)detail.push(`你分别核对了离1的差：${proof.gaps.map(r=>`${r.card} 还差 ${r.distance}`).join('；')}。`);
    if(proof.benchmarks)detail.push(`你还实际记录了与一半的比较：${proof.benchmarks.map(r=>`${r.card} ${r.relation} 1/2`).join('；')}。在一半的同一边时，只凭这一点还不能决定完整顺序。`);
    return {title:'这次作品中的思考线索',
      observation:`你实际构造并在同一单位的数轴上定位了 ${proof.cards.join('、')}；每个量的涂份和位置已分别核对。当前排出的顺序是 ${proof.ordered.join(sign)}。`,
      connection:fractionOrderCoreReflection(context,context.sessionId==='beyondoneorder'&&context.index===3?
        '分子、分母都较大的分数，为什么不一定表示更大的量？试着用共同小份说明。':
        context.sessionId==='fdpswitch'&&context.index===2?
        '为什么不能用0.3代替1/3的精确位置？试着在同一条数轴上比较分数、小数和百分数。':
        context.sessionId==='fdpswitch'&&context.index===4?
        '换一张卡后，哪些量的位置没有改变？怎样根据新卡的位置重新排序？':
        context.sessionId==='beyondoneorder'&&context.index===2?
        '带分数的整份和零头怎样一起决定位置？试着与其他分数的位置比较。':
        proof.gaps?'同一个整体里，离1还差得越少，原来的量为什么越大？试着用刚才记录的距离说明。':
        proof.benchmarks?'如果两个量分别在一半的两边，怎样判断大小？如果都在同一边，只看一半够不够？':
        proof.common?'如果两个分数的小份大小不同，怎样换成可以直接比较的表示？试着说明为什么换名字或改变写法不改变原来的量。':
        '在同一条数轴上，位置怎样帮助你比较这些量？试着说明写法不同的量怎样使用同一个单位。'),
      detail,method:null};
  }
  if(task?.type==='x-routecalc'){
    const source=routeBinding(task,context);if(!source)return null;
    const proof=replayRouteEvidence(task,model);if(!proof)return null;
    const route=proof.display.hops.slice(0,6).map(h=>`${h.from} ${h.delta.startsWith('-')?'− '+h.delta.slice(1):'+ '+h.delta} = ${h.to}`);
    const detail=['这里只核对本次记录中的数轴操作和当前提交；没有自动评价自由解释、独立心算、方法是否最优或长期掌握。'];
    if(proof.failedRequests.length)detail.push(`还保留了 ${proof.failedRequests.length} 次没有走成的跳跃请求；每次仍停在原落点，失败没有被计入步数或路程。后续改正和撤回分别核对。`);
    if(attempts.slice(0,-1).some(a=>replayRouteEvidence(task,a.value)===null))detail.unshift('你修改后又试了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    if(proof.undos)detail.push(`你实际撤回了 ${proof.undos} 步；撤回操作和保留路径已分别核对。`);
    if(proof.compensation)detail.push('保留路径确实先越过目标，随后净返回目标；多走的量与随后净退还的量相等。');
    return {title:'这次作品中的思考线索',
      observation:`你从 ${proof.display.origin} 出发，实际向右走 ${proof.forwardMoves} 次、向左走 ${proof.backwardMoves} 次。保留路径是：${route.join('；')}${proof.hops.length>6?'；其余步骤也已逐条核对':''}。最后到达 ${proof.display.target}。${proof.countup?`两端的差是 ${proof.display.answer}；终点和两端的差已分别核对。`:`所有保留步子的净变化是 ${proof.display.netChange}；起点 ${proof.display.origin} 加上这个净变化，得到填写的结果 ${proof.display.answer}。`}`,
      connection:proof.countup?'如果换成别的步子，两端的位置与它们的差会变吗？试着说明每一步为什么要从上一步的落点出发。':'如果改变步子的大小或拆分方式，怎样确认最后仍到同一个地方？试着说明多走再退还时，哪些量抵消了。',
      detail,method:null};
  }
  if(task?.type==='x-placecalc'){
    const removal=placeRemovalBinding(task,context);
    if(removal){
      const proof=replayPlaceRemovalEvidence(task,model,context);if(!proof)return null;
      const detail=['这里只核对真实对齐和取走记录、原判题及最新提交；没有观察到心算策略、自主解释、儿童理解或长期掌握。'];
      if(proof.failedStarts)detail.push('原记录保留 '+proof.failedStarts+' 次没有对齐成功的请求；失败不等于取走。');
      if(attempts.slice(0,-1).some(a=>replayPlaceRemovalEvidence(task,a.value,context)===null))detail.unshift('你修改后又试了一次；原提交保留。');
      if(record.support)detail.push('你看过提示或比较反馈。');
      return {title:'这次作品中的思考线索',
       observation:'从 '+proof.display.start+' 实际拿走 '+proof.removal.needed+' 份'+(proof.removal.unit===10?'十':'百')+'，共 '+proof.display.removed+'；没有换位操作。最后剩余 '+proof.display.total+'，与当前填写结果一致。',
       connection:'这一步为什么无需拆开或重新凑十份？如果拿走的是个位单位，结果会怎样？',
       detail,method:null};
    }
    const source=placeBinding(task,context);
    if(!source)return null;
    const proof=replayPlaceEvidence(task,model);
    if(!proof)return null;
    const examples=proof.exchanges.slice(0,3).map(e=>
      `${e.from.count} 个 ${proof.scale>1?e.from.unitLabel:e.from.unit} 换成 ${e.to.count} 个 ${proof.scale>1?e.to.unitLabel:e.to.unit}`);
    const detail=['这里只核对本次记录中的数位操作和当前提交；没有自动评价自由解释、独立论证、心算策略或长期掌握。'];
    if(proof.failedActions)detail.push(`保留的记录中还有 ${proof.failedActions} 次未能开始、交换或拿走的请求；这些没有算作成功操作，最初猜想仍保留。`);
    if(attempts.slice(0,-1).some(a=>replayPlaceEvidence(task,a.value)===null))detail.unshift('你修改后又试了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    if(task.written)detail.push('对应数位上写下的数字与最后各列留下的数量相符。');
    return {title:'这次作品中的思考线索',
      observation:`你实际向高位合并 ${proof.up} 次、向低位拆开 ${proof.down} 次：${examples.join('；')}${proof.exchanges.length>3?'；其余交换也已逐条核对':''}。每次交换前后数量守恒。${proof.operation==='-'?`从 ${proof.display.values[0]} 中实际拿走 ${proof.display.removed}，`:`合并的数量是 ${proof.display.values.join(' + ')}，`}最后各列与填写的结果 ${proof.display.total} 相符。`,
      connection:remainingLegacyCoreReflection(context,'如果改变交换或拿走的先后顺序，哪些条件仍要满足？试着说明为什么十个小单位和一个相邻的大单位表示同一个量。'),
      detail,method:null};
  }
  const groupedSource=task?.type==='x-unitwalk'?groupwalkBinding(task,context):null;
  if(groupedSource){
    const proof=replayGroupwalkEvidence(task,model);if(!proof)return null;
    const name=pair=>pair.join('/'),detail=[
      '这里只核对本次记录中的成组移动和当前提交；没有自动评价自由解释、独立论证、情境建模能力或长期掌握。',
      `最后位置含 ${proof.whole} 个完整的1，零头是 ${name(proof.remainder)}。`,
      `乘法记录核对的是每组 ${name(proof.group)}、共 ${proof.groups} 组，得到 ${name(proof.end)}；题目的组数与来回探索的前进次数分别计算。`
    ];
    if(proof.history.epochs.length>2||proof.history.epochs[0].steps.length)detail.push('先前的等分、来回探索与重新开始都保留；下面只计算最后一次等分后的移动次数，各轮使用的小份分别核对。');
    if(proof.history.failedRequests.length)detail.push(`有 ${proof.history.failedRequests.length} 次分份请求未被采纳，没有改变当时的小份。`);
    if(proof.history.ineffectiveRequests.length)detail.push(`有 ${proof.history.ineffectiveRequests.length} 次边界处的请求没有移动位置，已保留但未算作前进或后退。`);
    if(attempts.slice(0,-1).some(a=>replayGroupwalkEvidence(task,a.value)===null))detail.unshift('你修改后又试了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    if(proof.bounds)detail.push(`你核对了最后位置左右相邻的整数 ${proof.bounds[0]} 和 ${proof.bounds[1]}。`);
    if(proof.purchase!==null)detail.push(`按整个购买时，至少需要 ${proof.purchase} 个；购买个数与实际用量分别核对。`);
    return {title:'这次作品中的思考线索',
      observation:`你把0到1分成 ${task.d} 个等长间隔，每一小份是 ${name(proof.unit)}。实际整组前进 ${proof.advances} 次，每次接上 ${task.chunk} 小份（${name(proof.group)}）；退回 ${proof.retreats} 小份，每次只退 ${name(proof.unit)}。每次位置变化已逐条核对，最后到达 ${name(proof.end)}。`,
      connection:({
        "manycopies:0":"5人每人吃3/8，共吃15/8。为什么实际吃了1又7/8个，却至少要买2个？",
        "manycopies:1":"每段绳2/3米，共4段。为什么接上4组、每组2个三分之一，得到8/3米？",
        "manycopies:2":"6份3/4得到18/4，为什么它在4和5之间？退回几个四分之一就到4？",
        "repeatfraction:0":"每次接3/8，接4次共12个八分之一。跨过1时，为什么每个八分之一的长度不变？",
        "repeatfraction:1":"2又1/3是7个三分之一。连续接3组为什么得到21/3，也就是7？整份和零头怎样一起参与？",
        "repeatfraction:2":"5次1/4得到5/4。为什么4个四分之一组成1，剩下的一个四分之一还要算进去？"
      })[context.sessionId+':'+context.index]??'如果多接一组，要退回几小份才能回到原来的位置？每组的量和组数怎样一起决定总量？',
      detail,method:null};
  }
  if(task?.type==='x-unitwalk'){
    const source=unitwalkBinding(task,context);
    if(!source)return null;
    const proof=replayUnitwalkEvidence(task,model);
    if(!proof)return null;
    const name=r=>r.join('/'),detail=[
      '这里只核对本次记录中的逐步移动和当前提交；没有自动评价自由解释、独立论证、表示转换能力或长期掌握。'
    ];
    if(proof.history.epochs.length>2||proof.history.epochs[0].steps.length)detail.push('先前的等分、来回探索与重新开始都保留；下面只计算最后一次等分后的移动次数，各轮使用的小份分别核对。');
    if(proof.history.failedRequests.length)detail.push(`有 ${proof.history.failedRequests.length} 次分份请求未被采纳，没有改变当时的小份。`);
    if(proof.history.ineffectiveRequests.length)detail.push(`有 ${proof.history.ineffectiveRequests.length} 次边界处的请求没有移动位置，已保留但未算作前进或后退。`);
    if(attempts.slice(0,-1).some(a=>replayUnitwalkEvidence(task,a.value)===null))detail.unshift('你修改后又试了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    if(task.copies)detail.push(`你填写的加法包含 ${task.n} 个 ${name(proof.unit)}，与最后位置相符。`);
    if(task.whole)detail.push(`最后位置含 ${proof.whole} 个完整的1，零头是 ${name(proof.remainder)}。`);
    if(proof.decimal)detail.push(`填写的 ${proof.decimal} 与最后位置表示同一个量；这只核对了本次对应关系。`);
    if(proof.bounds)detail.push(`你核对了相邻整数 ${proof.bounds[0]} 和 ${proof.bounds[1]}${task.halfBound?'，最后位置在1/2的左边':''}。`);
    return {title:'这次作品中的思考线索',
      observation:`你把0到1分成 ${task.d} 个等长间隔，每一小步是 ${name(proof.unit)}。从0出发，实际前进 ${proof.advances} 次、后退 ${proof.retreats} 次；每一步的位置变化已逐条核对，最后到达 ${name(proof.end)}。`,
      connection:fractionUnitCoreReflection(context,'如果先多走一小步，再退回一小步，位置会怎样？换一种等分时，同样的步数还表示同一个量吗？'),
      detail,method:source.method};
  }
  // A checked representation can be described without claiming the child has
  // independently explained the equivalence or mastered a thinking ability.
  if(task?.type==='grid'){
    if(!validTask(task,model)||!inspectTask(task,model).correct)return null;
    const count=model.selected.length;
    return {
      title:'这次作品中的思考线索',
      observation:`你提交的百格涂了 ${count} 格，并写出小数 ${model.decimal}；检查显示它们表示同一个量。`,
      connection:'试着用自己的话说明：为什么换了表示方法，量没有变？你可以再用另一个分数试一试。',
      detail:['这里只确认当前作品的对应关系；没有自动判断你的自由解释，也不代表已经掌握这种思考方法。'],
      method:null
    };
  }
  if(task?.type==='x-fracrename'){
    const source=fractionBinding(task,context);
    if(!source)return null;
    const proof=replayFractionEvidence(task,model);
    if(!proof)return null;
    const name=r=>r.join('/');
    const changes=proof.transformations.slice(0,3).map(s=>
      `${name(s.from)} → ${name(s.to)}（${s.action==='split'?'每份再分'+s.factor+'份':'每'+s.factor+'份合成1份'}）`);
    const actions=[proof.splits?`细分 ${proof.splits} 次`:null,proof.merges?`合并 ${proof.merges} 次`:null].filter(Boolean).join('、');
    const names=proof.saved.slice(0,6).map(name).join('、')+(proof.saved.length>6?`等 ${proof.saved.length} 个名字`:'');
    const detail=['这里只核对本次分数操作和当前提交；没有自动评价自由解释、一般证明或长期掌握。'];
    if(proof.history.resetCount)detail.push(`你重新摆了 ${proof.history.resetCount} 次；前面的尝试保留，下面描述最后一轮留下的分法和名字。`);
    if(proof.history.failedRequests.length)detail.push(`记录中有 ${proof.history.failedRequests.length} 次请求未被采纳；这些尝试没有算作成功细分、合并或新名字。`);
    if(attempts.slice(0,-1).some(a=>a?.value&&replayFractionEvidence(task,a.value)===null))detail.unshift('你修改后又试了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    if(proof.rewinds)detail.push(`你还实际回到原分法 ${proof.rewinds} 次。`);
    if(proof.addition)detail.push(`上下各加1得到 ${name(proof.addition.to)}，核对显示${proof.addition.relation==='same'?'这次仍与原量相同':'它与原量不同'}。`);
    if(proof.decimalStart)detail.push(`你核对了 ${proof.decimalStart} 与 ${name(proof.start)} 的对应关系；这里没有判断你是否独立解释了小数转换。`);
    else if(proof.decimal)detail.push(`填写的小数 ${proof.decimal} 也与原量相等；只填对小数不能代替上面的分数操作。`);
    return {title:'这次作品中的思考线索',
      observation:`你从 ${name(proof.start)} 出发，实际${actions}：${changes.join('；')}${proof.transformations.length>3?'；其余步骤也已逐条核对':''}。记下的 ${names} 与原分数表示同一个量。`,
      connection:fractionUnitCoreReflection(context,'比较分数时，这些不同的名字能帮你做什么？试着说明为什么分法变了，整体和选中的量都没有变。'),
      detail,method:null};
  }
  const arraySource=arrayBinding(task,context);
  if(arraySource){
    const proof=replayArrayEvidence(task,model);
    if(!proof)return null;
    let observation=`你实际摆出了 ${proof.rows} 行、每行 ${proof.cols} 格；每格代表 ${proof.unit}，这幅阵列共表示 ${proof.total}。`;
    if(proof.turned)observation+=`你实际转向后看到了 ${proof.currentRows} 行、每行 ${proof.currentCols} 格，总量仍是 ${proof.total}。`;
    if(proof.cut!==null)observation+=`你实际在第 ${proof.cut} 列后切开，核对得到左边 ${proof.left}、右边 ${proof.right}，合起来仍是 ${proof.total}。`;
    const detail=['这里只检查本次阵列、实际操作和当前提交；不能据此判断独立解释、一般证明、归纳能力或长期掌握。'];
    if(proof.failedActions)detail.push(`保留的记录中有 ${proof.failedActions} 次摆放或切分请求没有改变阵列，随后保留的构造已逐步核对。`);
    if(proof.shapes>1||proof.turns>1||proof.cuts>1)detail.push(`保留的探索包含 ${proof.shapes} 次摆放、${proof.turns} 次转向和 ${proof.cuts} 次切分；上面描述的是最后保留的阵列。`);
    if(proof.confirmations.length)detail.push(`还有 ${proof.confirmations.length} 次确认了相同的阵列或切线，画面中的构造没有改变，没有算作新的摆放或切分。`);
    if(proof.retainedPrediction&&proof.retainedPrediction!=='same')detail.push(`最初保留的转向猜想是“${proof.retainedPrediction==='more'?'变多':'变少'}”；实际转向前后格数相等，没有把这个猜想说成正确推理。`);
    if(proof.unknown)detail.push(`题目中的未知量是${{a:'份数',b:'每份的量',p:'总量'}[proof.unknown.kind]}，你填写的 ${proof.unknown.value}${proof.unknown.original?' 已代回原来的 '+proof.unknown.original+' 核对':' 与阵列对应'}。`);
    if(proof.addition)detail.push(`你按当前的 ${proof.addition.length} 行写出连加，每一项是 ${proof.addition[0]}，合计 ${proof.total}。`);
    if(proof.reversedEquation)detail.push('你把总量写在等号左边，等号两边仍与这幅阵列对应。');
    if(proof.approximate){
      // The only reviewed estimate is tensproducts[3], whose given box amount
      // is approximate. Exact model arithmetic does not measure its real boxes.
      observation=`你按题目中“每箱大约200个”摆出 ${proof.rows} 行、每行 ${proof.cols} 格，每格代表 ${proof.unit}；估算模型表示 ${proof.total}，所以5箱大约有 ${proof.total} 个。`;
      detail.push('题目给出的每箱数量本来就是估计；这里只核对估算阵列和 ≈ 关系，没有验证实际箱子的精确总数。');
    }
    return {title:'这次作品中的思考线索',observation,
      connection:proof.approximate?'如果每箱实际数量比估计多一点或少一点，实际总量会怎样？为什么这里要保留“大约”？':
        proof.cut!==null?'为什么左右两边都保留了同样的行数？试着把等式说给别人听。':
        proof.turned?'转向只换了行和列，为什么格子总数没有变化？':'如果每格代表的数量再变化，这幅阵列又会表示多少？',
      detail,method:arraySource.method};
  }
  const lineSource=lineBinding(task,context);
  if(lineSource){
    const proof=replayLineEvidence(task,model);
    if(!proof)return null;
    const pair=x=>`边${x.first+1}与边${x.second+1}`;
    const relations=proof.tests.map(x=>pair(x)+(x.parallel?'的所在直线平行':x.perpendicular?'的所在直线垂直':'的所在直线既不平行也不垂直'));
    const detail=['这里只核对本题屏幕上实际选出的边与当前提交；不能推断独立解释、一般证明或长期掌握。'];
    if(proof.failedComparisons)detail.push(`保留的记录中有 ${proof.failedComparisons} 次尚未选出两条不同边的请求，这些没有算作边之间的比较。`);
    if(proof.repeatedComparisons)detail.push(`其中 ${proof.repeatedComparisons} 次重新比较了已选过的一对边；重复检查没有算作新的边对。`);
    if(attempts.slice(0,-1).some(a=>a.value&&replayLineEvidence(task,a.value)===null))detail.unshift('你修改后又试了一次。');
    if(record.support)detail.push('你看过提示或比较反馈。');
    return {title:'这次作品中的思考线索',
      observation:`你实际检查了 ${proof.tests.length} 次边之间的关系：${relations.join('；')}。`,
      connection:'转动整个图形后，哪些关系没有变？试着说明你会怎样检查。',
      detail,method:lineSource.method||null};
  }
  const counterexampleSource=counterexampleBinding(task,context);
  if(counterexampleSource){
    const proof=replayCounterexampleEvidence(task,model);
    if(!proof)return null;
    const comparison={less:'比原来的数更小',equal:'与原来的数一样大',greater:'比原来的数更大'}[proof.actual];
    const detail=['这里只核查本次确实执行且经检查的有理数比较；不评价独立论证、一般证明或学习迁移。'];
    if(proof.failedRequests)detail.push(`保留的记录中有 ${proof.failedRequests} 次输入或选择未完成的请求，没有生成乘法比较。`);
    if(proof.wrongPredictions)detail.push(`实际比较中有 ${proof.wrongPredictions} 次猜想与结果不符；最初猜想仍保留，只有最后保留的正确比较用于核对反例。`);
    return {
      title:'这次作品中的思考线索',
      observation:`你实际检验了 ${proof.comparisons} 次乘法比较；最后一次 ${proof.value} × ${proof.factor} 的结果${comparison}，与题目中的“${proof.rule==='strict'?'总会变大':'总不会变小'}”说法矛盾。`,
      connection:'一个符合条件的反例可以推翻“总是”的说法。改变乘数或者命题，再试一次，结果还矛盾吗？',
      detail,
      method:{nodeId:counterexampleSource.nodeId,label:'构建数学论证',code:'ccss-math:MP.3'}
    };
  }
  const sequenceSource=sequenceBinding(task,context);
  const verifiedSequence=!!sequenceSource;
  const verifiedChain=task.type==='x-r38-chain'&&VERIFIED_REASONING[context.sessionId]?.includes(context.index);
  const handler=verifiedSequence?patterns34:verifiedChain?arguments38:null;
  if(!handler||!handler.valid(task,model)||!handler.inspect(task,model).correct)return null;
  const detail=[];
  if(attempts.slice(0,-1).some(a=>handler.valid(task,a.value)&&!handler.inspect(task,a.value).correct))detail.push('你修改后又试了一次。');
  if(record.support)detail.push('你看过提示或比较反馈。');
  if(verifiedSequence){
    const proof=replaySequenceEvidence(task,model);
    if(!proof)return null;
    const increment=task.step/proof.scale;
    const move=task.op==='add'?(increment>=0?'加'+increment:'减'+Math.abs(increment)):
      task.op==='multiply'?'按乘'+task.step+'的规则':task.op==='affine'?'按乘'+task.a+'再加'+task.b+'的规则':'按位置规则';
    const steps=proof.advances+' 次'+move;
    const undo=proof.undos?'，其中还实际撤回了 '+proof.undos+' 次':'';
    const checked=(task.questions||[]).map((question,index)=>question.kind==='number'?
      `核对了“${question.label}”：${model.answers[index]}`:
      `“${question.label}”的回答符合题目条件`).join('；')||'当前数列符合题目条件';
    detail.push('这里只核对可重放的逐项操作与当前答案；不能据此判断独立归纳、一般证明、自由解释或长期掌握。');
    if(proof.failedSteps)detail.push(`保留的记录中有 ${proof.failedSteps} 次输入没有接上数列；这些没有算作前进，最初输入仍保留。`);
    if(proof.noOpUndos)detail.push(`还有 ${proof.noOpUndos} 次在起点请求退回，没有拿掉任何一项。`);
    return {title:'这次作品中的思考线索',
      observation:'你从'+proof.displayValues[0]+'出发，实际留下了 '+proof.displayValues.join('、')+
        '，逐步做了 '+steps+undo+'，并在本次检查中'+checked+'。',
      connection:task.op==='add'?'换个起点后，相邻两项仍怎样变化？你能说明为什么吗？':
        '换一个起点或运算规则，这些步骤还能照搬吗？你会先检查哪一步？',
      detail,
      method:sequenceSource.method
    };
  }
  if(task.type==='x-r38-chain'){
    // These are replay-verified card selections / model actions, not a graded
    // spoken argument. A correct ordered path alone does not prove reasoning.
    const hasError=Array.isArray(task.lines)&&typeof task.error==='string';
    const selected=model.board.selected.length;
    const mistaken=hasError?task.lines.find(line=>line.id===model.board.marked)?.text:null;
    const actions=task.scene==='exchange'?'，并把一捆十拆成十个一':
      task.scene==='array'?'，还从十列中移走了两列':'';
    const observation=`这次提交按顺序摆出了 ${selected} 个推理步骤${mistaken?`，标记“${mistaken}”为需要修正的一步`:''}${actions}；检查核对了当前步骤与题目条件的对应关系。`;
    detail.push('步骤卡和教具操作能够复核；你的自由文字或口头解释尚未自动判断。');
    return {
      title:'你刚才的办法',observation,
      connection:hasError?'试着说明：标记的那一步为什么不成立？怎样从前面的事实修正？':'试着说说：每一步依据哪个已知条件，为什么下一步能够成立？',
      detail,
      method:hasError?
        {nodeId:'mt_pyMD_SIiYO',label:'说明推理的依据 · 跟随推理并找错',code:'ccss-math:MP.3'}:
        {nodeId:'mt_nyK25mNOeR',label:'展示解题过程',code:'ccss-math:MP.3'}
    };
  }
  const last=model.board.records.at(-1),comparison={less:'比原来的数更小',equal:'与原来的数一样大',greater:'比原来的数更大'}[last.actual],claim=task.rule==='strict'?'总会变大':'总不会变小';
  if(!comparison||!last.match||!last.breaks||!['strict','nonstrict'].includes(task.rule))return null;
  if(model.board.records.length>1)detail.push(`你一共试了 ${model.board.records.length} 次比较。`);
  return {title:'你刚才的办法',observation:`你试了 ${last.value} × ${last.factor}，结果${comparison}，与“${claim}”不一致。`,connection:'用一个反例可以检验这样的“总是”说法；说法改变后，需要重新检验。',detail,
    method:{nodeId:'mt_j5YqQnN6xe',label:'构建数学论证',code:'ccss-math:MP.3'}};
}
