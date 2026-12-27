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
  document.addEventListener('input', e => { if (e.target.id === 'day') send('demo_deadline'); });
})();
