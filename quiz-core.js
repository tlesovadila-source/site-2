/* Shared answer-order and grading logic. Option indices always refer to the source PDF. */
(() => {
  function shuffledSourceIndices(optionCount, random = Math.random) {
    const order = Array.from({ length: optionCount }, (_, index) => index);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  }

  function createOptionOrders(questions, random = Math.random) {
    return Object.fromEntries(questions.map(q => [q.id, shuffledSourceIndices(q.options.length, random)]));
  }

  function isCorrect(question, selectedSourceIndex) {
    return selectedSourceIndex === 0 && question.options.length > 0;
  }

  function calculateScore(questions, answers) {
    return questions.reduce((score, q) => score + (isCorrect(q, answers[q.id]) ? 1 : 0), 0);
  }

  const api = { shuffledSourceIndices, createOptionOrders, isCorrect, calculateScore };
  globalThis.QuizCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
