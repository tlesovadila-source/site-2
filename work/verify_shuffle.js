const fs = require('fs');
const vm = require('vm');
const core = require('../quiz-core.js');
const source = fs.readFileSync('outputs/exam-prep/questions.js', 'utf8');
vm.runInThisContext(source + '\nglobalThis.__questionsForVerification = QUESTIONS;');
const questions = globalThis.__questionsForVerification;
if (questions.length !== 300) throw new Error('Question count is not 300');
if (questions.some((q, i) => q.id !== i + 1 || q.options.length !== 5)) throw new Error('Question IDs or option counts are incorrect');
const original = questions.map(q => [q.text, ...q.options]);
let seed = 123456789;
const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 0x100000000; };
const orders = core.createOptionOrders(questions, random);
for (const q of questions) {
  const order = orders[q.id];
  if (order.length !== q.options.length || new Set(order).size !== q.options.length || order.some(i => i < 0 || i >= q.options.length)) throw new Error(`Invalid shuffle at question ${q.id}`);
}
if (JSON.stringify(original) !== JSON.stringify(questions.map(q => [q.text, ...q.options]))) throw new Error('Shuffle altered source text');
const allCorrect = Object.fromEntries(questions.map(q => [q.id, orders[q.id][orders[q.id].indexOf(0)]]));
const allWrong = Object.fromEntries(questions.map(q => [q.id, orders[q.id].find(i => i !== 0)]));
if (core.calculateScore(questions, allCorrect) !== 300) throw new Error('Correct shuffled answers did not score 300/300');
if (core.calculateScore(questions, allWrong) !== 0) throw new Error('Incorrect shuffled answers did not score 0/300');
for (const q of questions) {
  for (const sourceIndex of orders[q.id]) {
    const answers = { [q.id]: sourceIndex };
    if (core.isCorrect(q, answers[q.id]) !== (sourceIndex === 0)) throw new Error(`Wrong grading for question ${q.id}, source option ${sourceIndex}`);
  }
}
console.log('PASS: all 300 questions, shuffled permutations, text preservation, 300/300 and 0/300 grading, and every answer choice mapping.');
