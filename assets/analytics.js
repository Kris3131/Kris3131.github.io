// Google Analytics（帳號資源：inside-out）。只在正式網址上記錄，本機預覽不算
(() => {
  const ID = 'G-RL8KF7H03V';
  // 自己的裝置打開 https://kris3131.github.io/#notrack 一次，之後就不計入；#track 恢復
  let off = false;
  try {
    if (location.hash === '#notrack') localStorage.setItem('notrack', '1');
    if (location.hash === '#track') localStorage.removeItem('notrack');
    off = localStorage.getItem('notrack') === '1';
  } catch (e) {}
  if (location.hostname !== 'kris3131.github.io' || off) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const s = document.createElement('script');
  s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.append(s);

  // 每個動作在一次瀏覽中只記一次，數字才代表「有多少次瀏覽用過」
  const sent = new Set(), send = n => { if (!sent.has(n)) { sent.add(n); gtag('event', n, { transport_type: 'beacon' }); } };
  const clicks = [
    ['a[href^="mailto:"]', 'contact_email'], ['#print', 'resume_print'], ['#tidy', 'demo_tidy'], ['#dog', 'demo_home_dog'], ['#seasons button', 'demo_office'],
    ['#swap', 'demo_sop_swap'], ['#punch', 'demo_checkin'], ['#run', 'demo_morning'], ['#rule', 'demo_writing'], ['#vers button', 'demo_versions']];
  document.addEventListener('click', e => {
    for (const [q, n] of clicks) if (e.target.closest(q)) send(n);
    if (e.target.closest('#lang')) send(document.documentElement.dataset.lang === 'en' ? 'lang_to_zh' : 'lang_to_en');
  }, true); // 要在按鈕換文字之前先記，所以用 capture
  document.addEventListener('pointerdown', e => { if (e.target.closest('#pet')) send('demo_pet'); });
  // 複製信箱也算想聯絡：contact_email＝點或複製，contact_email_copy＝其中用複製的
  document.addEventListener('copy', () => { if (String(getSelection()).includes('krischiang')) { send('contact_email'); send('contact_email_copy'); } });
  // 摸狗示範：只記第一次的結果，之後玩家已經知道答案了
  let first = true;
  addEventListener('pet-result', e => { if (first && e.detail) { first = false; send(e.detail); } });

  // 讀到哪一段：段落停在畫面中央 2 秒以上才算
  const seen = (el, n) => {
    if (!el) return; let t;
    new IntersectionObserver(([x]) => { clearTimeout(t); if (x.isIntersecting) t = setTimeout(() => send(n), 2000); }, { rootMargin: '-49% 0px -49% 0px' }).observe(el);
  };
  const page = location.pathname.split('/').pop() || 'index.html', sec = [...document.querySelectorAll('main section')];
  const names = {
    'index.html': [, 'home_1_about', 'home_2_workbench', 'home_3_happydoggy', 'home_4_office', 'home_5_igcards', 'home_6_others', 'home_7_posts'],
    'workbench.html': [, 'wb_1_problem', 'wb_2_checkin', 'wb_3_deadline', 'wb_4_skill', 'wb_5_writing', 'wb_6_results', 'wb_7_built']
  }[page];
  if (names) names.forEach((n, i) => seen(sec[i], 'read_' + n));
  if (location.pathname.includes('/posts/')) {
    // 兩種語言各標一次，看得到的那個才會觸發
    document.querySelectorAll('.prose>div').forEach(d => { const k = d.children; seen(k[Math.floor(k.length / 2)], 'read_post_half'); seen(k[k.length - 1], 'read_post_end'); });
  }
  document.addEventListener('input', e => { if (e.target.id === 'day') send('demo_deadline'); });
})();
