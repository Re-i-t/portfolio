// 作品一覧（トップページ / 隠しページ共通）
// window.__WORKS__ はビルド時に build.mjs が埋め込む
(() => {
  const PREVIEW_WIDTH = 1440;
  const ALL = 'All';
  const works = Array.isArray(window.__WORKS__) ? window.__WORKS__ : [];
  const grid = document.querySelector('[data-grid]');
  const filters = document.querySelector('[data-filters]');
  const count = document.querySelector('[data-count]');
  if (!grid) return;

  const escapeHtml = (value) =>
    String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  const scaleObserver = new ResizeObserver((entries) => {
    entries.forEach(({ target, contentRect }) => {
      target.style.setProperty('--scale', String(contentRect.width / PREVIEW_WIDTH));
    });
  });

  function mediaHtml(work) {
    if (work.thumbnail) {
      return `<img src="${escapeHtml(work.thumbnail)}" alt="" loading="lazy">`;
    }
    // サムネイル画像がなければ、LP そのものを縮小表示する
    return `<iframe src="works/${encodeURIComponent(work.slug)}/" loading="lazy" scrolling="no" tabindex="-1" aria-hidden="true" title=""></iframe>`;
  }

  function cardHtml(work) {
    const tags = work.tags.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('');
    return `
      <a class="card" href="viewer.html?w=${encodeURIComponent(work.slug)}">
        <div class="card-media">${mediaHtml(work)}</div>
        <div class="card-body">
          <div class="card-meta"><span>${escapeHtml(work.client)}</span><span>${escapeHtml(work.date)}</span></div>
          <h3 class="card-title">${escapeHtml(work.title)}</h3>
          ${work.description ? `<p class="card-desc">${escapeHtml(work.description)}</p>` : ''}
          ${tags ? `<div class="tags">${tags}</div>` : ''}
        </div>
      </a>`;
  }

  function renderGrid(activeTag) {
    const list = activeTag === ALL ? works : works.filter((w) => w.tags.includes(activeTag));
    if (count) count.textContent = `(${list.length})`;
    grid.innerHTML = list.length
      ? list.map(cardHtml).join('')
      : '<p class="empty">まだ作品がありません。works/ フォルダに追加してください。</p>';
    grid.querySelectorAll('.card-media').forEach((el) => scaleObserver.observe(el));
  }

  function renderFilters() {
    if (!filters) return;
    const tags = [ALL, ...new Set(works.flatMap((w) => w.tags))];
    if (tags.length <= 2) return; // タグが1種類以下なら絞り込み不要
    filters.innerHTML = tags
      .map((t, i) => `<button class="chip${i === 0 ? ' is-active' : ''}" data-tag="${escapeHtml(t)}">${escapeHtml(t)}</button>`)
      .join('');
    filters.addEventListener('click', (event) => {
      const chip = event.target.closest('[data-tag]');
      if (!chip) return;
      filters.querySelectorAll('.chip').forEach((c) => c.classList.toggle('is-active', c === chip));
      renderGrid(chip.dataset.tag);
    });
  }

  // 「Lock」ボタン：保存済みの鍵を消して、パスワード画面に戻す
  document.querySelectorAll('[data-lock]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ['main', 'secret'].forEach((realm) => localStorage.removeItem(`pf-key:${realm}`));
      location.reload();
    });
  });

  renderFilters();
  renderGrid(ALL);
})();
