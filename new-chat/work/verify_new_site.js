const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const dir = 'outputs/exam-prep/';
const storage = new Map();
let seed = 328746;
const math = Object.create(Math);
math.random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 0x100000000; };
const buttons = new Map();
let html = '', inputs = null;
const app = {
  get innerHTML() { return html; },
  set innerHTML(value) { html = value; inputs = null; },
  querySelector(selector) {
    if (!buttons.has(selector)) buttons.set(selector, {});
    return buttons.get(selector);
  },
  querySelectorAll(selector) {
    if (selector === '[data-test]') return Array.from({length:11}, (_,i) => {
      const b = {}; Object.defineProperty(b, 'dataset', {value:{test:String(i+1)}}); buttons.set('test'+(i+1), b); return b;
    });
    if (selector === 'input[name="answer"]') return inputs ||= [...this.innerHTML.matchAll(/name="answer" value="(\d+)"/g)].map(m => ({value:m[1]}));
    return [];
  }
};
const brand = {};
const context = vm.createContext({
  document: { querySelector: s => s === '#app' ? app : brand },
  localStorage: { getItem: k => storage.get(k) || null, setItem: (k,v) => storage.set(k,v) },
  window: { scrollTo() {} }, confirm: () => true, Math: math, console, Date
});
for (const file of ['questions.js','quiz-core.js','app.js']) vm.runInContext(fs.readFileSync(dir+file,'utf8'), context);
const getState = () => JSON.parse(storage.get('dbExamTrainer.ro4.v1'));
for (let test = 1; test <= 11; test++) {
  buttons.get('test'+test).onclick();
  let state = getState(), session = state.tests[test];
  assert.equal(session.ids.length, 30);
  assert.equal(new Set(session.ids).size, 30);
  if (test <= 10) assert.deepEqual(session.ids, Array.from({length:30}, (_,i) => (test-1)*30+i+1));
  for (let i=0; i<30; i++) {
    const inputs = app.querySelectorAll('input[name="answer"]');
    assert.equal(inputs.length, 5);
    const input = inputs.find(x => x.value === (i%2 ? '1' : '0'));
    input.onchange();
    if (i<29) app.querySelector('#next').onclick();
  }
  app.querySelector('#finish').onclick();
  state = getState(); assert.equal(state.tests[test].result.score,15);
  assert.equal((app.innerHTML.match(/result-card/g)||[]).length,30);
  assert.equal((app.innerHTML.match(/result-option correct/g)||[]).length,30);
  assert.equal((app.innerHTML.match(/result-option wrong/g)||[]).length,15);
  app.querySelector('#home2').onclick();
}
buttons.get('test11').onclick();
const oldIds = getState().tests[11].ids;
app.querySelector('#retry').onclick();
const newIds = getState().tests[11].ids;
assert.equal(new Set(newIds).size,30);
assert.notDeepEqual(oldIds,newIds);
console.log('PASS: 10 fixed tests and random test, 330 answers, scoring, review colors, persistence and fresh random retry.');
