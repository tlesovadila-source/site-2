(() => {
  const KEY = 'dbExamTrainer.ro4.v1';
  const GENERAL = 11;
  const app = document.querySelector('#app');
  const letters = ['А','Б','В','Г','Д','Е','Ж','З'];
  let state = load();
  let route = { view: 'home' };

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      return saved && saved.tests && Array.isArray(saved.history) ? saved : { tests: {}, history: [] };
    } catch { return { tests: {}, history: [] }; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* Storage may be unavailable. */ }
  }
  function esc(value) {
    return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function questionsFor(n, session) {
    return n === GENERAL ? session.ids.map(id => QUESTIONS[id - 1]) : QUESTIONS.slice((n - 1) * 30, n * 30);
  }
  function title(n) { return n === GENERAL ? 'Общий тест' : 'Тест №' + n; }
  function bar(value, total) {
    return '<div class="progress-track"><div class="progress-fill" style="width:' + Math.min(100, value / total * 100) + '%"></div></div>';
  }
  function stats() {
    const latest = new Map();
    state.history.forEach(attempt => attempt.ids.forEach(id => latest.set(id, attempt.answers[id] === 0)));
    return { done: latest.size, correct: [...latest.values()].filter(Boolean).length };
  }
  function home() { route = { view: 'home' }; render(); window.scrollTo(0, 0); }
  function start(n, retry = false) {
    const saved = state.tests[n];
    if (saved && saved.result && !retry) {
      route = { view: 'result', n }; render(); window.scrollTo(0, 0); return;
    }
    if (!saved || retry) {
      const ids = n === GENERAL
        ? QuizCore.shuffledSourceIndices(QUESTIONS.length).slice(0, 30).map(i => QUESTIONS[i].id)
        : QUESTIONS.slice((n - 1) * 30, n * 30).map(q => q.id);
      const qs = ids.map(id => QUESTIONS[id - 1]);
      state.tests[n] = { ids, answers: {}, index: 0, optionOrder: QuizCore.createOptionOrders(qs) };
    }
    route = { view: 'quiz', n }; save(); render(); window.scrollTo(0, 0);
  }
  function card(n) {
    const result = state.tests[n]?.result;
    const active = state.tests[n] && !result;
    const description = n === GENERAL ? '30 случайных вопросов из 300' : 'Вопросы ' + ((n - 1) * 30 + 1) + '–' + (n * 30);
    return '<button class="test-card ' + (result ? 'done' : '') + '" data-test="' + n + '">' +
      '<span class="test-icon">' + (result ? '✓' : n === GENERAL ? '★' : String(n).padStart(2, '0')) + '</span>' +
      '<span><span class="test-title">' + title(n) + '</span><span class="test-desc">' + description + '</span></span>' +
      '<span class="test-score">' + (result ? '<strong>' + result.score + '/30</strong><span>завершён</span>' : '<strong>' + (active ? 'Продолжить' : 'Начать') + '</strong><span>30 вопросов</span>') +
      '</span><span class="arrow">›</span></button>';
  }
  function renderHome() {
    const { done, correct } = stats();
    app.innerHTML = '<section class="hero"><div><div class="eyebrow">Тренажёр для подготовки</div>' +
      '<h1>Подготовка к экзамену<br>по базам данных</h1><p>Вопросы модуля ПМ 4. Выберите один из десяти тестов или проверьте себя в общем тесте со случайными вопросами.</p></div>' +
      '<div class="hero-side"><strong>' + done + ' из 300 вопросов пройдено</strong>' + bar(done, 300) + '<small>Правильных ответов: ' + correct + '</small></div></section>' +
      '<section class="stats"><div class="stat"><div class="stat-label">Всего вопросов</div><div class="stat-value">300</div></div>' +
      '<div class="stat"><div class="stat-label">Тестов по порядку</div><div class="stat-value">10</div></div>' +
      '<div class="stat"><div class="stat-label">Вопросов в тесте</div><div class="stat-value">30</div></div></section>' +
      '<div class="section-head"><div><h2>Общий тест</h2><p>При каждой новой попытке выбираются 30 вопросов без повторений.</p></div></div>' +
      '<section class="test-grid" style="margin-bottom:26px">' + card(GENERAL) + '</section>' +
      '<div class="section-head"><div><h2>Тесты по порядку</h2><p>Выбирайте любой тест в удобном порядке.</p></div></div>' +
      '<section class="test-grid">' + Array.from({length: 10}, (_, i) => card(i + 1)).join('') + '</section>';
    app.querySelectorAll('[data-test]').forEach(b => b.onclick = () => start(Number(b.dataset.test)));
  }
  function renderQuiz() {
    const n = route.n, session = state.tests[n], qs = questionsFor(n, session);
    const i = session.index, q = qs[i], answered = Object.keys(session.answers).length;
    const options = session.optionOrder[q.id].map((sourceIndex, displayIndex) => {
      const selected = session.answers[q.id] === sourceIndex;
      return '<label class="option ' + (selected ? 'selected' : '') + '"><input type="radio" name="answer" value="' + sourceIndex + '" ' +
        (selected ? 'checked' : '') + '><span class="option-letter">' + letters[displayIndex] + '</span><span class="option-text">' +
        esc(q.options[sourceIndex]) + '</span></label>';
    }).join('');
    app.innerHTML = '<button class="back-link" id="home">← Вернуться к списку тестов</button><div class="quiz-head"><div><div class="eyebrow">' +
      title(n) + '</div><h1>Вопрос ' + (i + 1) + ' <span class="quiz-meta">из 30</span></h1></div><div class="quiz-meta">Ответов: ' + answered + '/30</div></div>' +
      bar(answered, 30) + '<section class="question-card"><div class="q-top"><span>Вопрос в банке №' + q.id + '</span><span class="q-count">' +
      String(i + 1).padStart(2, '0') + ' / 30</span></div><div class="question-text">' + esc(q.text) + '</div><div class="options">' + options +
      '</div></section><div class="q-actions"><button class="btn" id="prev" ' + (i === 0 ? 'disabled' : '') + '>← Назад</button>' +
      '<div class="q-actions-right"><button class="btn danger" id="finish">Завершить тест</button><button class="btn primary" id="next" ' +
      (i === 29 ? 'disabled' : '') + '>Далее →</button></div></div><nav class="navigator" aria-label="Номер вопроса">' +
      qs.map((item, j) => '<button class="nav-dot ' + (session.answers[item.id] !== undefined ? 'answered ' : '') + (j === i ? 'current' : '') +
        '" data-index="' + j + '">' + (j + 1) + '</button>').join('') + '</nav>';
    app.querySelector('#home').onclick = home;
    app.querySelectorAll('input[name="answer"]').forEach(input => input.onchange = () => {
      session.answers[q.id] = Number(input.value); save(); renderQuiz();
    });
    app.querySelector('#prev').onclick = () => move(-1);
    app.querySelector('#next').onclick = () => move(1);
    app.querySelector('#finish').onclick = finish;
    app.querySelectorAll('[data-index]').forEach(b => b.onclick = () => {
      session.index = Number(b.dataset.index); save(); renderQuiz(); window.scrollTo(0, 0);
    });
  }
  function move(delta) {
    const session = state.tests[route.n];
    session.index = Math.max(0, Math.min(29, session.index + delta)); save(); renderQuiz(); window.scrollTo(0, 0);
  }
  function finish() {
    const n = route.n, session = state.tests[n], missing = 30 - Object.keys(session.answers).length;
    if (!confirm(missing ? 'Без ответа: ' + missing + '. Завершить тест?' : 'Завершить тест и посмотреть результат?')) return;
    const qs = questionsFor(n, session), finishedAt = new Date().toISOString();
    session.result = { score: QuizCore.calculateScore(qs, session.answers), finishedAt };
    state.history.push({ ids: [...session.ids], answers: {...session.answers}, finishedAt });
    save(); route = { view: 'result', n }; render(); window.scrollTo(0, 0);
  }
  function renderResult() {
    const n = route.n, session = state.tests[n], qs = questionsFor(n, session), score = session.result.score;
    const review = qs.map((q, i) => {
      const chosen = session.answers[q.id];
      const options = session.optionOrder[q.id].map((sourceIndex, displayIndex) => {
        const good = sourceIndex === 0, selected = chosen === sourceIndex;
        const cls = good ? 'correct' : selected ? 'wrong' : 'neutral';
        const tag = good ? (selected ? 'Правильный, ваш ответ' : 'Правильный') : selected ? 'Ваш ответ' : '';
        return '<div class="result-option ' + cls + '"><span class="tag">' + tag + '</span><span>' +
          letters[displayIndex] + '. ' + esc(q.options[sourceIndex]) + '</span></div>';
      }).join('');
      return '<article class="result-card"><div class="result-q"><span class="q-count">' + (i + 1) + '.</span> ' + esc(q.text) + '</div>' +
        options + (chosen === undefined ? '<p class="result-note">Ответ не выбран.</p>' : '') + '</article>';
    }).join('');
    app.innerHTML = '<button class="back-link" id="home">← Вернуться к списку тестов</button><div class="eyebrow">' + title(n) +
      '</div><div class="quiz-head"><h1>Тест завершён</h1></div><div class="result-summary">' +
      '<div class="result-score"><strong>' + score + '/30</strong><span>баллов</span></div>' +
      '<div class="result-metric"><strong>' + score + '</strong><span>правильных</span></div>' +
      '<div class="result-metric"><strong>' + (30 - score) + '</strong><span>неправильных и пропущенных</span></div>' +
      '<div class="result-metric"><strong>' + Math.round(score / 30 * 100) + '%</strong><span>верных ответов</span></div></div>' +
      '<div class="result-title"><h2>Разбор ответов</h2></div>' + review +
      '<div class="result-actions"><button class="btn primary" id="retry">Пройти тест заново</button><button class="btn" id="home2">Вернуться к списку тестов</button></div>';
    app.querySelector('#home').onclick = home;
    app.querySelector('#home2').onclick = home;
    app.querySelector('#retry').onclick = () => start(n, true);
  }
  function render() {
    if (!Array.isArray(QUESTIONS) || QUESTIONS.length !== 300) {
      app.innerHTML = '<section class="panel empty">Не удалось загрузить банк из 300 вопросов.</section>'; return;
    }
    if (route.view === 'quiz') renderQuiz();
    else if (route.view === 'result') renderResult();
    else renderHome();
  }
  document.querySelector('.brand').onclick = event => { event.preventDefault(); home(); };
  render();
})();
