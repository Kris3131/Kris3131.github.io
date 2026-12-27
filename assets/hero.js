// 首頁：雜事表單掉下來堆滿畫面，按一下收走
(() => {
  const hero = document.querySelector('.hero'), pile = document.getElementById('pile'), btn = document.getElementById('tidy');
  if (!hero || !window.Matter) return;
  const auto = ['自動', 'Automatic'], one = ['打卡一次', 'One tap'], ai = ['AI 擬稿', 'AI drafts'], list = ['自動列出', 'Auto-listed'];
  const chores = [
    ['建案件資料夾', 'Create case folder', auto], ['存附件', 'Save attachments', auto], ['在 Notion 開新頁', 'Open a Notion page', auto],
    ['建訪查資料夾', 'Create visit folder', one], ['把連結貼回行事曆', 'Paste link in calendar', one], ['開訪查紀錄', 'Start visit record', one],
    ['改外出狀態', 'Update visit status', one], ['找誰還沒聯繫', 'Who needs a call?', list], ['找 30 天沒更新的案', 'Cases idle 30 days', list],
    ['統計件數', 'Count the cases', list], ['查地址、排順序', 'Look up addresses', list], ['把來信記回案件', 'Log emails to case', ai],
    ['擬派查通知', 'Draft assignment note', ai], ['擬回信', 'Draft replies', ai], ['排外出草稿', 'Draft the visit plan', ai]
  ];
  if (innerWidth < 700) chores.splice(0, 15, ...[0, 2, 3, 4, 5, 7, 8, 10, 11, 13].map(i => chores[i])); // 手機只放十張
  const human = [['現場訪查', 'Visit the site'], ['判斷動物狀況', 'Judge its condition'], ['決定下一步', 'Decide what happens next']];
  const colors = ['#fff', 'var(--pink)', 'var(--yellow)', 'var(--mint)'];
  const { Engine, Bodies, Body, Composite, Constraint } = Matter;
  let W, H, sw, sh, engine, items = [], walls = [], tidy = false, raf = 0, drag = null;

  pile.innerHTML = chores.map((c, i) => `<div class="slip" style="background-color:${colors[i % 4]}"><b>${T(c[0], c[1])}</b><i>${T(c[2][0], c[2][1])}</i></div>`).join('')
    + human.map(c => `<div class="slip human"><b>${T(c[0], c[1])}</b><i>${T('人來做', 'Needs a person')}</i></div>`).join('');
  const els = [...pile.children], choreEls = els.slice(0, chores.length), humanEls = els.slice(chores.length);

  const put = (el, x, y, a) => { el.style.transform = `translate(${x}px,${y}px) rotate(${a}rad)`; };
  function build() {
    cancelAnimationFrame(raf);
    W = pile.clientWidth; H = pile.clientHeight;
    sw = W < 700 ? 132 : 188; sh = W < 700 ? 58 : 70;
    pile.style.setProperty('--sw', sw + 'px'); pile.style.setProperty('--sh', sh + 'px');
    engine = Engine.create({ gravity: { y: 1.1 } });
    walls = [Bodies.rectangle(W / 2, H + 40, W * 3, 80, { isStatic: true }), Bodies.rectangle(-40, 0, 80, H * 6, { isStatic: true }), Bodies.rectangle(W + 40, 0, 80, H * 6, { isStatic: true })];
    Composite.add(engine.world, walls);
    items = choreEls.map((el, i) => {
      const right = W < 700 ? Math.random() : .3 + Math.random() * .7;
      const b = Bodies.rectangle(sw / 2 + right * (W - sw), -80 - i * (W < 700 ? 90 : 120), sw, sh, { restitution: .12, friction: .55, density: .002, angle: (Math.random() - .5) * 1.1 });
      Composite.add(engine.world, b);
      return { el, b };
    });
    if (calm || tidy) for (let i = 0; i < 420; i++) Engine.update(engine, 1000 / 60);
    items.forEach(o => put(o.el, o.b.position.x - sw / 2, o.b.position.y - sh / 2, o.b.angle));
    if (tidy) arrange(); else if (!calm) loop();
  }
  let last = 0;
  function loop(t = 0) {
    raf = requestAnimationFrame(loop);
    if (scrollY > hero.offsetHeight) return;
    // 以固定步長推進，慢的電腦也不會穿牆
    const n = Math.min(3, Math.max(1, Math.round((t - last) / 16.7))); last = t;
    for (let i = 0; i < n; i++) Engine.update(engine, 1000 / 60);
    for (const o of items) put(o.el, o.b.position.x - sw / 2, o.b.position.y - sh / 2, o.b.angle);
  }
  function arrange() {
    cancelAnimationFrame(raf);
    pile.classList.add('tidy');
    const gap = W < 700 ? 6 : 12, cols = Math.max(2, Math.min(5, Math.floor((W + gap) / (sw + gap))));
    // 手機空間小，同一欄的表單疊起來
    const rows = Math.ceil(chores.length / cols), hh = W < 700 ? 84 : 104;
    const room = H - (btn.getBoundingClientRect().bottom - pile.getBoundingClientRect().top) - 30 - hh - 26 - 20 - sh, step = Math.max(30, Math.min(sh + gap, room / (rows - 1)));
    const x0 = (W - (cols * sw + (cols - 1) * gap)) / 2, base = H - 20 - sh - (rows - 1) * step;
    choreEls.forEach((el, i) => { const c = i % cols, r = Math.floor(i / cols); el.style.zIndex = r; el.style.transitionDelay = calm ? '0s' : i * 22 + 'ms'; put(el, x0 + c * (sw + gap), base + r * step, 0); });
    const hw = W < 700 ? (W - 16) / 3 : 250, hx = (W - 3 * hw - 2 * (W < 700 ? 8 : 20)) / 2;
    pile.style.setProperty('--hw', hw + 'px'); pile.style.setProperty('--hh', hh + 'px');
    humanEls.forEach((el, i) => { el.style.transitionDelay = calm ? '0s' : 420 + i * 110 + 'ms'; put(el, hx + i * (hw + (W < 700 ? 8 : 20)), base - hh - 26, (i - 1) * .025); });
  }
  btn.addEventListener('click', () => {
    tidy = !tidy;
    btn.setAttribute('aria-pressed', tidy);
    btn.innerHTML = tidy ? T('再弄亂一次', 'Mess it up again') : T('把雜事收走', 'Clear the busywork');
    if (tidy) return arrange();
    pile.classList.remove('tidy');
    els.forEach(el => { el.style.transitionDelay = '0s'; el.style.zIndex = ''; });
    build();
  });
  // 可以用滑鼠或手指拖動表單
  pile.addEventListener('pointerdown', e => {
    const i = choreEls.indexOf(e.target.closest('.slip')); if (i < 0 || tidy || calm) return;
    const r = pile.getBoundingClientRect(), p = { x: e.clientX - r.left, y: e.clientY - r.top }, b = items[i].b;
    drag = Constraint.create({ pointA: p, bodyB: b, pointB: { x: p.x - b.position.x, y: p.y - b.position.y }, stiffness: .15, damping: .1, length: 0 });
    Composite.add(engine.world, drag);
  });
  addEventListener('pointermove', e => { if (drag) { const r = pile.getBoundingClientRect(); drag.pointA = { x: e.clientX - r.left, y: Math.min(e.clientY - r.top, H) }; } });
  const drop = () => { if (drag) { Composite.remove(engine.world, drag); drag = null; } };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  let pw = 0; new ResizeObserver(() => { if (pile.clientWidth !== pw) { pw = pile.clientWidth; build(); } }).observe(pile);
})();
