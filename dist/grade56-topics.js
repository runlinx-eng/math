// One real map entry per activity. Task-level choices do not change the source graph.
export const topics=[
  ['land','convertUnits37','公顷和平方千米','公顷|平方千米|公顷换算|平方千米换算|公顷和平方千米的换算|平方公里'],
  ['surface','solidSurface','圆柱表面积','圆柱的表面积|圆柱展开图|圆柱的展开图|圆柱侧面积|圆柱的侧面积'],
  ['cone','crossparts','圆锥体积','圆锥的体积|圆锥和圆柱|圆锥与圆柱'],
  ['product','decimalproduct','小数乘小数','小数乘以小数'],
  ['division','decimaldivide','小数除以小数','小数除小数|除数是小数的除法'],
  ['quotient','decimaldivide','商不变的规律','商不变|商不变规律|商不变的性质|商的变化规律'],
  ['group','primeforest','最大公因数','公因数|最大公约数'],
  ['meet','primeforest','最小公倍数','公倍数'],
  ['fraction','fractionquotient','分数除法','分数除以分数|分数除法应用题'],
  ['chart','piepieces','读扇形统计图','扇形统计图|饼图|读饼图'],
  ['triangle','trianglepossible','三角形三边关系','三角形的三边关系|三角形两边之和|三角形三边|三角形的三边'],
  ['move','flipandmove','方格上的平移','平移|图形平移|图形的平移'],
  ['mirror','axisrules','方格上的轴对称','轴对称|轴对称图形|方格上的反射'],
  ['turn','gridmotion','方格上的旋转','旋转|图形旋转|图形的旋转']
].map(([id,lesson,title,words])=>({id,lesson,title,terms:[title,...words.split('|')]}));

export const topicFor=id=>topics.find(t=>t.id===id);
export const topicsForLesson=lesson=>topics.filter(t=>t.lesson===lesson);
export const matchTopic=(lesson,q)=>topics.find(t=>t.lesson===lesson&&t.terms.includes(q));
export const lessonScope=new Map([
  ['piepieces','主线先读图、比较人数。原课第 1、3 题也练读图，第 2、4 题画扇区，留作延伸。'],
  ['trianglepossible','主线先比较三边。原课前 3 题可用圆弧验证，后面的边角作图留作延伸。'],
  ['primeforest','先用小数目分组、找相遇时间。想换种方法，再试原课的质因数分解。'],
  ['gridmotion','主线先用自然数数对。原课第 1 题练平移，第 2、3 题带负数，留作延伸。'],
  ['flipandmove','主线先在方格内移动。原课带负数的坐标留作延伸。'],
  ['axisrules','主线先在方格内找对称点。原课带负数的坐标留作延伸。']
]);
