// 趣味の部屋のレコードプレイヤー：ジャケットを選ぶ → 盤を出す → のせる → 針を落とす → 音がだんだん大きくなる
// 曲の一覧は index.html の home-content（records）にある。このファイルには曲名などを書かない
//   youtube + from / to … 公式動画を指定の秒数から流す（規約により、動画の画面は隠さず見せる）
//   src + from / to     … 自分で用意した音声ファイル（権利のあるものだけ）
//   tune                … ここで合成するサンプル曲
window.__RECORDS__ = (() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const wait = (ms) => new Promise((r) => { setTimeout(r, calm.matches ? Math.min(ms, 120) : ms); });
  const OUT = 'cubic-bezier(.22,.8,.24,1)';
  const SOFT = 'cubic-bezier(.6,.05,.25,1)';

  // アームの角度（度）。0 = 真下。本体の絵（deck.webp）の軸の位置と、針までの長さから出した値
  const ARM = { rest: 3, start: 26.5, end: 47 };
  const TURN = 1800; // 33回転 = 1.8秒で1周
  const FADE_IN = 5000;
  const FADE_OUT = 2500;

  let view; // <dialog>
  let list = [];
  let now = -1; // のっているレコード
  let busy = false;
  let run = 0; // 閉じたら増える。途中の動きはこれを見て止まる
  let paused = false;
  let ended = false;
  let ending = false;
  let level = 0.7;
  let angle = ARM.rest;
  let spin = null;
  let spinTimer = 0;
  let sound = null;
  let tick = 0;

  const STOP = Symbol('stop');
  const guard = async (promise, mine) => { const v = await promise; if (mine !== run) throw STOP; return v; };

  // 裏のタブで演出が止まっても、先へ進むようにする
  async function move(el, to, ms, easing = SOFT, frames = null) {
    const time = calm.matches ? 1 : ms;
    const a = el.animate(frames ?? [{}, to], { duration: time, easing, fill: 'forwards' });
    await Promise.race([a.finished.catch(() => {}), new Promise((r) => { setTimeout(r, time + 250); })]);
    Object.assign(el.style, to);
    a.cancel();
  }

  /* ---------- 盤とジャケットの絵 ---------- */
  let vinylUrl = '';
  function vinyl() {
    if (vinylUrl) return vinylUrl;
    const S = 1100;
    const R = S / 2;
    const c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d');
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const ring = (r) => { g.beginPath(); g.arc(R, R, r, 0, 7); };
    g.fillStyle = '#0b0b0c';
    ring(R - 1); g.fill();
    const gaps = [0.9, 0.77, 0.665, 0.53, 0.445]; // 曲と曲の間
    let swell = 0.5;
    g.lineWidth = 0.75;
    for (let r = R * 0.965; r > R * 0.405; r -= 0.9) {
      swell = Math.min(1, Math.max(0, swell + (rnd() - 0.5) * 0.22));
      const v = gaps.some((k) => Math.abs(r / R - k) < 0.0042) ? 4 : 15 + swell * 20 + rnd() * 13;
      g.strokeStyle = `rgb(${v},${v},${v + 1.5})`;
      ring(r); g.stroke();
    }
    // 内側の送り溝
    g.strokeStyle = '#26262a';
    g.lineWidth = 1;
    g.beginPath();
    for (let t = 0; t < Math.PI * 6; t += 0.04) { const r = R * (0.405 - 0.0034 * t); g.lineTo(R + Math.cos(t) * r, R + Math.sin(t) * r); }
    g.stroke();
    // 縁の盛り上がり
    const edge = g.createRadialGradient(R, R, R * 0.965, R, R, R);
    [[0, 'rgba(255,255,255,0)'], [0.45, 'rgba(255,255,255,.16)'], [0.8, 'rgba(0,0,0,.4)'], [1, 'rgba(255,255,255,.12)']].forEach(([at, color]) => edge.addColorStop(at, color));
    g.fillStyle = edge; ring(R - 1); g.fill();
    // ほこりと、ごく薄いすり傷（回っているのが分かる手がかりにもなる）
    for (let i = 0; i < 90; i += 1) {
      const a = rnd() * 6.3; const r = R * (0.42 + rnd() * 0.54);
      g.fillStyle = `rgba(255,255,255,${0.08 + rnd() * 0.22})`;
      g.fillRect(R + Math.cos(a) * r, R + Math.sin(a) * r, 0.8 + rnd(), 0.8 + rnd());
    }
    g.lineWidth = 0.6;
    for (let i = 0; i < 9; i += 1) {
      const a = rnd() * 6.3; const r = R * (0.5 + rnd() * 0.4);
      g.strokeStyle = `rgba(255,255,255,${0.04 + rnd() * 0.05})`;
      g.beginPath(); g.arc(R + rnd() * 60 - 30, R + rnd() * 60 - 30, r, a, a + 0.15 + rnd() * 0.3); g.stroke();
    }
    vinylUrl = c.toDataURL('image/webp', 0.92);
    return vinylUrl;
  }

  // サンプル用に自作したジャケット
  const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const COVERS = {
    sun: (a, b) => `${range(9, (i) => `<circle cx="150" cy="188" r="${132 - i * 14}" fill="${i % 2 ? a : b}"/>`)}<path d="M0 188H300V300H0Z" fill="${b}"/>${range(7, (i) => `<path d="M0 ${200 + i * 15}H300" stroke="${a}" stroke-width="${1 + i}"/>`)}`,
    wave: (a, b) => range(26, (i) => { const y = 40 + i * 9; return `<path d="M-10 ${y}C70 ${y - 62 * Math.sin(i / 4)} 120 ${y + 54 * Math.cos(i / 5)} 170 ${y}S260 ${y - 40} 310 ${y}" fill="none" stroke="${b}" stroke-width="2"/>`; }),
    blocks: (a, b) => range(16, (i) => { const x = 30 + (i % 4) * 60; const y = 30 + Math.floor(i / 4) * 60; return [`<path d="M${x} ${y}h60a60 60 0 0 1-60 60z" fill="${b}"/>`, `<circle cx="${x + 30}" cy="${y + 30}" r="30" fill="${b}"/>`, `<path d="M${x + 60} ${y}v60h-60a60 60 0 0 1 60-60z" fill="${b}"/>`, `<circle cx="${x + 30}" cy="${y + 30}" r="12" fill="${b}"/>`][(i * 7 + Math.floor(i / 4)) % 4]; }),
    night: (a, b) => `<circle cx="206" cy="92" r="38" fill="${b}"/>${range(40, (i) => `<circle cx="${(i * 73) % 300}" cy="${(i * 41) % 190}" r="${0.7 + (i % 3) * 0.6}" fill="${b}"/>`)}${range(3, (k) => `<path d="M0 ${206 + k * 26}L${50 + k * 30} ${160 + k * 30}L${110 + k * 14} ${204 + k * 24}L${190 - k * 22} ${150 + k * 34}L300 ${214 + k * 22}V300H0Z" fill="${b}" opacity="${0.16 + k * 0.2}"/>`)}`,
    bloom: (a, b) => `${range(12, (i) => `<ellipse cx="150" cy="86" rx="25" ry="68" fill="${b}" opacity=".62" transform="rotate(${i * 30} 150 150)"/>`)}<circle cx="150" cy="150" r="22" fill="${a}"/>`,
  };
  function art(rec) {
    if (rec.art) return rec.art;
    if (rec.youtube) return `https://i.ytimg.com/vi/${encodeURIComponent(rec.youtube)}/maxresdefault.jpg`; // 公式音源の画像は中央がジャケット
    const [name, a, b] = rec.cover ?? ['sun', '#e9dcc4', '#c4472e'];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="${a}"/>${(COVERS[name] ?? COVERS.sun)(a, b)}<text x="14" y="22" font-family="Helvetica,Arial,sans-serif" font-size="15" font-weight="700" letter-spacing="1" fill="${b}">${esc(rec.title)}</text></svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27')}`;
  }
  const jacketHtml = (rec) => `<span class="jk"><span class="jk-art" style="background-image:url('${esc(art(rec))}')"></span></span>`;
  const discHtml = (rec) => `<span class="disc"><span class="disc-turn"><img src="${vinyl()}" alt=""><span class="disc-label" style="--c:${esc(rec.color ?? '#b8402c')}"><b>${esc(rec.title)}</b><i>SIDE A</i><small>${esc(rec.artist)}</small></span></span><span class="disc-shine"></span><span class="disc-hole"></span></span>`;

  /* ---------- 音 ---------- */
  let ctx;
  function audio() {
    ctx ??= new (window.AudioContext ?? window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  // 針を落とした「プツッ」と、そのあとのチリチリ音
  function crackle() {
    const c = audio();
    const len = c.sampleRate * 4;
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) d[i] = (Math.random() - 0.5) * 0.012;
    for (let k = 0; k < 70; k += 1) {
      const at = Math.floor(Math.random() * (len - 200));
      const v = 0.05 + Math.random() ** 4 * 0.4;
      for (let i = 0; i < 60; i += 1) d[at + i] += (Math.random() - 0.5) * v * Math.exp(-i / 9);
    }
    const src = c.createBufferSource();
    src.buffer = buf; src.loop = true;
    const gain = c.createGain();
    gain.gain.value = 0.5 * level;
    const thump = c.createOscillator();
    const tg = c.createGain();
    const t = c.currentTime;
    thump.frequency.setValueAtTime(90, t); thump.frequency.exponentialRampToValueAtTime(38, t + 0.16);
    tg.gain.setValueAtTime(0.4 * level + 0.001, t); tg.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    thump.connect(tg).connect(c.destination); thump.start(); thump.stop(t + 0.25);
    src.connect(gain).connect(c.destination); src.start();
    return {
      quiet: () => gain.gain.setTargetAtTime(0.1 * level, c.currentTime, 1.4),
      stop: () => { gain.gain.setTargetAtTime(0, c.currentTime, 0.05); try { src.stop(c.currentTime + 0.3); } catch { /* 停止ずみ */ } },
    };
  }

  // サンプル曲。8小節を合成してくり返す
  const TUNES = {
    lofi: { bpm: 78, chords: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 65]], wave: 'triangle', beat: true, step: 2 },
    city: { bpm: 104, chords: [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [55, 58, 62, 65]], wave: 'sawtooth', beat: true, step: 1 },
    ambient: { bpm: 60, chords: [[50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 61]], wave: 'sine', beat: false, step: 2 },
    waltz: { bpm: 92, chords: [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]], wave: 'triangle', beat: false, step: 1 },
    drive: { bpm: 122, chords: [[52, 55, 59, 64], [48, 52, 55, 60], [55, 59, 62, 67], [50, 54, 57, 62]], wave: 'square', beat: true, step: 1 },
  };
  async function synth(name) {
    const t = TUNES[name] ?? TUNES.lofi;
    const beat = 60 / t.bpm;
    const length = beat * 32;
    const rate = 32000;
    const o = new OfflineAudioContext(2, Math.floor(length * rate), rate);
    const lp = o.createBiquadFilter(); lp.frequency.value = 2400; lp.connect(o.destination);
    const note = (m, at, dur, vol, type, pan = 0) => {
      const osc = o.createOscillator(); const g = o.createGain(); const p = o.createStereoPanner();
      const end = Math.min(length, at + dur);
      osc.type = type; osc.frequency.value = 440 * 2 ** ((m - 69) / 12); p.pan.value = pan;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + 0.03); g.gain.exponentialRampToValueAtTime(0.0008, end);
      osc.connect(g).connect(p).connect(lp); osc.start(at); osc.stop(end);
    };
    const noise = o.createBuffer(1, rate * 0.2, rate);
    noise.getChannelData(0).forEach((_, i, d) => { d[i] = Math.random() * 2 - 1; });
    const hit = (at, dur, vol, freq) => {
      const s = o.createBufferSource(); const f = o.createBiquadFilter(); const g = o.createGain();
      s.buffer = noise; f.type = 'highpass'; f.frequency.value = freq;
      g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.001, at + dur);
      s.connect(f).connect(g).connect(o.destination); s.start(at); s.stop(at + dur);
    };
    const kick = (at) => {
      const k = o.createOscillator(); const g = o.createGain();
      k.frequency.setValueAtTime(120, at); k.frequency.exponentialRampToValueAtTime(42, at + 0.12);
      g.gain.setValueAtTime(0.34, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.25);
      k.connect(g).connect(o.destination); k.start(at); k.stop(at + 0.26);
    };
    for (let bar = 0; bar < 8; bar += 1) {
      const ch = t.chords[bar % 4];
      const at = bar * beat * 4;
      ch.forEach((m, i) => note(m, at, beat * 4, 0.055, 'triangle', (i - 1.5) * 0.35));
      [0, 1.5, 2.5].forEach((b) => note(ch[0] - 12, at + b * beat, beat * 1.1, 0.2, 'sine'));
      for (let k = 0; k < 8; k += t.step) note(ch[[0, 2, 1, 3, 2, 1, 3, 2][(k + bar) % 8]] + 12, at + k * beat / 2, beat * 0.9, t.wave === 'sine' ? 0.1 : 0.05, t.wave, Math.sin(k + bar) * 0.5);
      if (!t.beat) continue;
      [0, 2].forEach((b) => kick(at + b * beat));
      [1, 3].forEach((b) => hit(at + b * beat, 0.16, 0.12, 1500));
      for (let k = 0; k < 8; k += 1) hit(at + k * beat / 2 + (k % 2 ? beat * 0.06 : 0), 0.05, 0.04, 6500);
    }
    return o.startRendering();
  }

  // どの音源も同じ使い方にそろえる： play / pause / volume(0–1) / time / length / destroy
  async function tuneSound(rec) {
    const c = audio();
    const buffer = await synth(rec.tune);
    const gain = c.createGain(); gain.gain.value = 0; gain.connect(c.destination);
    let src = null; let began = 0; let done = 0;
    return {
      length: buffer.duration * 4,
      async play() { src = c.createBufferSource(); src.buffer = buffer; src.loop = true; src.connect(gain); src.start(0, done % buffer.duration); began = c.currentTime - done; },
      pause() { done = c.currentTime - began; src?.stop(); src = null; },
      volume(v) { gain.gain.setTargetAtTime(v * 0.9, c.currentTime, 0.04); },
      time: () => (src ? c.currentTime - began : done),
      destroy() { src?.stop(); src = null; gain.disconnect(); },
    };
  }
  async function fileSound(rec) {
    const el = new Audio(rec.src);
    const from = rec.from ?? 0;
    el.preload = 'auto'; el.volume = 0; el.currentTime = from;
    el.addEventListener('ended', () => finish());
    return {
      get length() { return (rec.to ?? (el.duration || from + 180)) - from; },
      play: () => el.play(), pause: () => el.pause(), volume: (v) => { el.volume = v; },
      time: () => el.currentTime - from, destroy: () => { el.pause(); el.removeAttribute('src'); },
    };
  }
  let api = null;
  const youtubeApi = () => (api ??= new Promise((resolve, reject) => {
    if (window.YT?.Player) { resolve(window.YT); return; }
    window.onYouTubeIframeAPIReady = () => resolve(window.YT);
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => { api = null; reject(new Error('動画を読み込めませんでした。ネットの接続を確かめてください')); };
    document.head.append(s);
  }));
  async function youtubeSound(rec, mine) {
    const YT = await youtubeApi();
    if (mine !== run) throw STOP;
    const from = rec.from ?? 0;
    const holder = $('[data-screen]', view);
    holder.hidden = false;
    holder.innerHTML = '<div></div>';
    let started = () => {}; let failed = () => {};
    let byButton = false;
    const player = await new Promise((resolve, reject) => {
      const p = new YT.Player(holder.firstElementChild, {
        width: '100%', height: '100%', videoId: rec.youtube, host: 'https://www.youtube-nocookie.com',
        playerVars: { start: Math.floor(from), playsinline: 1, rel: 0, origin: location.origin },
        events: {
          onReady: () => resolve(p),
          onError: () => { const e = new Error('この動画は、ここでは再生できませんでした'); reject(e); failed(e); },
          onStateChange: ({ data }) => {
            // 動画の画面のボタンで止めた・再開したときも、レコードの動きを合わせる
            if (data === 1) { started(); if (paused) setPaused(false, true); }
            if (data === 2) { if (!byButton) setPaused(true, true); byButton = false; }
            if (data === 0) finish();
          },
        },
      });
      setTimeout(() => reject(new Error('動画の読み込みに時間がかかっています。もう一度選んでください')), 15000);
    });
    player.setVolume(0);
    return {
      get length() { return (rec.to ?? (player.getDuration() || from + 180)) - from; },
      play: () => new Promise((resolve, reject) => { started = resolve; failed = reject; player.playVideo(); }),
      pause() { byButton = true; player.pauseVideo(); },
      volume(v) { player.unMute(); player.setVolume(Math.round(v * 100)); },
      time: () => (player.getCurrentTime?.() ?? from) - from,
      destroy() { player.destroy(); holder.innerHTML = ''; holder.hidden = true; },
    };
  }
  const load = (rec, mine) => (rec.youtube ? youtubeSound(rec, mine) : rec.src ? fileSound(rec) : tuneSound(rec));

  // だんだん大きく（小さく）する。fade は 0–1 で、つまみの音量と掛け合わせる
  let fade = 0;
  let fading = 0;
  function fadeTo(goal, ms) {
    clearInterval(fading);
    const first = fade;
    const t0 = performance.now();
    return new Promise((resolve) => {
      fading = setInterval(() => {
        const k = Math.min(1, (performance.now() - t0) / ms);
        fade = first + (goal - first) * k;
        sound?.volume(level * fade * fade);
        if (k === 1) { clearInterval(fading); resolve(); }
      }, 60);
    });
  }

  /* ---------- 本体の動き ---------- */
  const arm = () => $('[data-arm]', view);
  const turnTo = (deg, ms) => { angle = deg; return move(arm(), { transform: `rotate(${deg}deg)` }, ms); };
  async function lift(up) { $('[data-armbox]', view).classList.toggle('is-up', up); await wait(up ? 420 : 650); }
  function spinning(on) {
    const el = $('[data-seat] .disc-turn', view);
    clearInterval(spinTimer);
    if (!el) return;
    if (spin?.effect?.target !== el) {
      spin = el.animate([{ transform: 'rotate(90deg)' }, { transform: 'rotate(450deg)' }], { duration: TURN, iterations: Infinity });
      spin.playbackRate = 0.001;
    }
    const mine = spin;
    const first = mine.playbackRate;
    const goal = calm.matches ? 0.15 : 1;
    const t0 = performance.now();
    if (on) mine.play();
    spinTimer = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / 1200);
      mine.playbackRate = Math.max(0.001, first + ((on ? goal : 0) - first) * (k * (2 - k)));
      if (k === 1) { clearInterval(spinTimer); if (!on) mine.pause(); }
    }, 40);
  }

  const say = (text) => { $('[data-say]', view).textContent = text; };
  function panel(rec) {
    $('[data-title]', view).textContent = rec?.title ?? 'レコードを選んでください';
    $('[data-artist]', view).textContent = rec?.artist ?? '下の棚から、好きなジャケットをどうぞ';
    const link = $('[data-link]', view);
    link.hidden = !rec?.youtube;
    if (rec?.youtube) link.href = `https://www.youtube.com/watch?v=${encodeURIComponent(rec.youtube)}`;
  }
  function lock(on) {
    busy = on;
    view.classList.toggle('is-busy', on);
    $('[data-pause]', view).disabled = on || now < 0;
    $('[data-back]', view).disabled = on || now < 0;
    $('[data-pause]', view).textContent = ended ? 'もう一度聴く' : paused ? '再生' : '一時停止';
  }

  const slot = (i) => $(`[data-rec="${i}"]`, view);
  const place = (el, r) => Object.assign(el.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  // from の位置に置いた箱を、to の位置と大きさに重ねるための変形
  const toRect = (from, to) => `translate(${to.left + to.width / 2 - from.left - from.width / 2}px, ${to.top + to.height / 2 - from.top - from.height / 2}px) scale(${to.width / from.width})`;
  const shrink = (r, k) => ({ left: r.left + r.width * (1 - k) / 2, top: r.top + r.height * (1 - k) / 2, width: r.width * k, height: r.height * k });

  // 棚の中のジャケットの、傾きを除いた位置
  function slotRect(i) {
    const b = slot(i).getBoundingClientRect();
    return { left: b.left, top: b.top, width: b.width, height: b.width };
  }
  function stageRect() {
    const size = Math.min(innerWidth * 0.62, innerHeight * 0.52, 480);
    return { left: (innerWidth - size) / 2 - Math.min(size * 0.36, innerWidth * 0.12), top: (innerHeight - size) / 2 - innerHeight * 0.06, width: size, height: size };
  }
  function flyers(rec, discAt, jacketAt) {
    const fly = $('[data-fly]', view);
    fly.innerHTML = `<div class="fly-disc">${discHtml(rec)}</div><div class="fly-jacket">${jacketHtml(rec)}</div>`;
    const [disc, jacket] = fly.children;
    place(disc, discAt); place(jacket, jacketAt);
    return { disc, jacket };
  }

  async function putOn(i) {
    const mine = run;
    const rec = list[i];
    lock(true);
    paused = false; ended = false;
    audio(); // クリックした瞬間に音を使えるようにする
    slot(i).scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const from = slotRect(i);
    view.scrollTop = 0;
    const mid = stageRect();
    const inside = shrink(mid, 0.96);
    panel(rec);
    say('ジャケットを取り出しています');

    // 1. 棚から抜いて、正面で全体を見せる
    const { disc, jacket } = flyers(rec, inside, mid);
    disc.style.visibility = 'hidden';
    slot(i).classList.add('is-out');
    view.classList.add('is-showing');
    await guard(move(jacket, { transform: 'none' }, 1250, 'linear', [
      { transform: `${toRect(mid, from)} perspective(900px) rotateY(-26deg)`, easing: OUT },
      { transform: `${toRect(mid, { ...from, top: from.top - from.height * 0.8 })} perspective(900px) rotateY(-14deg)`, offset: 0.36, easing: SOFT },
      { transform: 'translate(0px, 0px) scale(1) perspective(900px) rotateY(0deg)' },
    ]), mine);
    const sounding = load(rec, mine); // 見せている間に音の準備を始める
    sounding.catch(() => {});
    await guard(wait(700), mine);

    // 2. ジャケットの右側から、盤がすべり出る
    say('レコードを出しています');
    disc.style.visibility = '';
    const outX = Math.min(mid.width * 0.98, innerWidth - inside.left - inside.width * 0.62);
    await guard(Promise.all([
      move(disc, { transform: `translate(${outX}px, 0px) rotate(38deg)` }, 1300),
      move(jacket, { transform: `translate(${-mid.width * 0.06}px, 0px) rotate(-1.5deg)` }, 1300),
    ]), mine);
    await guard(wait(200), mine);

    // 3. 盤を持ち上げて、プレイヤーの軸に合わせてのせる
    say('プレイヤーにのせています');
    disc.style.zIndex = 3;
    const seat = $('[data-seat]', view);
    const goal = seat.getBoundingClientRect();
    const above = shrink({ ...goal.toJSON(), left: goal.left - goal.width * 0.02, top: goal.top - goal.height * 0.05 }, 1.12);
    disc.classList.add('is-high');
    view.classList.remove('is-showing');
    const cover = $('[data-cover]', view);
    const toCover = move(jacket, { transform: toRect(mid, cover.getBoundingClientRect()) }, 1100);
    await guard(move(disc, { transform: `${toRect(inside, above)} rotate(90deg)` }, 1100), mine);
    disc.classList.remove('is-high');
    await guard(Promise.all([toCover, move(disc, { transform: `${toRect(inside, goal)} rotate(90deg)` }, 560, 'cubic-bezier(.5,0,.4,1)')]), mine);
    seat.innerHTML = discHtml(rec);
    $('.disc-turn', seat).style.transform = 'rotate(90deg)';
    cover.innerHTML = jacketHtml(rec);
    $('[data-fly]', view).innerHTML = '';
    now = i;
    await needle(sounding, mine);
  }

  // 4. 回り始めて、アームが動き、針が落ちる → 5. 音がだんだん大きくなる
  async function needle(sounding, mine) {
    say('針を落としています');
    spinning(true);
    await guard(wait(700), mine);
    await guard(lift(true), mine);
    await guard(turnTo(ARM.start, 1500), mine);
    const slow = setTimeout(() => say('曲を読み込んでいます'), 1200);
    let s;
    try { s = await sounding; } finally { clearTimeout(slow); }
    if (mine !== run) { s.destroy(); throw STOP; }
    sound = s;
    fade = 0;
    sound.volume(0);
    await guard(lift(false), mine);
    const dust = crackle();
    sound.dust = dust;
    await guard(wait(900), mine);
    const hint = setTimeout(() => say('動画の ▶ を押すと、曲が始まります'), 4000);
    try { await guard(sound.play(), mine); } finally { clearTimeout(hint); }
    dust.quiet();
    say('再生中');
    lock(false);
    fadeTo(1, FADE_IN);
    clearInterval(tick);
    tick = setInterval(follow, 400);
  }

  // 曲の進みに合わせて、アームが内側へ寄っていく
  function follow() {
    if (!sound || paused || busy) return;
    const { length } = sound;
    const t = sound.time();
    angle = ARM.start + (ARM.end - ARM.start) * Math.min(1, Math.max(0, t / length));
    arm().style.transform = `rotate(${angle}deg)`;
    if (!ending && length - t < FADE_OUT / 1000) { ending = true; fadeTo(0, FADE_OUT - 300).then(finish); }
  }

  async function setPaused(on, fromScreen = false) {
    if (!sound || busy || ending || paused === on) return;
    const mine = run;
    paused = on;
    lock(true);
    try {
      if (on) {
        if (fromScreen) clearInterval(fading);
        else { await guard(fadeTo(0, 350), mine); sound.pause(); }
        fade = 0;
        sound.dust?.stop();
        await guard(lift(true), mine);
        spinning(false);
        say('一時停止中');
      } else {
        spinning(true);
        await guard(lift(false), mine);
        sound.dust = crackle(); sound.dust.quiet();
        if (!fromScreen) await guard(sound.play(), mine);
        fadeTo(1, 1500);
        say('再生中');
      }
      lock(false);
    } catch (e) { if (e !== STOP) trouble(e); }
  }

  function silence() {
    clearInterval(tick); clearInterval(fading);
    ending = false;
    const s = sound;
    sound = null;
    s?.dust?.stop();
    s?.destroy();
  }

  async function finish() {
    if (!sound || busy) return;
    const mine = run;
    lock(true);
    try {
      silence();
      await guard(lift(true), mine);
      await guard(turnTo(ARM.rest, 1300), mine);
      await guard(lift(false), mine);
      spinning(false);
      say('おしまい。もう一度聴くか、ほかのレコードをどうぞ');
      ended = true;
      lock(false);
    } catch (e) { if (e !== STOP) trouble(e); }
  }

  async function again() {
    const mine = run;
    ended = false; paused = false;
    lock(true);
    audio();
    const sounding = load(list[now], mine);
    sounding.catch(() => {});
    await needle(sounding, mine);
  }

  // のっている盤をジャケットに戻し、棚へ返す
  async function putBack() {
    const mine = run;
    const i = now;
    lock(true);
    say('レコードを戻しています');
    if (sound) await guard(fadeTo(0, 450), mine);
    silence();
    if (angle > ARM.rest + 1) { await guard(lift(true), mine); await guard(turnTo(ARM.rest, 850), mine); lift(false); }
    spinning(false);
    await guard(wait(700), mine);
    const seat = $('[data-seat]', view);
    const cover = $('[data-cover]', view);
    const a = seat.getBoundingClientRect(); const b = cover.getBoundingClientRect();
    const { disc, jacket } = flyers(list[i], a, b);
    seat.innerHTML = ''; cover.innerHTML = '';
    now = -1; paused = false; ended = false;
    disc.style.zIndex = 3;
    const inside = shrink(b, 0.94);
    await guard(move(disc, { transform: toRect(a, { ...inside, left: inside.left + b.width * 0.9 }) }, 800), mine);
    disc.style.zIndex = 0;
    await guard(move(disc, { transform: toRect(a, inside) }, 480), mine);
    disc.remove();
    slot(i).scrollIntoView({ block: 'nearest', inline: 'nearest' });
    await guard(move(jacket, { transform: `${toRect(b, slotRect(i))} perspective(900px) rotateY(-26deg)` }, 650, SOFT, [{ transform: 'translate(0px, 0px) scale(1) perspective(900px) rotateY(0deg)' }, { transform: `${toRect(b, slotRect(i))} perspective(900px) rotateY(-26deg)` }]), mine);
    slot(i).classList.remove('is-out');
    $('[data-fly]', view).innerHTML = '';
    panel(null);
    say('');
    lock(false);
  }

  // うまくいかなかったとき：盤はのせたまま、アームだけ戻す
  function trouble(error) {
    silence();
    $('[data-screen]', view).innerHTML = '';
    $('[data-screen]', view).hidden = true;
    $('[data-fly]', view).innerHTML = '';
    view.classList.remove('is-showing');
    spinning(false);
    lift(false);
    turnTo(ARM.rest, 700);
    ended = now >= 0; paused = false;
    if (now < 0) view.querySelectorAll('.is-out').forEach((el) => el.classList.remove('is-out'));
    lock(false);
    say(error?.message || '再生できませんでした');
  }

  async function attempt(work) {
    if (busy) return;
    try { await work(); } catch (e) { if (e !== STOP) trouble(e); }
  }

  function reset() {
    run += 1;
    silence();
    clearInterval(spinTimer);
    spin?.cancel(); spin = null;
    now = -1; paused = false; ended = false; angle = ARM.rest; busy = false;
  }

  function build() {
    view = document.createElement('dialog');
    view.className = 'deck-view';
    view.setAttribute('aria-label', 'レコードプレイヤー');
    document.body.append(view);
    view.addEventListener('close', () => { reset(); view.innerHTML = ''; });
    view.addEventListener('click', (e) => {
      const d = e.target.closest('button')?.dataset;
      if (!d) return;
      if (d.rec !== undefined) attempt(async () => { if (now >= 0) await putBack(); await putOn(Number(d.rec)); });
      else if (d.pause !== undefined) { if (ended) attempt(again); else setPaused(!paused); }
      else if (d.back !== undefined) attempt(putBack);
      else if (d.exit !== undefined) view.close();
    });
    view.addEventListener('input', (e) => {
      if (e.target.dataset.volume === undefined) return;
      level = Number(e.target.value) / 100;
      sound?.volume(level * fade * fade);
    });
    addEventListener('hashchange', () => { if (view.open) view.close(); });
  }

  function open(item) {
    if (!view) build();
    reset();
    list = item.records;
    view.innerHTML = `
      <header class="deck-top"><h2>${esc(item.title)}</h2><button type="button" class="deck-exit" data-exit aria-label="閉じる">✕</button></header>
      <div class="deck-main">
        <div class="deck"><img class="deck-body" src="assets/record/deck.webp" alt="" width="1440" height="1140">
          <div class="deck-disc" data-seat></div>
          <div class="deck-arm" data-armbox><img data-arm src="assets/record/arm.webp" alt="" width="1440" height="1140" style="transform:rotate(${ARM.rest}deg)"></div>
        </div>
        <section class="deck-now" aria-label="再生中の曲">
          <div class="deck-song"><div class="deck-cover" data-cover></div><div><h3 data-title></h3><p data-artist></p><a data-link target="_blank" rel="noopener" hidden>YouTube で開く</a></div></div>
          <div class="deck-screen" data-screen hidden></div>
          <p class="deck-say" data-say role="status"></p>
          <div class="deck-keys"><button type="button" data-pause disabled>一時停止</button><button type="button" data-back disabled>棚に戻す</button><label>音量<input type="range" min="0" max="100" value="${Math.round(level * 100)}" data-volume></label></div>
        </section>
      </div>
      <div class="shelf"><div class="shelf-row">${list.map((rec, i) => `<button type="button" class="lp" data-rec="${i}" aria-label="${esc(rec.title)}（${esc(rec.artist)}）を聴く">${jacketHtml(rec)}<span class="lp-name"><b>${esc(rec.title)}</b>${esc(rec.artist)}</span></button>`).join('')}</div></div>
      <div class="deck-fly" data-fly aria-hidden="true"></div>`;
    panel(null);
    view.showModal();
    vinyl();
  }

  return { open };
})();
