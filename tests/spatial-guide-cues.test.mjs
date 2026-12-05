// #508: the retired guide cue is no longer a separate label system.
// Historical guided-walk evidence remains in Git; ordinary point labels remain tested.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as labels from '../dist/spatial-labels.js';
const {placePointLabel,placePriorityPointLabel,placeLabel,overlaps}=labels;

test('the retired guide cue is absent while all shared label helpers remain available',()=>{
  assert.deepEqual(Object.keys(labels).sort(),['overlaps','placeLabel','placePointLabel','placePriorityPointLabel']);
});
test('ordinary point labels avoid occupied rectangles without changing source projections',()=>{
  const viewport={w:1440,h:900},occupied=[{x:30,y:155,w:228,h:210}];
  const points=[{x:805,y:600,w:158,h:66},{x:818,y:614,w:170,h:66}];
  const before=structuredClone(points);
  for(const point of points){
    const rect=placePointLabel({...point,viewport,occupied});
    assert.ok(rect);
    assert.ok(!occupied.some(o=>overlaps(o,rect,5)));
    occupied.push(rect);
  }
  assert.deepEqual(points,before);
  assert.ok(placeLabel({...points[0],viewport,occupied:[]}));
  assert.ok(placePriorityPointLabel({...points[0],viewport,occupied:[]}));
});
