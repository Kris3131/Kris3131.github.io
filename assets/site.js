// 每一頁共用：中英切換
(() => {
  const root = document.documentElement, btn = document.getElementById('lang');
  const titles = { zh: document.title, en: root.dataset.titleEn || document.title };
  const apply = l => {
    root.dataset.lang = l;
    root.lang = l === 'zh' ? 'zh-Hant' : 'en';
    document.title = titles[l];
    btn.textContent = l === 'zh' ? 'English' : '中文';
    document.querySelectorAll('[data-aria-zh]').forEach(n => n.setAttribute('aria-label', n.dataset[l === 'zh' ? 'ariaZh' : 'ariaEn']));
    dispatchEvent(new Event('langchange'));
  };
  apply(root.dataset.lang);
  btn.addEventListener('click', () => {
    const l = root.dataset.lang === 'zh' ? 'en' : 'zh';
    try { localStorage.setItem('lang', l); } catch (e) {}
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion:reduce)').matches) document.startViewTransition(() => apply(l)).ready.catch(() => {});
    else apply(l);
  });
})();
// 給互動元件用：T('中文','English') 會產生兩種語言
const T = (z, e) => `<span class="z">${z}</span><span class="e">${e}</span>`;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
