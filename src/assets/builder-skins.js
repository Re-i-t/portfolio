// サイト制作の「パーツごとのデザイン」と「動き」。builder-ui.js の次に読み込む
// デザインを増やすときは skin()、動きを増やすときは MOTIONS / HOVERS / PHOTOS / FX / LOOPS に1行足すだけでよい
// 色は --ac（主役の色）--oac（その上の文字）--tx（文字）--sf（下地）だけで書く。背景の色が変わっても読める
(() => {
  const B = window.__BUILDER__;
  const t = (n) => `color-mix(in srgb,var(--tx) ${n}%,transparent)`;
  const a = (n) => `color-mix(in srgb,var(--ac) ${n}%,transparent)`;

  // デザインを効かせる相手
  const BOX = ':is(.u-box,.s-features>div,.s-voices figure,.s-price>div,.s-check,.s-cards>div,.s-icons>div,.s-posts>a,.s-staff>div,.rail>div,.qa,.s-rows,.s-table,.s-form,.s-count>div,.s-stats>div,.s-steps li>div,.s-timeline li>div,.s-media .copy,.s-quote,.s-cta,.s-text)';
  const ITEM = ':is(.u,[role=tab],.s-sns a,.moves button)';
  const ON = ':is(.u.is-on,[role=tab][aria-selected=true],.s-steps li>i,.s-icons .ico)';
  const IN = ':is(.u-in,.s-form :is(input,textarea))';
  const BTN = ':is(.btn,.u-b)';
  const KNOB = ':is(.ui-sw .u-k)';
  const RESET = 'border:0!important;outline:0;box-shadow:none;clip-path:none;filter:none;-webkit-backdrop-filter:none;backdrop-filter:none;';

  const SKINS = [];
  // 選択中の色。デザインの決まりより先に置き、必要なデザインだけが上書きできるようにする
  let css = `.site .ui-sw.is-on.is-on.is-on.is-on,.site .ui-check.ui-check.ui-check.ui-check>:checked+i{background:var(--ac)}
.site .sec.pt.pt{background:var(--bg);color:var(--fg)}
`;
  // sec＝欄の下地（背景を選んでいないとき） / top＝ヘッダー / box＝板 / u＝ボタンや札 / on＝選択中 / in＝くぼみ / b＝主なボタン / k＝つまみ / x＝そのほか
  function skin(id, name, d) {
    const base = d.sec?.match(/--bg:(#\w+);--fg:(#\w+)/);
    SKINS.push({ id, name, base: base ? { bg: base[1], fg: base[2] } : null });
    const s = `.site.site .sk-${id}.sk-${id}`;
    const rule = (sel, body, reset = '') => { if (body !== undefined) css += `${s}${sel}{${reset}${body}}\n`; };
    rule(':is(.tone-plain,.tone-soft)', d.sec && `${d.sec};--sf:var(--bg)`);
    // サイト全体で使うときは、欄ごとに塗らず、ページ全体を1枚の背景にする
    if (d.sec) css += `.site.rk-${id}{background:${d.sec.split('background:')[1]}}\n${s}.inh{background:none}\n`;
    rule('.site-top', d.top);
    rule(` ${BOX}`, d.box, `${RESET}transform:none;border-radius:min(var(--r),36px);`);
    rule(` ${ITEM}`, d.u, `${RESET}border-radius:var(--ur);background:none;`);
    rule(` ${ON}`, d.on, `${RESET}border-radius:var(--ur);`);
    rule(` ${IN}`, d.in, `${RESET}border-radius:var(--ur);`);
    rule(` ${BTN}`, d.b, `${RESET}border-radius:var(--ur);`);
    rule(` ${KNOB}`, d.k);
    if (d.x) css += d.x.replace(/&/g, s);
  }
  const blobs = (o) => `radial-gradient(circle at 12% 8%,color-mix(in srgb,var(--accent) ${o}%,transparent),transparent 42%),radial-gradient(circle at 88% 22%,color-mix(in srgb,var(--sub) ${o}%,transparent),transparent 40%),radial-gradient(circle at 60% 105%,color-mix(in srgb,#5cc8ff ${o}%,transparent),transparent 46%),var(--bg)`;
  const blur = (n) => `-webkit-backdrop-filter:blur(${n}px) saturate(1.600);backdrop-filter:blur(${n}px) saturate(1.600)`;
  const ACT = 'background:var(--ac);color:var(--oac)';

  skin('flat', 'フラット', { box: `background:color-mix(in srgb,var(--tx) 6%,var(--sf));color:var(--tx)`, u: `background:${t(9)}`, on: ACT, in: `background:${t(8)}`, b: ACT });
  skin('line', 'ほそい線', { box: `background:none;color:var(--tx);border:1px solid ${t(26)}!important`, u: `border:1px solid ${t(26)}!important`, on: `background:${a(8)};color:var(--tx);border:1px solid var(--ac)!important;box-shadow:inset 0 0 0 1px var(--ac)`, in: `background:none;border:1px solid ${t(36)}!important`, b: 'background:none;color:var(--tx);border:1px solid var(--tx)!important', k: 'background:var(--ac)!important;box-shadow:none' });
  skin('soft', 'やわらかい色', { box: `background:${a(11)};color:var(--tx)`, u: `background:${a(13)}`, on: ACT, in: `background:${a(9)}`, b: `background:${a(22)};color:var(--tx)` });
  skin('under', '下線だけ', { box: `background:none;color:var(--tx);border-bottom:1px solid ${t(30)}!important;border-radius:0`, u: 'border-radius:0', on: 'background:none;color:var(--tx);border-bottom:2px solid var(--ac)!important;border-radius:0', in: `background:none;border-bottom:1px solid ${t(45)}!important;border-radius:0`, b: 'background:none;color:var(--tx);border-bottom:2px solid var(--ac)!important;border-radius:0;padding-inline:.4em', x: `& .ui-sw{border:1px solid ${t(45)}!important;border-radius:99px}& .ui-sw.is-on{background:var(--ac)}& .ui-check>i{border:1px solid ${t(45)}!important}` });
  skin('float', '浮かぶカード', { box: 'background:var(--sf);color:var(--tx);box-shadow:0 1px 2px rgb(0 0 0/.08),0 18px 44px rgb(0 0 0/.13)', u: 'background:var(--sf);box-shadow:0 1px 2px rgb(0 0 0/.12),0 6px 16px rgb(0 0 0/.1)', on: `${ACT};box-shadow:0 8px 20px ${a(42)}`, in: 'background:var(--sf);box-shadow:0 1px 2px rgb(0 0 0/.12),0 8px 24px rgb(0 0 0/.1)', b: `${ACT};box-shadow:0 10px 24px ${a(42)}` });

  const GLASS = 'background:linear-gradient(135deg,color-mix(in srgb,var(--sf) 62%,transparent),color-mix(in srgb,var(--sf) 26%,transparent));color:var(--tx);border:1px solid rgb(255 255 255/.65)!important';
  skin('glass', 'ガラス', { sec: `background:${blobs(48)}`, top: `background:color-mix(in srgb,var(--sf) 62%,transparent);${blur(18)}`, box: `${GLASS};${blur(18)};box-shadow:0 12px 36px rgb(30 40 90/.16),inset 0 1px 0 rgb(255 255 255/.8)`, u: `${GLASS};${blur(10)}`, on: `background:color-mix(in srgb,var(--ac) 82%,transparent);color:var(--oac);border:1px solid rgb(255 255 255/.5)!important;box-shadow:0 6px 18px ${a(35)}`, in: `background:color-mix(in srgb,var(--sf) 42%,transparent);border:1px solid rgb(255 255 255/.65)!important;${blur(12)};box-shadow:inset 0 1px 4px rgb(30 40 90/.12)`, b: `background:linear-gradient(rgb(255 255 255/.28),transparent),color-mix(in srgb,var(--ac) 86%,transparent);color:var(--oac);border:1px solid rgb(255 255 255/.5)!important;box-shadow:0 8px 22px ${a(35)}` });
  skin('smoke', '黒いガラス', { sec: `--bg:#0d0f16;--fg:#f1f3f9;--card:#181b25;color:var(--fg);background:${blobs(34)}`, top: `--bg:#0d0f16;--fg:#f1f3f9;color:var(--fg);background:rgb(13 15 22/.72);${blur(18)}`, box: `background:linear-gradient(140deg,rgb(255 255 255/.14),rgb(255 255 255/.04));color:var(--tx);border:1px solid rgb(255 255 255/.18)!important;${blur(20)};box-shadow:0 20px 50px rgb(0 0 0/.45),inset 0 1px 0 rgb(255 255 255/.22)`, u: 'background:rgb(255 255 255/.08);border:1px solid rgb(255 255 255/.16)!important', on: 'background:#fff;color:#10131b;box-shadow:0 0 24px rgb(255 255 255/.25)', in: 'background:rgb(0 0 0/.35);border:1px solid rgb(255 255 255/.16)!important', b: 'background:linear-gradient(#fff,#d5d9e4);color:#10131b;box-shadow:0 8px 26px rgb(0 0 0/.4)' });
  const LIQ = 'box-shadow:0 10px 30px rgb(20 30 80/.2),inset 2px 2px 3px rgb(255 255 255/.9),inset -2px -2px 4px rgb(255 255 255/.45),inset 0 -10px 22px rgb(255 255 255/.18)';
  skin('liquid', 'リキッドガラス', { sec: `background:linear-gradient(120deg,color-mix(in srgb,var(--accent) 42%,var(--bg)),color-mix(in srgb,#54d6ff 40%,var(--bg)) 40%,color-mix(in srgb,var(--sub) 46%,var(--bg)))`, top: `background:rgb(255 255 255/.28);${blur(10)}`, box: `background:color-mix(in srgb,var(--sf) 34%,transparent);color:var(--tx);border-radius:max(min(var(--r),40px),26px);${blur(7)};${LIQ}`, u: `background:color-mix(in srgb,var(--sf) 30%,transparent);border-radius:99px;${blur(5)};${LIQ}`, on: `background:color-mix(in srgb,var(--sf) 88%,transparent);color:var(--tx);border-radius:99px;${LIQ}`, in: `background:color-mix(in srgb,var(--sf) 24%,transparent);border-radius:99px;${blur(5)};${LIQ}`, b: `background:color-mix(in srgb,var(--ac) 74%,transparent);color:var(--oac);border-radius:99px;${LIQ}`, x: '& textarea{border-radius:26px!important}& .ui-check>i:not([type=radio]+i){border-radius:.5em}& .ui-sw.is-on{background:color-mix(in srgb,var(--ac) 70%,transparent)}' });

  // 凹凸：下地と同じ色のまま、光と影だけで形を見せる
  const up = (d) => `background:var(--sf);box-shadow:${d}px ${d}px ${d * 2.4}px var(--lo),-${d}px -${d}px ${d * 2.4}px var(--hi)`;
  const down = (d) => `background:var(--sf);box-shadow:inset ${d}px ${d}px ${d * 2}px var(--lo),inset -${d}px -${d}px ${d * 2}px var(--hi)`;
  const LIGHT = '--hi:color-mix(in srgb,var(--sf) 25%,#fff);--lo:color-mix(in srgb,var(--sf) 80%,#1c2a44)';
  const DARK = '--hi:color-mix(in srgb,var(--sf) 88%,#fff);--lo:color-mix(in srgb,var(--sf) 38%,#000)';
  const neu = (box) => ({ box: `${box};color:var(--tx)`, u: `${up(4)};color:${`color-mix(in srgb,var(--tx) 78%,var(--sf))`}`, on: `${down(4)};color:var(--tx)`, in: down(4), b: `${up(6)};color:var(--tx)`, k: `background:var(--sf)!important;box-shadow:2px 2px 5px var(--lo),-1px -1px 3px var(--hi)`, x: '& .u:active,& .u-b:active,& .btn:active{box-shadow:inset 4px 4px 8px var(--lo),inset -4px -4px 8px var(--hi)}& .ui-sw.is-on{background:color-mix(in srgb,var(--tx) 72%,var(--sf))}& .ui-check>:checked+i{background:var(--sf)}& .ui-check>:checked+i::after{border-color:var(--tx)}& .ui-check>[type=radio]:checked+i::after{background:var(--tx)}& .ui-progress .u-k{background:color-mix(in srgb,var(--tx) 60%,var(--sf));box-shadow:none}& .ui-chat .is-right .u-box{color:var(--tx)}& .u.is-dot.is-on{background:color-mix(in srgb,var(--tx) 60%,var(--sf))}& .u.is-dot{box-shadow:inset 2px 2px 4px var(--lo),inset -2px -2px 4px var(--hi)}' });
  const withBase = (d, base, shade) => ({ ...d, sec: `${base};color:var(--fg);background:var(--bg)`, top: `${base};${shade};color:var(--fg);background:var(--bg);border:0;box-shadow:0 6px 18px var(--lo)`, x: `&{${shade}}${d.x}` });
  skin('neu', '凹凸（白）', withBase(neu(up(9)), '--bg:#e8ebf0;--fg:#3a4250', LIGHT));
  skin('neub', '凹凸（黒）', withBase(neu(up(9)), '--bg:#24272c;--fg:#e4e7ec', DARK));
  skin('press', 'へこみ（白）', withBase({ ...neu(down(7)), u: `${down(3)};color:var(--tx)`, on: `${up(4)};color:var(--tx)` }, '--bg:#eceef1;--fg:#3a4250', LIGHT));
  skin('pressb', 'へこみ（黒）', withBase({ ...neu(down(7)), u: `${down(3)};color:var(--tx)`, on: `${up(4)};color:var(--tx)` }, '--bg:#1d1f23;--fg:#e4e7ec', DARK));
  const fine = '1px 1px 1px var(--hi),-1px -1px 1px var(--lo),inset 1px 1px 1px var(--lo),inset -1px -1px 1px var(--hi)';
  skin('emboss', '紙のエンボス', withBase({ ...neu(`background:var(--sf);box-shadow:${fine}`), u: `background:var(--sf);box-shadow:${fine}`, on: `${up(3)};color:var(--tx)`, in: `background:var(--sf);box-shadow:${fine}`, b: `background:var(--sf);color:var(--tx);box-shadow:${fine},3px 4px 9px var(--lo)` }, '--bg:#f6f5f2;--fg:#45433e', LIGHT));

  const GRAD = 'linear-gradient(120deg,var(--ac),color-mix(in srgb,var(--ac) 55%,#a23cff))';
  skin('grad', 'グラデーション', { box: `background:linear-gradient(135deg,${a(20)},color-mix(in srgb,var(--sub) 20%,transparent));color:var(--tx)`, u: `background:${a(12)}`, on: `background:${GRAD};color:var(--oac)`, in: `background:linear-gradient(120deg,${a(10)},color-mix(in srgb,var(--sub) 12%,transparent))`, b: `background:${GRAD};color:var(--oac);box-shadow:0 8px 22px ${a(35)}`, x: '& .ui-sw.is-on,& .ui-progress .u-k{background:linear-gradient(120deg,var(--ac),color-mix(in srgb,var(--ac) 55%,#a23cff))}' });
  const RIM = 'background:linear-gradient(var(--sf),var(--sf)) padding-box,linear-gradient(120deg,var(--accent),var(--sub),#5cc8ff,var(--accent)) border-box;border:2px solid transparent!important;color:var(--tx)';
  skin('rim', 'ふちグラデーション', { box: RIM, u: `border:1px solid ${t(22)}!important`, on: RIM, in: RIM, b: RIM, k: 'background:var(--ac)!important' });
  skin('mono', '白黒はっきり', { box: 'background:var(--sf);color:var(--tx);border:1.500px solid var(--tx)!important', u: 'border:1.500px solid var(--tx)!important', on: 'background:var(--tx);color:var(--sf)', in: 'background:var(--sf);border:1.500px solid var(--tx)!important', b: 'background:var(--tx);color:var(--sf)', k: 'background:var(--tx)!important;box-shadow:none', x: '& .ui-sw.is-on{background:var(--tx)}& .ui-sw.is-on .u-k{background:var(--sf)!important}& .ui-check>:checked+i{background:var(--tx)}& .ui-check>:checked+i::after{border-color:var(--sf)}& .ui-progress .u-k{background:var(--tx)}' });
  skin('hard', '太い線と影', { box: 'background:var(--sf);color:var(--tx);border:2.500px solid var(--tx)!important;box-shadow:6px 6px 0 var(--tx)', u: 'background:var(--sf);border:2.500px solid var(--tx)!important;box-shadow:3px 3px 0 var(--tx)', on: `${ACT};border:2.500px solid var(--tx)!important;box-shadow:3px 3px 0 var(--tx)`, in: 'background:var(--sf);border:2.500px solid var(--tx)!important;box-shadow:4px 4px 0 var(--tx)', b: `${ACT};border:2.500px solid var(--tx)!important;box-shadow:4px 4px 0 var(--tx)`, x: '& .u:active,& .u-b:active{translate:3px 3px;box-shadow:none}' });
  skin('glow', '光るふち', { sec: '--bg:#0a0c16;--fg:#eef2ff;--card:#121627;color:var(--fg);background:var(--bg)', top: '--bg:#0a0c16;--fg:#eef2ff;color:var(--fg);background:var(--bg)', box: `background:${a(6)};color:var(--tx);border:1px solid var(--ac)!important;box-shadow:0 0 22px ${a(45)},inset 0 0 18px ${a(18)}`, u: `border:1px solid ${a(45)}!important`, on: `background:${a(22)};color:var(--tx);border:1px solid var(--ac)!important;box-shadow:0 0 16px ${a(70)}`, in: `background:rgb(0 0 0/.35);border:1px solid ${a(60)}!important;box-shadow:inset 0 0 12px ${a(25)}`, b: `${ACT};box-shadow:0 0 26px ${a(75)}` });
  const STEEL = 'background:linear-gradient(#fefefe,#c9ced6 47%,#a9b0bc 52%,#eceff3);color:#1c212b';
  skin('metal', 'メタル', { box: 'background:linear-gradient(160deg,#f7f8fa,#cfd4dc 55%,#eef0f3);color:#1c212b;--tx:#1c212b;border:1px solid #fff!important;box-shadow:0 1px 0 #8e96a3,0 12px 28px rgb(0 0 0/.2)', u: `${STEEL};border:1px solid #8e96a3!important`, on: 'background:linear-gradient(#4a5160,#1b1f28 50%,#0c0e13 52%,#343a46);color:#fff;border:1px solid #0c0e13!important', in: 'background:linear-gradient(#b9bfc9,#e6e9ee);color:#1c212b;border:1px solid #8e96a3!important;box-shadow:inset 0 2px 5px rgb(0 0 0/.3)', b: `${STEEL};border:1px solid #7c8492!important;box-shadow:0 5px 14px rgb(0 0 0/.25)` });
  const PUFF = 'inset 0 .35em .4em rgb(255 255 255/.55),inset 0 -.35em .5em rgb(0 0 0/.2)';
  skin('puff', 'ぷっくり', { box: 'background:var(--sf);color:var(--tx);box-shadow:inset 0 8px 14px rgb(255 255 255/.7),inset 0 -8px 16px rgb(0 0 0/.08),0 12px 28px rgb(0 0 0/.15);border-radius:max(min(var(--r),36px),24px)', u: `background:color-mix(in srgb,var(--ac) 16%,var(--sf));border-radius:99px;box-shadow:${PUFF}`, on: `${ACT};border-radius:99px;box-shadow:${PUFF},0 6px 14px ${a(40)}`, in: 'background:color-mix(in srgb,var(--tx) 6%,var(--sf));border-radius:99px;box-shadow:inset 0 4px 8px rgb(0 0 0/.16),0 1px 0 rgb(255 255 255/.7)', b: `${ACT};border-radius:99px;box-shadow:${PUFF},0 8px 18px ${a(45)}`, x: '& textarea{border-radius:24px!important}' });
  skin('dash', '点線', { box: `background:none;color:var(--tx);border:2px dashed ${t(45)}!important`, u: `border:2px dashed ${t(38)}!important`, on: `${ACT};border:2px dashed var(--oac)!important;box-shadow:0 0 0 3px var(--ac)`, in: `background:none;border:2px dashed ${t(45)}!important`, b: `${ACT};border:2px dashed var(--oac)!important;box-shadow:0 0 0 3px var(--ac)` });
  const bar = 'linear-gradient(var(--tx) 0 0)';
  const corners = (n) => `background:${[['0 0', `${n}px 1.500px`], ['0 0', `1.500px ${n}px`], ['100% 0', `${n}px 1.500px`], ['100% 0', `1.500px ${n}px`], ['0 100%', `${n}px 1.500px`], ['0 100%', `1.500px ${n}px`], ['100% 100%', `${n}px 1.500px`], ['100% 100%', `1.500px ${n}px`]].map(([at, size]) => `${bar} ${at}/${size} no-repeat`).join(',')};color:var(--tx);border-radius:0`;
  skin('corner', 'かどの線', { box: corners(18), u: 'border-radius:0', on: corners(8), in: `background:${t(5)};border-radius:0`, b: `${corners(10)};padding-inline:2em` });
  const chip = (n) => `clip-path:polygon(${n}px 0,100% 0,100% calc(100% - ${n}px),calc(100% - ${n}px) 100%,0 100%,0 ${n}px);border-radius:0`;
  skin('cut', '角をカット', { box: `background:color-mix(in srgb,var(--tx) 8%,var(--sf));color:var(--tx);${chip(20)}`, u: `background:${t(11)};${chip(8)}`, on: `${ACT};${chip(8)}`, in: `background:${t(10)};${chip(8)}`, b: `${ACT};${chip(12)}` });

  /* ---------- 動き：現れるとき ---------- */
  // [id, 名前, 現れる前のようす, 見本での現れる前のようす, 動き方]
  const SOFT = 'cubic-bezier(.2,.7,.2,1)';
  const MOTIONS = [
    ['none', 'なし'],
    ['fade', 'ふわっと現れる', 'opacity:0'],
    ['up', '下から浮かぶ', 'opacity:0;transform:translateY(48px)', 'opacity:0;transform:translateY(24px)'],
    ['down', '上から降りる', 'opacity:0;transform:translateY(-48px)', 'opacity:0;transform:translateY(-24px)'],
    ['left', '左から入る', 'opacity:0;transform:translateX(-60px)', 'opacity:0;transform:translateX(-34px)'],
    ['right', '右から入る', 'opacity:0;transform:translateX(60px)', 'opacity:0;transform:translateX(34px)'],
    ['zoom', '大きくなって現れる', 'opacity:0;transform:scale(.86)', 'opacity:0;transform:scale(.6)'],
    ['big', '縮みながら現れる', 'opacity:0;transform:scale(1.160)', 'opacity:0;transform:scale(1.500)'],
    ['blur', 'ぼやけてくっきり', 'opacity:0;filter:blur(14px)', 'opacity:0;filter:blur(7px)'],
    ['bounce', 'はずんで現れる', 'opacity:0;transform:translateY(60px) scale(.94)', 'opacity:0;transform:translateY(30px) scale(.8)', 'cubic-bezier(.3,2,.5,1)'],
    ['flip', '起き上がる', 'opacity:0;transform:perspective(1200px) rotateX(-50deg);transform-origin:50% 100%', 'opacity:0;transform:perspective(200px) rotateX(-75deg)'],
    ['turn', '扉のように回る', 'opacity:0;transform:perspective(1400px) rotateY(48deg);transform-origin:0 50%', 'opacity:0;transform:perspective(200px) rotateY(75deg)'],
    ['tilt', '傾きながら起きる', 'opacity:0;transform:translateY(60px) rotate(5deg)', 'opacity:0;transform:translateY(24px) rotate(14deg)'],
    ['mask', '下からめくれる', 'clip-path:inset(100% -40px -40px)', 'clip-path:inset(100% 0 0)'],
    ['wipe', '左からぬぐう', 'clip-path:inset(-40px 100% -40px -40px)', 'clip-path:inset(0 100% 0 0)'],
    ['open', '中央から開く', 'clip-path:inset(-40px 50%)', 'clip-path:inset(0 50%)'],
    ['stagger', '順番に現れる'],
  ];
  const ROW = ':is(.grid,.s-stats,.s-check,.s-steps,.s-timeline,.s-faq,.s-logos,.rail,.ui,.ui-w)>*';
  const made = MOTIONS.filter((m) => m[2]);
  css += `.site .sec{--t:.8s}.site .sec.sp-s{--t:.45s}.site .sec.sp-l{--t:1.400s}
.site .anim>.in{transition:opacity var(--t) ease-out,transform var(--t) ${SOFT},filter var(--t) ease-out,clip-path var(--t) ${SOFT}}
.site .anim[data-anim=stagger] ${ROW}{transition:opacity var(--t) ease-out,transform var(--t) ${SOFT}}
${made.map(([id, , from]) => `.site .anim[data-anim=${id}]:not(.is-in)>.in{opacity:1;${from}}`).join('\n')}
.site .anim:is([data-anim=mask],[data-anim=wipe],[data-anim=open]).is-in>.in{clip-path:inset(-40px)}
.site .anim[data-anim=bounce]>.in{transition-timing-function:ease-out,cubic-bezier(.3,1.900,.5,1),ease-out,ease-out}
`;

  /* ---------- 動き：触れたとき・ずっと動く・背景 ---------- */
  const HB = ':is(.btn,.u-b)';
  const HOVERS = [['none', '色だけ変わる'], ['lift', '浮き上がる'], ['grow', '大きくなる'], ['press', '押し込まれる'], ['shine', '光が走る'], ['glow', 'ふちが光る'], ['fill', '色が満ちる'], ['arrow', '矢印が出る'], ['jelly', 'ぷるんとゆれる']];
  const PHOTOS = [['none', '何もしない'], ['zoom', 'ゆっくり拡大'], ['slide', '横へ流れる'], ['tilt', '傾いて拡大'], ['bright', '明るくなる'], ['color', '白黒から色づく'], ['frame', '内側にふち']];
  const LOOPS = [['', 'なし'], ['float', 'ふわふわ浮く'], ['pulse', '鼓動のように'], ['sway', '左右にゆれる'], ['shake', 'ときどきふるえる'], ['blink', 'ゆっくり明滅']];
  const FX = [['', 'なし'], ['flow', '色が流れる'], ['aurora', 'オーロラ'], ['orbs', '丸がただよう'], ['bubbles', '粒がのぼる'], ['wave', '波がゆれる'], ['rings', '波紋が広がる'], ['beam', '光の筋が横切る'], ['stripe', '斜め線が流れる'], ['grid', '方眼が流れる'], ['dots', '水玉模様'], ['lines', '方眼模様'], ['grain', 'ざらざら']];
  const wave = (o) => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='80'%3E%3Cpath d='M0 40q75-50 150 0t150 0 150 0 150 0v40H0z' fill='%23000' opacity='${o}'/%3E%3C/svg%3E")`;
  css += `.site.hv-lift .u-b:hover{opacity:1;transform:translateY(-3px);box-shadow:0 10px 22px rgb(0 0 0/.2)}.site.hv-grow .u-b:hover{opacity:1;transform:scale(1.050)}
.site.hv-press ${HB}:hover{opacity:1;transform:translateY(3px) scale(.98);filter:brightness(.93)}
.site.hv-glow ${HB}:hover{opacity:1;box-shadow:0 0 0 4px color-mix(in srgb,var(--ac) 28%,transparent),0 0 30px color-mix(in srgb,var(--ac) 70%,transparent)}
.site.hv-fill ${HB},.site.hv-shine .u-b{position:relative;overflow:hidden}
.site.hv-fill ${HB}::before{content:"";position:absolute;inset:0;background:currentColor;opacity:.22;transform:scaleX(0);transform-origin:0 50%;transition:transform .4s ${SOFT}}.site.hv-fill ${HB}:hover{opacity:1}.site.hv-fill ${HB}:hover::before{transform:none}
.site.hv-shine .u-b::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 35%,rgb(255 255 255/.5) 50%,transparent 65%);transform:translateX(-110%)}.site.hv-shine .u-b:hover::after{transform:translateX(110%);transition:transform .7s}
.site.hv-arrow ${HB}::after{content:"→";display:inline-block;width:0;opacity:0;overflow:hidden;vertical-align:bottom;transition:width .3s,opacity .3s,margin .3s}.site.hv-arrow ${HB}:hover{opacity:1}.site.hv-arrow ${HB}:hover::after{width:1.100em;margin-left:.5em;opacity:1}
.site.hv-jelly ${HB}:hover{opacity:1;animation:site-jelly .6s}
@keyframes site-jelly{25%{scale:1.100 .9}50%{scale:.95 1.070}75%{scale:1.030 .98}}
.site:is(.ph-slide,.ph-tilt,.ph-bright,.ph-color) .ph>img{transition:transform .8s ${SOFT},filter .6s}
.site.ph-slide .ph>img{transform:scale(1.120) translateX(-4%)}.site.ph-slide .ph:hover>img{transform:scale(1.120) translateX(4%)}
.site.ph-tilt .ph:hover>img{transform:scale(1.120) rotate(2.500deg)}
.site.ph-bright .ph:hover>img{filter:brightness(1.160) saturate(1.100)}
.site.ph-color .ph>img{filter:grayscale(1)!important}.site.ph-color .ph:hover>img{filter:none!important}
.site.ph-frame .ph::before{content:"";position:absolute;inset:0;z-index:1;border:0 solid rgb(255 255 255/.9);transition:border-width .35s,inset .35s;pointer-events:none}.site.ph-frame .ph:hover::before{inset:14px;border-width:2px}
.site .lp-float>.in{animation:lp-float 4s ease-in-out infinite}.site .lp-pulse>.in{animation:lp-pulse 2.400s ease-in-out infinite}.site .lp-sway>.in{animation:lp-sway 4s ease-in-out infinite}.site .lp-shake>.in{animation:lp-shake 4s infinite}.site .lp-blink>.in{animation:lp-blink 3s ease-in-out infinite}
@keyframes lp-float{50%{translate:0 -12px}}@keyframes lp-pulse{50%{scale:1.030}}@keyframes lp-sway{25%{rotate:-1.200deg}75%{rotate:1.200deg}}@keyframes lp-shake{0%,88%,100%{translate:0}90%,94%{translate:-5px}92%,96%{translate:5px}}@keyframes lp-blink{50%{opacity:.55}}
.site .fx i{display:none}.site :is(.fx-orbs,.fx-bubbles,.fx-rings,.fx-aurora) i{display:block}
.site .fx-aurora i{position:absolute;width:70%;height:120%;border-radius:50%;filter:blur(50px);background:var(--f1);animation:fx-drift 13s ease-in-out infinite alternate;top:-50%;left:-10%}.site .fx-aurora i:nth-child(2){background:var(--f2);left:40%;top:10%;animation-duration:17s;animation-direction:alternate-reverse}.site .fx-aurora i:nth-child(3){background:color-mix(in srgb,#5cc8ff 34%,var(--f0));left:20%;top:-20%;width:45%;animation-duration:21s}
@keyframes fx-drift{to{transform:translate(30%,18%) scale(1.200)}}
.site .fx-bubbles i{position:absolute;left:0;right:0;top:0;height:200%;background:radial-gradient(circle at 12% 20%,var(--f1) 6px,transparent 7px),radial-gradient(circle at 34% 70%,var(--f2) 9px,transparent 10px),radial-gradient(circle at 61% 38%,var(--f1) 5px,transparent 6px),radial-gradient(circle at 84% 82%,var(--f2) 7px,transparent 8px);background-size:100% 50%;animation:fx-rise 16s linear infinite}.site .fx-bubbles i:nth-child(2){animation-duration:25s;transform:scaleX(-1);opacity:.7}.site .fx-bubbles i:nth-child(3){display:none}
@keyframes fx-rise{to{translate:0 -50%}}
.site .fx-wave::before,.site .fx-wave::after{content:"";position:absolute;left:0;right:-600px;bottom:-1px;height:80px;background:var(--f1);-webkit-mask:${wave(1)} 0 0/600px 80px repeat-x;mask:${wave(1)} 0 0/600px 80px repeat-x;animation:fx-tide 9s linear infinite}.site .fx-wave::after{background:var(--f2);height:80px;bottom:-24px;animation-duration:14s;animation-direction:reverse}
@keyframes fx-tide{to{translate:-600px 0}}
.site .fx-rings i{position:absolute;left:50%;top:50%;width:760px;height:760px;margin:-380px;border:2px solid var(--f1);border-radius:50%;animation:fx-ring 6s linear infinite}.site .fx-rings i:nth-child(2){animation-delay:-2s}.site .fx-rings i:nth-child(3){animation-delay:-4s}
@keyframes fx-ring{0%{transform:scale(.05);opacity:1}100%{transform:scale(1.400);opacity:0}}
.site .fx-beam::before{content:"";position:absolute;inset:-20% auto -20% 0;width:34%;background:linear-gradient(90deg,transparent,var(--f1),transparent);animation:fx-beam 7s ease-in-out infinite}
@keyframes fx-beam{0%{transform:translateX(-120%) skewX(-18deg)}100%{transform:translateX(420%) skewX(-18deg)}}
.site .fx-stripe{background:repeating-linear-gradient(45deg,var(--f1) 0 14px,transparent 14px 28px);background-size:39.598px 39.598px;animation:fx-pan 3s linear infinite}
@keyframes fx-pan{to{background-position:39.598px 0}}
.site .fx-grid{background:linear-gradient(var(--f1) 1px,transparent 1px) 0 0/40px 40px,linear-gradient(90deg,var(--f1) 1px,transparent 1px) 0 0/40px 40px;animation:fx-grid 5s linear infinite}
@keyframes fx-grid{to{background-position:40px 40px,40px 40px}}
.site .fx-grain{opacity:.22;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E")}
`;

  /* ---------- パーツの形・大きさ ---------- */
  css += `.site .sec,.site .site-top,.site .site-bottom{--ur:min(var(--r),1.400em)}
.site .rr.rr.rr :is(.u-box,.s-features>div,.s-voices figure,.s-price>div,.s-check,.s-form :is(input,textarea),.ph:not(.s-staff *,.s-voices *,.ui-faces *,.ui-chat *,.slide *)){border-radius:min(var(--r),40px)}
.site .rr.rr.rr :is(.btn,.u:not(.is-dot,.ui-steps *),.u-b,.u-in:not(.ui-sw,.ui-progress *,.ui-check *)){border-radius:var(--ur)}
.site .rr.rr.rr .btn{border-radius:var(--r)}
.site .rr.rr.rr textarea{border-radius:min(var(--r),24px)}
.site .sec.pd-0{padding-block:0}.site .sec.pd-s{padding-block:32px}.site .sec.pd-m{padding-block:72px}.site .sec.pd-l{padding-block:140px}
.site .bx :is(.s-cards>div,.s-icons>div,.s-posts>a,.s-staff>div,.rail>div,.s-count>div,.s-stats>div){padding:20px}
.site .bx :is(.s-form,.s-media .copy,.s-quote,.s-cta,.s-text){padding:40px}
.site .bx :is(.s-steps li>div,.s-timeline li>div){padding:14px 24px 18px}
.site .bx .s-rows>div:last-child,.site .bx .s-faq{border:0}.site .bx .s-rows{padding:8px 28px}.site .bx .qa{padding:20px 24px;margin-bottom:14px}
.site .bx.tone-plain .s-features>div{padding:28px}
.site.site.site [class*=sk-] :is(.ui-seg,.ui-days,.ui-menu,.ui-crumbs) .u:not(.is-on,.zz,.zz,.zz){background:none;border-color:transparent!important;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none;clip-path:none}
.site.site.site [class*=sk-][class*=sk-][class*=sk-][class*=sk-] .ui-crumbs .u.is-on{background:none;color:inherit;border-color:transparent!important;box-shadow:none}
.site.site.site [class*=sk-][class*=sk-][class*=sk-][class*=sk-] :is(.ui-sw,.ui-progress *){border-radius:99px}
.site.site.site [class*=sk-][class*=sk-][class*=sk-][class*=sk-] :is(.ui-steps .u,.ui-check>[type=radio]+i){border-radius:50%}
.site.site.site [class*=sk-][class*=sk-][class*=sk-][class*=sk-] .ui-check>i{border-radius:min(var(--r),.4em)}
.site.site.site [class*=sk-] .u.is-dot{border-radius:99px}.site.site.site [class*=sk-] .u.is-dot:not(.is-on){background:var(--line)}
.site.site.site .ui-days .is-today:not(.is-on){box-shadow:inset 0 0 0 1.5px var(--ac)!important}
.site.site.site .ui-chat .is-right .u-box.u-box.u-box{border-radius:1.200em 1.200em .3em 1.200em}
@container (max-width:640px){.site .bx :is(.s-form,.s-media .copy,.s-quote,.s-cta,.s-text){padding:24px 20px}.site .sec.pd-l{padding-block:80px}}
`;
  css += '.site .sv{--sf:var(--bg);--tx:var(--fg);--ac:var(--accent);--oac:var(--on);--ur:var(--r);display:block}\n';
  B.SITE_CSS += css;

  /* ---------- 編集画面に出す、動きの見本 ---------- */
  const mini = made.map(([id, , from, small, ease]) => `@keyframes mo-${id}{0%,8%{opacity:1;${small ?? from}}${ease ? '30%{opacity:1;transform:translateY(-5px)}' : ''}45%,85%{opacity:1;transform:none;filter:none;clip-path:inset(0)}96%,100%{opacity:0}}.mo-${id} b{animation:mo-${id} 2.800s ${SOFT} infinite}`).join('');
  const PREVIEW_CSS = `${mini}
@keyframes mo-row{0%,8%{opacity:0;transform:translateY(14px)}35%,85%{opacity:1;transform:none}96%,100%{opacity:0}}.mo-stagger b{background:none;border:0;box-shadow:none}.mo-stagger b i{animation:mo-row 2.800s ${SOFT} infinite both}.mo-stagger b i:nth-child(2){animation-delay:.18s}.mo-stagger b i:nth-child(3){animation-delay:.36s}
.mo-h-lift u{animation:mh-lift 2.200s infinite}@keyframes mh-lift{0%,25%,90%,100%{transform:none}45%,70%{transform:translateY(-6px);box-shadow:0 10px 14px rgb(0 0 0/.28)}}
.mo-h-grow u{animation:mh-grow 2.200s infinite}@keyframes mh-grow{0%,25%,90%,100%{transform:none}45%,70%{transform:scale(1.180)}}
.mo-h-none u{animation:mh-none 2.200s infinite}@keyframes mh-none{45%,70%{opacity:.6}}
.mo-h-press u{animation:mh-press 2.200s infinite}@keyframes mh-press{0%,25%,90%,100%{transform:none}45%,70%{transform:translateY(3px) scale(.92);filter:brightness(.8)}}
.mo-h-glow u{animation:mh-glow 2.200s infinite}@keyframes mh-glow{45%,70%{box-shadow:0 0 0 4px rgb(15 118 110/.25),0 0 20px rgb(15 118 110/.9)}}
.mo-h-shine u::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,rgb(255 255 255/.75) 50%,transparent 70%);animation:mh-shine 2.200s infinite}@keyframes mh-shine{0%,20%{transform:translateX(-110%)}70%,100%{transform:translateX(110%)}}
.mo-h-fill u::after{content:"";position:absolute;inset:0;background:rgb(255 255 255/.4);transform-origin:0 50%;animation:mh-fill 2.200s infinite}@keyframes mh-fill{0%,15%{transform:scaleX(0)}55%,80%{transform:none}100%{transform:none;opacity:0}}
.mo-h-arrow u::after{content:"→";color:#fff;font:700 13px/1 sans-serif;animation:mh-arrow 2.200s infinite}@keyframes mh-arrow{0%,20%{opacity:0;transform:translateX(-10px)}50%,80%{opacity:1;transform:none}100%{opacity:0}}
.mo-h-jelly u{animation:mh-jelly 2.200s infinite}@keyframes mh-jelly{0%,30%,62%,100%{scale:1}38%{scale:1.200 .82}46%{scale:.9 1.140}54%{scale:1.060 .95}}
.mo-p-zoom s{animation:mp-zoom 3s infinite}@keyframes mp-zoom{0%,15%,100%{transform:none}60%,80%{transform:scale(1.300)}}
.mo-p-slide s{animation:mp-slide 3s ease-in-out infinite}@keyframes mp-slide{0%,100%{transform:scale(1.250) translateX(-9%)}50%{transform:scale(1.250) translateX(9%)}}
.mo-p-tilt s{animation:mp-tilt 3s infinite}@keyframes mp-tilt{0%,15%,100%{transform:none}60%,80%{transform:scale(1.350) rotate(8deg)}}
.mo-p-bright s{animation:mp-bright 3s infinite}@keyframes mp-bright{0%,15%,100%{filter:none}60%,80%{filter:brightness(1.350)}}
.mo-p-color s{animation:mp-color 3s infinite}@keyframes mp-color{0%,20%,100%{filter:grayscale(1)}55%,85%{filter:none}}
.mo-p-frame s::after{content:"";position:absolute;inset:6px;border:2px solid #fff;animation:mp-frame 3s infinite}@keyframes mp-frame{0%,15%,100%{opacity:0;transform:scale(1.150)}55%,85%{opacity:1;transform:none}}
.mo-l-float b{animation:ml-float 2.400s ease-in-out infinite}@keyframes ml-float{50%{transform:translateY(-9px)}}
.mo-l-pulse b{animation:ml-pulse 1.400s ease-in-out infinite}@keyframes ml-pulse{50%{transform:scale(1.120)}}
.mo-l-sway b{animation:ml-sway 2.400s ease-in-out infinite}@keyframes ml-sway{25%{transform:rotate(-6deg)}75%{transform:rotate(6deg)}}
.mo-l-shake b{animation:ml-shake 2s infinite}@keyframes ml-shake{0%,60%,100%{transform:none}66%,82%{transform:translateX(-5px)}74%,90%{transform:translateX(5px)}}
.mo-l-blink b{animation:ml-blink 2s ease-in-out infinite}@keyframes ml-blink{50%{opacity:.3}}
.mo-s-s em{animation:ms-run .9s ease-in-out infinite}.mo-s- em,.mo-s-m em{animation:ms-run 1.700s ease-in-out infinite}.mo-s-l em{animation:ms-run 3.200s ease-in-out infinite}@keyframes ms-run{0%{left:8%}70%,100%{left:calc(92% - 14px)}}
.mo-w-slide s{width:200%;animation:mw-slide 2.600s ease-in-out infinite}@keyframes mw-slide{0%,30%{transform:none}60%,100%{transform:translateX(-50%)}}
.mo-w-fade s{animation:mw-fade 2.600s ease-in-out infinite}@keyframes mw-fade{0%,30%{filter:none}60%,90%{filter:hue-rotate(150deg)}}
`;

  /* ---------- 設定欄をカードで選ぶ形に ---------- */
  const cards = (key, label, kind, options) => ({ type: 'cards', key, label, kind, options: options.map(([id, name]) => [id, name]) });
  const swap = (key, field) => { B.THEME[B.THEME.findIndex((f) => f.key === key)] = field; };
  swap('motion', cards('motion', 'スクロールで現れる動き', 'enter', MOTIONS));
  swap('hover', cards('hover', 'ボタンに触れたとき', 'hover', HOVERS));
  swap('photo', cards('photo', '写真に触れたとき', 'photo', PHOTOS));
  const { fields } = B.PARTS.slider;
  fields[fields.findIndex((f) => f.key === 'motion')] = cards('motion', '切り替え方', 'swipe', [['slide', '横に流れる'], ['fade', 'ふわっと変わる']]);

  Object.assign(B, { SKINS, NOBOX: ['under'], MOTIONS: MOTIONS.map(([id, name]) => [id, name]), LOOPS, FX, PREVIEW_CSS, cards });
})();
