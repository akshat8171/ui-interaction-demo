/**
 * Yesterday, for Nikita.
 * Static page. Answers go to a phone notification channel, and to a
 * personal inbox if CONFIG.submitEmail is set. Work mail stays out of this file.
 */
(() => {
  'use strict';

  const CONFIG = {
    submitEmail: '',
    ntfyTopic: 'akshat-nikita-7dec-q4n8v2m6k3',
    storageKey: 'nikita-yesterday-v1',
    requestTimeoutMs: 8000,
    dodgesBeforeGiveUp: 7
  };

  const MEMORIES = [
    { id: 'selfie', src: 'assets/images/date/rink-selfie.jpg', alt: 'Nikita and Akshat, close, at the ice rink', caption: 'The proof you were both actually there.' },
    { id: 'nikita', src: 'assets/images/date/nikita-rink.jpg', alt: 'Nikita smiling beside the ice', caption: 'This smile did damage.' },
    { id: 'skates', src: 'assets/images/date/orange-skates.jpg', alt: 'Nikita and Akshat on the ice in orange skates', caption: 'Orange skates. No notes.' },
    { id: 'orchids', src: 'assets/images/date/orchids.jpg', alt: 'Purple orchids and a teal bag on a black bench', caption: 'Left on the bench like it was casual.' },
    { id: 'courtyard', src: 'assets/images/date/courtyard.jpg', alt: 'Nikita and Akshat by a spiral stone staircase', caption: 'The staircase figured it out first.' },
    { id: 'tree', src: 'assets/images/date/christmas.jpg', alt: 'Nikita and Akshat in front of a Christmas tree', caption: 'The tree was tall. The company was the point.' }
  ];

  const QUIZ = [
    {
      id: 'skates',
      prompt: 'The skates were which color?',
      winkOn: 'orange',
      wink: 'Correct. They were loud.',
      options: [
        { id: 'black', label: 'Sensible black' },
        { id: 'orange', label: 'Orange. Unfortunately iconic.' },
        { id: 'you', label: 'I was looking at you, not the skates.' }
      ]
    },
    {
      id: 'flowers',
      prompt: 'The flowers on the bench were…',
      winkOn: 'orchids',
      wink: 'You noticed. That was the whole move.',
      options: [
        { id: 'roses', label: 'Roses, the classic panic choice' },
        { id: 'orchids', label: 'Purple orchids' },
        { id: 'bag', label: 'I was busy with the teal bag' }
      ]
    },
    {
      id: 'tree',
      prompt: 'The Christmas tree was…',
      options: [
        { id: 'background', label: 'Background decor' },
        { id: 'main', label: 'The main character, unfortunately' },
        { id: 'company', label: 'Less interesting than the person with the backpack' }
      ]
    },
    {
      id: 'him',
      prompt: 'Yesterday, Akshat was…',
      options: [
        { id: 'trying', label: 'Trying very hard, and it worked' },
        { id: 'easy', label: 'Already easy to be around' },
        { id: 'nervous', label: 'A little nervous. I liked that.' },
        { id: 'all', label: 'All of the above. Don’t make me pick.' }
      ]
    }
  ];

  const RATINGS = [
    { id: 'ice', sign: '❄️', label: 'The ice' },
    { id: 'orchids', sign: '🌸', label: 'The orchids' },
    { id: 'laugh', sign: '😄', label: 'The laughing' },
    { id: 'lights', sign: '🎄', label: 'The mall lights' },
    { id: 'again', sign: '💜', label: 'A second date' }
  ];

  const PROMPTS = [
    { id: 'ask', label: 'A question for Akshat', required: true, placeholder: 'Ask him anything. He already survived the ice.' },
    { id: 'askAgain', label: 'A less polite follow-up', required: false, placeholder: 'Optional. The version you almost didn’t type.' },
    { id: 'second', label: 'What the second date should include', required: false, placeholder: 'Food, a walk, worse skating…' },
    { id: 'unsaid', label: 'Something you noticed and didn’t say', required: false, placeholder: 'Optional. This one is just for him.' }
  ];

  const TAUNTS = [
    'Nice try.',
    'The ice already voted.',
    'That button has plans.',
    'He saw that reach.',
    'You can stop chasing it.',
    'Yesterday answered this.',
    'Fine. It gives up. So should the no.'
  ];

  const STAGES = ['open', 'ask', 'memories', 'quiz', 'rate', 'letter', 'sent'];
  const PROGRESS = { ask: '1 of 5', memories: '2 of 5', quiz: '3 of 5', rate: '4 of 5', letter: '5 of 5' };

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const state = {
    stage: 'open',
    wantsToDate: null,
    dodges: 0,
    kept: {},
    quiz: {},
    ratings: {},
    letter: {},
    delivered: false,
    letterText: ''
  };

  const rink = document.getElementById('rink');
  const polaroid = document.getElementById('polaroid');
  const noBtn = document.getElementById('no-btn');
  const yesBtn = document.getElementById('yes-btn');
  const skaters = new Map();
  let noLifted = false;

  function $(id) { return document.getElementById(id); }

  function loadState() {
    try {
      const raw = sessionStorage.getItem(CONFIG.storageKey);
      if (!raw) return;
      Object.assign(state, JSON.parse(raw));
    } catch (error) {
      sessionStorage.removeItem(CONFIG.storageKey);
    }
  }

  function saveState() {
    const snapshot = {
      stage: state.stage,
      wantsToDate: state.wantsToDate,
      dodges: state.dodges,
      kept: state.kept,
      quiz: state.quiz,
      ratings: state.ratings,
      letter: state.letter,
      delivered: state.delivered,
      letterText: state.letterText
    };
    sessionStorage.setItem(CONFIG.storageKey, JSON.stringify(snapshot));
  }

  function showStage(stageId) {
    state.stage = stageId;
    STAGES.forEach((id) => {
      $('stage-' + id).classList.toggle('is-active', id === stageId);
    });
    $('progress').textContent = PROGRESS[stageId] || '';
    if (stageId !== 'ask') parkNoButton();
    if (stageId === 'sent') renderSeal();
    saveState();
  }

  function keptCount() {
    return MEMORIES.filter((memory) => state.kept[memory.id]).length;
  }

  function refreshMemoryGate() {
    const count = keptCount();
    $('kept-count').textContent = 'Kept ' + count + ' of ' + MEMORIES.length;
    const ready = count === MEMORIES.length;
    const next = $('memories-next');
    next.disabled = !ready;
    next.textContent = ready ? 'These stayed with me' : 'Keep all 6 moments';
  }

  function quizReady() {
    return QUIZ.every((question) => state.quiz[question.id]);
  }

  function refreshQuizGate() {
    const next = $('quiz-next');
    const ready = quizReady();
    next.disabled = !ready;
    next.textContent = ready ? 'Lock these in' : 'Answer all four';
  }

  function ratingsReady() {
    return RATINGS.every((item) => state.ratings[item.id]);
  }

  function averageRating() {
    const values = RATINGS.map((item) => state.ratings[item.id] || 0);
    const total = values.reduce((sum, value) => sum + value, 0);
    return total / RATINGS.length;
  }

  function refreshRateGate() {
    const next = $('rate-next');
    const ready = ratingsReady();
    next.disabled = !ready;
    next.textContent = ready ? 'He can take it' : 'Leave a sign on each';
    $('rate-summary').textContent = ready
      ? (averageRating() >= 4 ? 'That’s a lot of signs.' : 'Noted. Carefully.')
      : '';
  }

  function letterReady() {
    return (state.letter.ask || '').trim().length > 0;
  }

  function refreshLetterGate() {
    $('send-btn').disabled = !letterReady() || state.sending;
  }

  function moveNoButton() {
    const margin = 12;
    const width = noBtn.offsetWidth || 120;
    const height = noBtn.offsetHeight || 48;
    const minY = Math.min(220, window.innerHeight * 0.34);
    const maxX = Math.max(margin, window.innerWidth - width - margin);
    const maxY = Math.max(minY + 8, window.innerHeight - height - margin);
    noBtn.style.left = (margin + Math.random() * Math.max(1, maxX - margin)) + 'px';
    noBtn.style.top = (minY + Math.random() * Math.max(1, maxY - minY)) + 'px';
  }

  function liftNoButton() {
    if (noLifted) return;
    const rect = noBtn.getBoundingClientRect();
    noBtn.style.position = 'fixed';
    noBtn.style.left = rect.left + 'px';
    noBtn.style.top = rect.top + 'px';
    noBtn.style.zIndex = '30';
    noBtn.style.margin = '0';
    noLifted = true;
  }

  function parkNoButton() {
    noBtn.style.position = '';
    noBtn.style.left = '';
    noBtn.style.top = '';
    noBtn.style.zIndex = '';
    noLifted = false;
  }

  function growYes() {
    const scale = Math.min(1 + state.dodges * 0.05, 1.28);
    yesBtn.style.transform = 'scale(' + scale + ')';
  }

  function dodgeNo(event) {
    if (reduceMotion || state.dodges >= CONFIG.dodgesBeforeGiveUp) return;
    if (event && event.cancelable && event.type === 'touchstart') event.preventDefault();
    liftNoButton();
    state.dodges += 1;
    moveNoButton();
    growYes();
    $('taunt').textContent = TAUNTS[Math.min(state.dodges, TAUNTS.length) - 1];
    if (state.dodges >= CONFIG.dodgesBeforeGiveUp) {
      noBtn.textContent = 'Fine. It’s a yes.';
      $('taunt').textContent = TAUNTS[TAUNTS.length - 1];
    }
    saveState();
  }

  function acceptDate(answer) {
    state.wantsToDate = answer;
    yesBtn.style.transform = '';
    showStage('memories');
  }

  function memoryById(id) {
    return MEMORIES.find((memory) => memory.id === id);
  }

  function openMemory(id) {
    const memory = memoryById(id);
    if (!memory) return;
    $('polaroid-img').src = memory.src;
    $('polaroid-img').alt = memory.alt;
    $('polaroid-caption').textContent = memory.caption;
    $('polaroid-keep').textContent = state.kept[id] ? 'Kept' : 'Keep this moment';
    $('polaroid-keep').dataset.id = id;
    if (typeof polaroid.showModal === 'function') polaroid.showModal();
    else polaroid.setAttribute('open', '');
  }

  function keepMemory(id) {
    state.kept[id] = true;
    const skater = skaters.get(id);
    if (skater) skater.classList.add('is-kept');
    $('polaroid-keep').textContent = 'Kept';
    refreshMemoryGate();
    saveState();
    polaroid.close();
  }

  function layoutSkaters(now) {
    if (reduceMotion) return;
    const width = rink.clientWidth;
    const height = rink.clientHeight;
    const rx = width * 0.34;
    const ry = height * 0.30;
    MEMORIES.forEach((memory, index) => {
      const el = skaters.get(memory.id);
      if (!el) return;
      const angle = now * 0.00032 + (index / MEMORIES.length) * Math.PI * 2;
      const depth = (Math.sin(angle) + 1) / 2;
      const x = Math.cos(angle) * rx;
      const y = Math.sin(angle) * ry * 0.92;
      const scale = 0.72 + depth * 0.4;
      const tilt = Math.cos(angle) * 8;
      el.style.transform = 'translate(calc(-50% + ' + x + 'px), calc(-50% + ' + y + 'px)) scale(' + scale + ') rotate(' + tilt + 'deg)';
      el.style.zIndex = String(10 + Math.round(depth * 20));
    });
  }

  function startOrbit(now) {
    layoutSkaters(now || 0);
    if (!reduceMotion) requestAnimationFrame(startOrbit);
  }

  function buildSkaters() {
    if (reduceMotion) rink.classList.add('is-still');
    MEMORIES.forEach((memory) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'skater';
      if (state.kept[memory.id]) button.classList.add('is-kept');
      const img = document.createElement('img');
      img.src = memory.src;
      img.alt = memory.alt;
      button.append(img);
      button.addEventListener('click', () => openMemory(memory.id));
      rink.append(button);
      skaters.set(memory.id, button);
    });
    startOrbit(performance.now());
  }

  function optionButton(question, option) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'option';
    button.textContent = option.label;
    button.setAttribute('aria-pressed', state.quiz[question.id] === option.id ? 'true' : 'false');
    button.addEventListener('click', () => chooseQuiz(question, option.id));
    return button;
  }

  function chooseQuiz(question, optionId) {
    state.quiz[question.id] = optionId;
    const card = document.querySelector('[data-question="' + question.id + '"]');
    card.querySelectorAll('.option').forEach((button, index) => {
      button.setAttribute('aria-pressed', question.options[index].id === optionId ? 'true' : 'false');
    });
    $('wink').textContent = question.winkOn === optionId ? question.wink : '';
    refreshQuizGate();
    saveState();
  }

  function buildQuiz() {
    const form = $('quiz-form');
    QUIZ.forEach((question) => {
      const card = document.createElement('fieldset');
      card.className = 'quiz-card';
      card.dataset.question = question.id;
      const legend = document.createElement('legend');
      legend.textContent = question.prompt;
      const options = document.createElement('div');
      options.className = 'options';
      question.options.forEach((option) => options.append(optionButton(question, option)));
      card.append(legend, options);
      form.append(card);
    });
    refreshQuizGate();
  }

  function paintSigns(row, item) {
    const current = state.ratings[item.id] || 0;
    row.querySelectorAll('.sign').forEach((button) => {
      const score = Number(button.dataset.score);
      button.setAttribute('aria-pressed', score <= current && current > 0 ? 'true' : 'false');
      button.textContent = score <= current ? '♥' : '♡';
    });
  }

  function buildRatings() {
    const list = $('rate-list');
    RATINGS.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'rate-row';
      row.dataset.rating = item.id;
      const label = document.createElement('p');
      label.textContent = item.sign + '  ' + item.label;
      const signs = document.createElement('div');
      signs.className = 'signs';
      signs.setAttribute('role', 'group');
      signs.setAttribute('aria-label', item.label);
      for (let score = 1; score <= 5; score += 1) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'sign';
        button.dataset.score = String(score);
        button.setAttribute('aria-label', score + ' love signs for ' + item.label);
        button.addEventListener('click', () => {
          state.ratings[item.id] = score;
          paintSigns(row, item);
          refreshRateGate();
          saveState();
        });
        signs.append(button);
      }
      row.append(label, signs);
      list.append(row);
      paintSigns(row, item);
    });
    refreshRateGate();
  }

  function buildLetter() {
    const form = $('letter-form');
    PROMPTS.forEach((prompt) => {
      const label = document.createElement('label');
      label.className = 'field';
      const title = document.createElement('span');
      title.textContent = prompt.label + (prompt.required ? '' : ' (optional)');
      const area = document.createElement('textarea');
      area.maxLength = 400;
      area.placeholder = prompt.placeholder;
      area.value = state.letter[prompt.id] || '';
      area.required = prompt.required;
      area.addEventListener('input', () => {
        state.letter[prompt.id] = area.value;
        refreshLetterGate();
        saveState();
      });
      label.append(title, area);
      form.append(label);
    });
    refreshLetterGate();
  }

  function quizLabel(questionId) {
    const question = QUIZ.find((item) => item.id === questionId);
    const option = question.options.find((item) => item.id === state.quiz[questionId]);
    return option ? option.label : '';
  }

  function formatLetter() {
    const lines = [
      'Nikita → Akshat',
      'Would date: ' + (state.wantsToDate || 'unset'),
      'Times the no button fled: ' + state.dodges,
      '',
      'Skates: ' + quizLabel('skates'),
      'Flowers: ' + quizLabel('flowers'),
      'Tree: ' + quizLabel('tree'),
      'Akshat was: ' + quizLabel('him'),
      '',
      'Love signs'
    ];
    RATINGS.forEach((item) => {
      lines.push(item.label + ': ' + (state.ratings[item.id] || 0) + '/5');
    });
    lines.push('', 'Questions for you');
    PROMPTS.forEach((prompt) => {
      const value = (state.letter[prompt.id] || '').trim();
      if (value) lines.push(prompt.label + ': ' + value);
    });
    return lines.join('\n');
  }

  function postWithTimeout(url, options) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), CONFIG.requestTimeoutMs);
    return fetch(url, Object.assign({}, options, { signal: controller.signal }))
      .finally(() => clearTimeout(timer));
  }

  async function deliver(text) {
    const jobs = [];
    jobs.push(postWithTimeout('https://ntfy.sh/' + CONFIG.ntfyTopic, {
      method: 'POST',
      headers: { Title: 'Nikita answered', Priority: '4', Tags: 'purple_heart' },
      body: text
    }));
    if (CONFIG.submitEmail) {
      jobs.push(postWithTimeout('https://formsubmit.co/ajax/' + encodeURIComponent(CONFIG.submitEmail), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ _subject: 'Nikita answered yesterday', message: text })
      }));
    }
    const results = await Promise.allSettled(jobs);
    return results.some((result) => result.status === 'fulfilled' && result.value.ok);
  }

  function burstPetals() {
    if (reduceMotion) return;
    const layer = $('petals');
    for (let i = 0; i < 28; i += 1) {
      const petal = document.createElement('span');
      petal.className = 'petal';
      petal.style.left = Math.random() * 100 + '%';
      petal.style.background = i % 2 ? 'var(--orchid)' : 'var(--gold)';
      petal.style.animationDuration = (2.4 + Math.random() * 2.2) + 's';
      petal.style.animationDelay = Math.random() * 0.3 + 's';
      petal.addEventListener('animationend', () => petal.remove());
      layer.append(petal);
    }
  }

  function renderSeal() {
    const card = $('seal-card');
    card.replaceChildren();
    const title = document.createElement('h2');
    title.textContent = state.wantsToDate === 'yes' ? 'Yes, she would.' : 'She caught the no.';
    card.append(title);
    PROMPTS.forEach((prompt) => {
      const value = (state.letter[prompt.id] || '').trim();
      if (!value) return;
      const paragraph = document.createElement('p');
      paragraph.textContent = value;
      card.append(paragraph);
    });
    $('sent-title').textContent = state.delivered ? 'He has it.' : 'It stayed on this phone.';
    $('retry-btn').hidden = state.delivered;
    if (state.delivered) burstPetals();
  }

  async function sendLetter() {
    if (!letterReady() || state.sending) return;
    state.sending = true;
    refreshLetterGate();
    $('send-status').textContent = 'Sending…';
    state.letterText = formatLetter();
    try {
      state.delivered = await deliver(state.letterText);
    } catch (error) {
      state.delivered = false;
    }
    state.sending = false;
    $('send-status').textContent = '';
    showStage('sent');
  }

  async function copyLetter() {
    const text = state.letterText || formatLetter();
    try {
      await navigator.clipboard.writeText(text);
      $('sent-title').textContent = 'Copied.';
    } catch (error) {
      $('sent-title').textContent = 'Copy didn’t work. Screenshot the card.';
    }
  }

  function startIce() {
    if (reduceMotion) return;
    const canvas = $('ice');
    const context = canvas.getContext('2d');
    const marks = [];

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * ratio);
      canvas.height = Math.floor(window.innerHeight * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    window.addEventListener('resize', resize);
    resize();
    window.addEventListener('pointermove', (event) => {
      marks.push({ x: event.clientX, y: event.clientY, life: 0.65 });
      if (marks.length > 48) marks.shift();
    }, { passive: true });

    function draw() {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = 1; i < marks.length; i += 1) {
        const mark = marks[i];
        mark.life *= 0.985;
        context.strokeStyle = 'rgba(255,255,255,' + (mark.life * 0.7) + ')';
        context.lineWidth = 2.2;
        context.lineCap = 'round';
        context.beginPath();
        context.moveTo(marks[i - 1].x, marks[i - 1].y);
        context.lineTo(mark.x, mark.y);
        context.stroke();
      }
      while (marks.length && marks[0].life < 0.04) marks.shift();
      requestAnimationFrame(draw);
    }
    draw();
  }

  function bind() {
    $('open-btn').addEventListener('click', () => showStage('ask'));
    yesBtn.addEventListener('click', () => acceptDate('yes'));
    noBtn.addEventListener('mouseenter', dodgeNo);
    noBtn.addEventListener('touchstart', dodgeNo, { passive: false });
    noBtn.addEventListener('click', (event) => {
      const fromKeyboard = event.detail === 0;
      const gaveUp = state.dodges >= CONFIG.dodgesBeforeGiveUp;
      if (!fromKeyboard && !reduceMotion && !gaveUp) return;
      acceptDate(gaveUp ? 'yes' : 'no');
    });
    $('memories-next').addEventListener('click', () => showStage('quiz'));
    $('quiz-next').addEventListener('click', () => { if (quizReady()) showStage('rate'); });
    $('rate-next').addEventListener('click', () => { if (ratingsReady()) showStage('letter'); });
    $('send-btn').addEventListener('click', sendLetter);
    $('retry-btn').addEventListener('click', sendLetter);
    $('copy-btn').addEventListener('click', copyLetter);
    $('replay-btn').addEventListener('click', () => {
      sessionStorage.removeItem(CONFIG.storageKey);
      window.location.reload();
    });
    $('polaroid-keep').addEventListener('click', () => keepMemory($('polaroid-keep').dataset.id));
  }

  loadState();
  buildSkaters();
  buildQuiz();
  buildRatings();
  buildLetter();
  bind();
  startIce();
  refreshMemoryGate();
  showStage(STAGES.includes(state.stage) ? state.stage : 'open');
})();
