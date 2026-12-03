// 作品の詳細ビューア：viewer.html?w=<slug>
// デバイス幅（PC / Tablet / SP）を切り替えて LP の UI を確認できる
(() => {
  const DEVICES = { desktop: 1440, tablet: 768, mobile: 390 };
  const NARROW_SCREEN = 860;
  const works = Array.isArray(window.__WORKS__) ? window.__WORKS__ : [];
  const slug = new URLSearchParams(location.search).get('w');
  const index = works.findIndex((w) => w.slug === slug);
  const work = works[index];

  const $ = (sel) => document.querySelector(sel);
  const stage = $('[data-stage]');
  const frame = $('[data-frame]');
  const info = $('[data-info]');

  if (!work) {
    stage.innerHTML = '<p class="empty">作品が見つかりませんでした。<br><a href="./">一覧に戻る</a></p>';
    return;
  }

  const workUrl = `works/${encodeURIComponent(work.slug)}/`;
  document.title = `${work.title} | ${document.title}`;
  $('[data-title]').textContent = work.title;
  $('[data-open]').href = workUrl;
  frame.src = workUrl;
  frame.title = work.title;

  // 情報パネル
  $('[data-info-title]').textContent = work.title;
  $('[data-info-desc]').textContent = work.description;
  const rows = [['Client', work.client], ['Role', work.role], ['Date', work.date], ['Tags', work.tags.join(' / ')]]
    .filter(([, v]) => v);
  $('[data-info-list]').replaceChildren(
    ...rows.flatMap(([k, v]) => {
      const dt = document.createElement('dt');
      dt.textContent = k;
      const dd = document.createElement('dd');
      dd.textContent = v;
      return [dt, dd];
    }),
  );

  // 前後の作品
  const setNav = (sel, target) => {
    const el = $(sel);
    if (target) el.href = `viewer.html?w=${encodeURIComponent(target.slug)}`;
    else el.setAttribute('aria-disabled', 'true');
  };
  setNav('[data-prev]', works[index - 1]);
  setNav('[data-next]', works[index + 1]);

  // デバイス切り替え：iframe を実寸で描画し、ステージに収まるよう縮小する
  let device = window.innerWidth <= NARROW_SCREEN ? 'fit' : 'desktop';

  function layout() {
    const { width: sw, height: sh } = stage.getBoundingClientRect();
    const deviceWidth = device === 'fit' ? sw : DEVICES[device];
    const scale = Math.min(1, sw / deviceWidth);
    frame.style.width = `${deviceWidth}px`;
    frame.style.height = `${sh / scale}px`;
    frame.style.transform = `translateX(${(-deviceWidth * scale) / 2}px) scale(${scale})`;
    stage.dataset.device = device;
    document.querySelectorAll('[data-device]').forEach((b) => b.classList.toggle('is-active', b.dataset.device === device));
  }

  function setDevice(next) {
    device = next;
    layout();
  }

  document.querySelectorAll('button[data-device]').forEach((btn) => {
    btn.addEventListener('click', () => setDevice(btn.dataset.device));
  });
  $('[data-toggle-info]').addEventListener('click', () => {
    info.hidden = !info.hidden;
    layout();
  });
  if (window.innerWidth <= NARROW_SCREEN) info.hidden = true;

  window.addEventListener('keydown', (e) => {
    const keyMap = { 1: 'desktop', 2: 'tablet', 3: 'mobile' };
    if (keyMap[e.key]) setDevice(keyMap[e.key]);
    if (e.key === 'ArrowLeft' && works[index - 1]) $('[data-prev]').click();
    if (e.key === 'ArrowRight' && works[index + 1]) $('[data-next]').click();
    if (e.key === 'Escape') location.href = './';
  });

  new ResizeObserver(layout).observe(stage);
})();
