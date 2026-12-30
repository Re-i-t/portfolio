// 部屋のイラスト（SVG 1200×700）。文章や経歴はここに書かない（このファイルは暗号化されないため）
//
//  .a = 触れると部屋の色がつく面   .b = 触れると差し色がつく面
//  .k = 黒ベタ（小さな部品だけ）   .n = 塗りなしの線
//  .thin = 描き込み用の極細線      hatch() = 斜線の影
//  data-item = クリックで開く項目（内容は index.html の home-content と対応）
//  data-say  = クリックするとしゃべるだけの小ネタ
window.__ROOMS__ = (() => {
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const fine = (d) => `<path class="n thin" d="${d}"/>`;
  const hatch = (d) => `<path class="hatch" style="fill:url(#hatch)" d="${d}"/>`;
  // ゆるく波打つ木目
  const grain = (x, y, w, h, n = 4) => fine(range(n).map((i) => {
    const gy = y + (h * (i + 0.7)) / (n + 0.4);
    const bend = i % 2 ? 3 : -3;
    const start = x + 4 + ((i * 17) % 23);
    const len = w - 12 - ((i * 29) % 41);
    return `M${start} ${gy}q${len / 4} ${bend} ${len / 2} 0t${len / 2} 0`;
  }).join(''));
  const slats = (x, y, w, h, gap) => fine(range(Math.floor((w - 1) / gap)).map((i) => `M${x + gap * (i + 1)} ${y}v${h}`).join(''));

  const planks = range(9).map((i) => i + 1)
    .map((i) => `M${120 + 96 * i} 520L${132 * i - 60} 700`).join('');
  const joints = 'M216 536H303M408 560H508M600 532H698M792 572H895M312 604H414M984 548H1068M504 640H600M696 662H803M120 620H190M894 634H1010M210 676H330M1060 676H1190';
  const tiles = `${planks}M104 536H1096M82 558H1118M52 588H1148M12 628H1188M0 678H1200`;

  const shell = (floor) => `
    <defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V6" style="stroke:#141414;stroke-width:.8"/></pattern></defs>
    <path class="floor" d="M120 520H1080L1200 640V700H0V640Z"/>
    ${fine(floor)}
    <path class="n" d="M120 14V520H1080V14M120 520L0 640M1080 520L1200 640"/>
    ${fine('M120 14H1080M120 20H1080M120 27H1080M120 498H1080M120 503H1080M120 498L0 616M1080 498L1200 616M120 503L0 622M1080 503L1200 622')}`;

  const item = (id, label, [x, y], body) => `
    <g class="item" data-item="${id}" tabindex="0" role="button" aria-label="${label}">
      <g class="art">${body}</g>
      <g class="pin" transform="translate(${x} ${y})"><circle r="10"/><path d="M-4 0H4M0 -4V4"/></g>
    </g>`;
  const say = (text, body) => `<g class="egg" data-say="${text}"><g class="art">${body}</g></g>`;

  const cat = (x, y) => say('にゃー', `<g transform="translate(${x} ${y})">
    ${hatch('M-6 0H96L84 8H4Z')}
    <path class="n" d="M74 -10C112 -6 112 -46 92 -50M76 -4C120 0 120 -52 91 -56"/>
    <path class="a" d="M0 0C-8 -44 22 -62 48 -58C80 -54 88 -20 80 0Z"/>
    ${fine('M52 -57C50 -50 54 -46 52 -40M62 -53C60 -46 64 -42 62 -36M71 -46C69 -40 73 -36 71 -30M52 0C48 -14 58 -24 68 -20M10 0V-14M18 0V-14')}
    <path class="a" d="M-20 -44L-16 -78L2 -64H18L36 -78L38 -44C38 -22 -20 -22 -20 -44Z"/>
    ${fine('M-14 -62L-12 -71L-5 -65M34 -62L32 -71L25 -65M6 -64V-57M10 -64V-55M14 -64V-57M-10 -42L-30 -45M-10 -39L-30 -38M28 -42L48 -45M28 -39L48 -38M5 -40Q7 -36 9 -39Q11 -36 13 -40')}
    <circle class="k" cx="-2" cy="-48" r="2.2"/><circle class="k" cx="20" cy="-48" r="2.2"/></g>`);

  const books = (x, y, widths, heights) => {
    let cx = x;
    return widths.map((w, i) => {
      const h = heights[i % heights.length];
      const cls = ['a', '', 'b', '', ''][i % 5];
      const deco = [
        `M${cx + 3} ${y - h + 8}h${w - 6}M${cx + 3} ${y - h + 11}h${w - 6}M${cx + 3} ${y - 8}h${w - 6}`,
        `M${cx + w / 2} ${y - h + 12}v${h - 28}`,
        `M${cx + 4} ${y - h + 10}h${w - 8}v14h${8 - w}Z`,
      ][i % 3];
      const out = `<rect class="${cls}" x="${cx}" y="${y - h}" width="${w}" height="${h}"/>${fine(deco)}${i % 5 === 4 ? hatch(`M${cx} ${y - h}h${w}v${h}h${-w}Z`) : ''}`;
      cx += w;
      return out;
    }).join('');
  };

  const living = `${shell(planks + joints)}
    <ellipse class="rug" cx="600" cy="622" rx="330" ry="48"/><ellipse class="n" cx="600" cy="622" rx="318" ry="44"/>
    <ellipse class="n thin" cx="600" cy="622" rx="300" ry="40"/><ellipse class="n thin" cx="600" cy="622" rx="290" ry="37"/>
    <ellipse class="n thin" cx="600" cy="622" rx="304" ry="42" stroke-dasharray="1 7" style="stroke-width:6px;stroke-linecap:butt"/>
    <path class="n" d="M1016.5 14V178M1019.5 14V178"/><path d="M1006 14H1030L1024 26H1012Z"/>
    ${say('カチッ', `<path class="a" d="M978 226C978 198 998 186 1018 186S1058 198 1058 226Z"/><path d="M1010 178H1026V187H1010Z"/><path class="n" d="M978 222H1058M1006 226A12 12 0 0 0 1030 226"/>
      ${fine('M990 218C994 204 1002 196 1010 193M1004 219C1006 206 1010 198 1014 193M1032 219C1030 206 1026 198 1022 193M1046 218C1042 204 1034 196 1026 193M994 240L986 254M1018 246V262M1042 240L1050 254')}`)}
    ${item('tv', 'テレビ', [756, 250], `
      ${hatch('M414 540H794L806 552H426Z')}
      <path class="n" d="M438 532L434 550H444L448 532M752 532L756 550H766L762 532"/>
      <rect x="420" y="446" width="360" height="86" rx="3"/><rect x="414" y="440" width="372" height="8" rx="2"/>
      <path class="n" d="M428 456H532V524H428ZM540 456H660V524H540ZM668 456H772V524H668Z"/>
      ${slats(428, 456, 104, 68, 6)}${slats(668, 456, 104, 68, 6)}
      <path class="n" d="M540 490H660"/><rect x="556" y="474" width="62" height="16" rx="2"/><rect x="552" y="504" width="26" height="20"/><rect x="584" y="500" width="12" height="24"/><rect x="598" y="503" width="10" height="21"/>
      ${fine('M562 482H582M604 482H612M552 509H578M552 519H578M590 505V519M626 480L650 480M626 484H650M668 444H760')}
      <path class="n" d="M576 440L584 430H616L624 440M592 430V424H608V430"/>
      <rect x="456" y="250" width="288" height="174" rx="7"/><rect class="n" x="459" y="253" width="282" height="168" rx="5"/>
      <rect class="a" x="466" y="260" width="268" height="150" rx="2"/>
      ${fine('M474 330L540 264M474 344L554 264M474 350L560 264M660 406L726 340M674 406L726 354M594 416H606')}
      <circle class="b" cx="600" cy="335" r="32"/><circle class="n thin" cx="600" cy="335" r="27"/><path d="M591 319L617 335L591 351Z"/>${hatch('M591 335H617L591 351Z')}`)}
    ${item('records', 'レコードプレーヤー', [362, 392], `
      ${hatch('M166 548H356L366 558H176Z')}
      <path class="n" d="M184 540L180 556H190L194 540M326 540L330 556H340L336 540"/>
      <rect x="170" y="444" width="180" height="96" rx="3"/><path class="n" d="M176 450H234V534H176ZM240 450H344V534H240Z"/>${slats(176, 450, 58, 84, 5)}
      ${range(13).map((i) => `<path class="${['b', '', '', 'a'][i % 4]}" d="M${244 + i * 7} ${458 + ((i * 5) % 9)}h7V534h-7Z"/>`).join('')}
      <rect x="176" y="414" width="168" height="26" rx="3"/><path class="n" d="M186 440V444M334 440V444"/>${grain(178, 418, 120, 20, 3)}
      <circle cx="314" cy="428" r="5"/><circle cx="330" cy="428" r="5"/>${fine('M314 423V428M330 423V428')}
      <ellipse cx="246" cy="412" rx="58" ry="13"/><ellipse class="n thin" cx="246" cy="411" rx="51" ry="11"/><ellipse class="n thin" cx="246" cy="411" rx="45" ry="9.5"/><ellipse class="n thin" cx="246" cy="411" rx="39" ry="8.2"/><ellipse class="n thin" cx="246" cy="411" rx="33" ry="7"/><ellipse class="n thin" cx="246" cy="411" rx="27" ry="5.8"/>
      <ellipse class="a" cx="246" cy="411" rx="18" ry="4.4"/><path class="n" d="M246 411V405"/>
      <path class="n" d="M326 414V394M323 394H329M326 397L290 404L284 410"/>
      <g class="note">${fine('M204 372V342L228 336V366M204 348L228 342')}<ellipse class="k" cx="199" cy="373" rx="5.5" ry="4"/><ellipse class="k" cx="223" cy="367" rx="5.5" ry="4"/></g>`)}
    ${item('laptop', 'ノートパソコン', [1066, 336], `
      ${hatch('M850 582H1120L1132 592H862Z')}
      <path class="n" d="M868 464L856 584H862L878 464M1104 464L1118 584H1124L1114 464"/>
      <path d="M846 446H1134V464H846Z"/><path class="n" d="M866 464V476H1112V464"/>${grain(850, 447, 270, 16, 3)}
      <path class="b" d="M868 438H916V446H868ZM872 430H912V438H872ZM866 423H908V430H866Z"/>${fine('M872 442H908M876 434H906M870 426H902')}
      <rect class="a" x="922" y="344" width="132" height="90" rx="5"/><rect x="929" y="351" width="118" height="76" rx="1"/><path d="M906 434H1070L1080 446H896Z"/>
      ${fine('M914 438H1062M910 442H1066M972 444H1006M929 361H1047M934 356H937M940 356H943M946 356H949M936 370H976M936 376H966M936 382H972M936 392H954V400H936ZM984 370H1040V418H984ZM984 410L1002 392L1014 404L1024 396L1040 410M936 410H972M936 416H964')}
      <circle class="n thin" cx="1026" cy="380" r="4"/>
      <path class="b" d="M1092 418H1118L1116 446H1094Z"/><path class="n" d="M1118 422C1134 422 1132 440 1117 438"/><path class="n thin steam" d="M1100 412C1096 404 1104 400 1100 392M1110 412C1106 404 1114 400 1110 392"/>${fine('M1093 424H1117')}`)}
    ${cat(560, 634)}`;

  const jar = (x, cls, inside) => `<path d="M${x} 154C${x} 148 ${x + 4} 148 ${x + 4} 146H${x + 42}C${x + 42} 148 ${x + 46} 148 ${x + 46} 154V200Q${x + 46} 204 ${x + 42} 204H${x + 4}Q${x} 204 ${x} 200Z"/>
    <path class="${cls}" d="M${x + 3} 168Q${x + 14} 164 ${x + 23} 168T${x + 43} 168V201H${x + 3}Z"/><rect x="${x + 3}" y="135" width="40" height="11" rx="2"/>
    ${slats(x + 3, 136, 40, 9, 4)}${inside(x)}<rect x="${x + 11}" y="178" width="24" height="15"/>${fine(`M${x + 15} 183h16M${x + 15} 188h11`)}`;
  const beans = (x) => fine(range(9).map((i) => `M${x + 7 + ((i * 11) % 34)} ${171 + ((i * 7) % 27)}a2.4 1.8 0 1 1 4 1a2.4 1.8 0 1 1 -4 -1`).join(''));
  const pasta = (x) => slats(x + 3, 168, 40, 33, 3);
  const waves = (x) => fine('M0 172q5 -3 10 0t10 0t10 0t10 0M0 197q5 -3 10 0t10 0t10 0t10 0'.replace(/M0/g, `M${x + 3}`));

  const kitchen = `${shell(tiles)}
    ${fine(`${range(7).map((i) => `M370 ${232 + i * 24}H900`).join('')}${range(7).map((i) => range(11).map((k) => `M${370 + k * 50 + (i % 2) * 25} ${232 + i * 24}v${i === 6 ? 0 : 24}`).join('')).join('')}`)}
    ${hatch('M362 534H908L922 546H376Z')}
    <rect x="370" y="390" width="530" height="142"/><path class="n" d="M370 520H900"/><rect x="356" y="378" width="558" height="13" rx="2"/>${grain(360, 379, 530, 12, 2)}
    <path class="n" d="M378 398H492V514H378ZM506 398H624V514H506ZM638 398H762V430H638ZM638 436H762V472H638ZM638 478H762V514H638ZM776 398H892V514H776Z"/>
    ${fine('M386 406H484V506H386ZM514 406H616V506H514ZM784 406H884V506H784ZM644 403H756V425H644ZM644 441H756V467H644ZM644 483H756V509H644Z')}
    <path class="n" d="M480 440V466M518 440V466M788 440V466M688 414H712M688 454H712M688 496H712"/>
    <path class="n" d="M838 378V346C838 318 870 318 870 344M843 378V347C843 326 865 326 865 344M864 344H872V349H864ZM828 366H838M843 366H852"/>
    ${say('ひんやり', `<path class="b" d="M786 378L782 354H818L814 378Z"/><path class="n" d="M800 354C800 338 798 330 800 318M800 338C784 338 778 326 780 316C794 316 800 326 800 338M800 332C814 332 822 320 820 308C806 310 800 320 800 332"/>${fine('M784 360H816M798 336L784 320M802 330L816 312M795 354C790 346 786 344 780 344M805 354C810 346 814 344 822 346')}`)}
    ${item('fridge', '冷蔵庫', [336, 172], `
      ${hatch('M174 542H336L348 552H186Z')}<path class="n" d="M182 532V542H198V532M302 532V542H318V532"/>
      <rect class="a" x="170" y="180" width="160" height="352" rx="14"/><rect class="n thin" x="175" y="185" width="150" height="110" rx="10"/><rect class="n thin" x="175" y="305" width="150" height="222" rx="10"/><path class="n" d="M170 298H330M170 302H330"/>
      <path d="M184 238H190V282H184ZM184 318H190V392H184Z"/>${fine('M187 242V278M187 322V388M286 196H314M286 200H306')}
      <g transform="rotate(-5 255 236)"><rect class="b" x="234" y="214" width="42" height="46"/><rect x="238" y="218" width="34" height="30"/>${fine('M238 242L248 230L256 238L262 233L272 242')}<circle class="n thin" cx="264" cy="225" r="3"/><circle class="k" cx="255" cy="214" r="2.6"/></g>
      <g transform="rotate(3 273 350)"><path d="M250 330H296V368L290 376H250Z"/>${fine('M296 368H290V376M256 340H288M256 347H284M256 354H288M256 361H276')}<circle class="k" cx="273" cy="330" r="2.6"/></g>
      ${hatch('M310 312H322V518H310Z')}`)}
    ${item('jars', '棚のびん', [760, 140], `
      <rect x="396" y="204" width="370" height="9"/>${grain(398, 204, 360, 9, 2)}<path class="n" d="M430 213V230Q430 236 436 230L446 213M716 213L726 230Q732 236 732 230V213"/>
      ${jar(414, 'a', beans)}${jar(484, 'b', pasta)}${jar(554, 'a', waves)}${jar(624, 'b', beans)}${jar(694, 'a', pasta)}`)}
    ${item('pot', 'おなべ', [674, 294], `
      <rect x="518" y="371" width="156" height="7" rx="2"/>${fine('M536 371V378M560 371V378M632 371V378M656 371V378')}
      <path class="a" d="M538 318H652V354Q652 370 636 370H554Q538 370 538 354Z"/><path class="n" d="M538 326H520V336H538M652 326H670V336H652"/>
      ${hatch('M630 320H651V354Q651 369 636 369H624Q632 344 630 320Z')}${fine('M538 324H652M544 332V352M549 330V358')}
      <path class="b" d="M534 318C540 296 650 296 656 318Z"/>${fine('M548 313C560 304 580 303 592 303M534 314H656')}<path d="M590 300L587 292H603L600 300Z"/>
      <path class="n thin steam" d="M566 284C556 270 576 262 566 246M572 284C562 270 582 262 572 246M594 280C584 266 604 258 594 238M600 280C590 266 610 258 600 238M622 284C612 270 632 262 622 246M628 284C618 270 638 262 628 246"/>`)}
    <path class="n" d="M940 540L962 236H968L948 540M1078 540L1056 236H1050L1070 540"/>
    ${say('本日のおすすめ', `<rect x="926" y="246" width="164" height="208" rx="3"/><rect class="b" x="935" y="255" width="146" height="190"/>
      ${grain(928, 246, 158, 9, 1)}${fine('M976 276C980 268 984 284 990 274S1000 284 1006 274S1018 284 1024 274S1034 280 1040 274M956 290H1060M956 293H1060M954 312H1010M1034 312H1062M954 330H1000M1034 330H1062M954 348H1014M1034 348H1062')}
      <path class="n" d="M1008 426C964 398 986 368 1008 388C1030 368 1052 398 1008 426Z"/>${hatch('M1008 426C1052 398 1030 368 1008 388Z')}`)}
    ${say('ころころ', `${hatch('M744 632H790L798 638H752Z')}<path class="b" d="M760 590C744 580 736 596 738 612C740 630 752 636 760 632C768 636 780 630 782 612C784 596 776 580 760 590Z"/><path class="n" d="M760 591C759 582 763 576 768 573M764 580C772 572 782 574 786 580C778 586 770 586 764 580Z"/>${fine('M746 602C744 610 746 618 750 624M751 600C749 606 750 612 752 616M767 580H782')}`)}`;

  const curtain = (x, dir) => {
    const at = (n) => x + dir * n;
    return `<path d="M${at(0)} 84C${at(4)} 150 ${at(-2)} 220 ${at(0)} 296H${at(34)}C${at(26)} 240 ${at(46)} 150 ${at(44)} 84Z"/>
      ${fine([7, 13, 20, 27, 34].map((n) => `M${at(n)} 86C${at(n + 3)} 150 ${at(n * 0.76 - 2)} 220 ${at(n * 0.76)} 296`).join(''))}`;
  };

  const profile = `${shell(planks + joints)}
    <rect x="744" y="84" width="242" height="180"/><rect class="n" x="750" y="90" width="230" height="168"/>
    ${say('いい天気', `<rect class="hit" x="750" y="90" width="230" height="168"/><circle class="b" cx="922" cy="134" r="20"/>${fine('M922 106V98M922 162V170M894 134H886M950 134H958M902 114L896 108M942 114L948 108M902 154L896 160M942 154L948 160M790 128C788 118 802 114 808 120C814 110 830 114 830 124C840 124 840 134 832 134H794C784 134 784 128 790 128ZM796 129H826M750 236L790 206L816 226L850 196L896 232L930 210L980 240M790 206L798 220M850 196L862 214M930 210L940 224')}`)}
    <path class="n" d="M863 90V258M867 90V258M750 173H980M750 177H980"/><path d="M734 264H996V272H734Z"/>${grain(736, 264, 256, 8, 1)}
    <path class="n" d="M700 76H1030M700 80H1030"/><circle cx="697" cy="78" r="5"/><circle cx="1033" cy="78" r="5"/>
    ${curtain(712, 1)}${curtain(1018, -1)}
    ${item('bookshelf', '本棚', [398, 130], `
      ${hatch('M174 538H398L408 548H184Z')}
      <rect x="170" y="140" width="220" height="396" rx="2"/><rect x="163" y="131" width="234" height="10" rx="2"/><path class="n" d="M180 150H380V524H180ZM180 238H380M180 243H380M180 332H380M180 337H380M180 426H380M180 431H380"/>
      ${hatch('M181 151H379V162H181ZM181 244H379V254H181ZM181 338H379V348H181Z')}
      ${books(186, 238, [18, 24, 16, 22, 14, 26], [62, 54, 68])}
      ${books(232, 332, [22, 16, 28, 18, 20, 24, 18], [66, 58, 70, 54])}
      ${books(186, 426, [26, 18, 20, 16, 24], [60, 70, 64])}
      <circle cx="345" cy="206" r="19"/>${fine('M326 206H364M345 187C334 194 334 218 345 225C356 218 356 194 345 187M330 195H360M330 217H360')}<path class="n" d="M345 225V232M333 238C333 230 357 230 357 238M351 184A24 24 0 0 1 367 216"/>
      <path class="n" d="M190 332L206 268L222 272L212 332"/>${fine('M194 330L208 274M201 331L214 276')}
      <path class="b" d="M326 426L323 402H363L360 426Z"/><path class="n" d="M343 402C343 384 330 382 326 368C340 368 344 378 343 390C346 372 360 370 364 360C366 376 352 384 343 392"/>${fine('M325 408H361M330 372L342 390M360 366L346 386')}
      <rect class="a" x="190" y="440" width="86" height="76"/><rect x="284" y="440" width="86" height="76"/>${fine('M196 446H270V510H196ZM290 446H364V510H290Z')}<path class="n" d="M222 474H244V482H222ZM316 474H338V482H316Z"/>`)}
    ${item('mirror', '姿見', [588, 170], `
      ${hatch('M454 536H590L602 546H466Z')}<path class="n" d="M458 540L474 496M464 540L480 502M578 540L562 496M572 540L556 502"/>
      <rect class="a" x="452" y="176" width="132" height="340" rx="66"/><rect class="n thin" x="457" y="181" width="122" height="330" rx="61"/><rect x="464" y="188" width="108" height="316" rx="54"/>
      <path class="b" d="M476 456V384C476 336 560 336 560 384V456Q556 478 518 488Q480 478 476 456Z"/><circle class="b" cx="518" cy="300" r="26"/><path d="M509 324V346Q518 356 527 346V324"/>
      <path class="n" d="M492 300C488 270 506 264 518 268C536 262 550 276 544 300C540 288 530 284 522 282C512 290 498 288 492 300Z"/>${hatch('M492 300C488 270 506 264 518 268C536 262 550 276 544 300C540 288 530 284 522 282C512 290 498 288 492 300Z')}
      ${fine('M500 352L518 372L536 352M518 372V484M490 400V470M546 400V470M509 302H512M524 302H527M514 312Q518 315 522 312M474 236L500 206M476 246L516 200M478 254L522 204')}`)}
    ${hatch('M640 596H1090L1104 608H654Z')}
    <path d="M1066 338Q1080 324 1094 338V602H1066Z"/>${fine('M1073 342V600M1080 336V601M1087 342V600')}<path d="M640 484H1066V564H640Z"/><path class="n" d="M640 552H1066M648 564V594H660V564M1040 564V590H1052V564"/>${fine(range(13).map((i) => `M${940 + i * 9} 490V550`).join(''))}
    <path d="M944 484C936 440 958 434 1000 438C1050 434 1070 442 1064 484Z"/>${fine('M950 478C944 446 962 440 1000 444C1046 440 1062 448 1058 478M960 452C972 456 976 464 974 472M1046 450C1036 456 1034 464 1036 470M990 446C996 452 1004 452 1010 446')}
    ${say('ふかふか', `<path class="a" d="M632 484C632 464 646 458 664 458H900C926 458 930 474 930 492V552H632Z"/><path class="b" d="M850 458H900C926 458 930 474 930 492V552H862C866 520 862 486 850 458Z"/>
      ${fine(`${range(7).map((i) => `M${640 + i * 32} ${i ? 460 : 476}L${668 + i * 32} 552`).join('')}${range(7).map((i) => `M${672 + i * 30} 460L${644 + i * 30} 552`).join('')}M856 462C868 490 872 520 868 552M632 546H930M890 464C902 480 906 500 904 520M876 468C886 490 888 520 886 540`)}`)}
    ${item('suitcase', 'トランク', [440, 554], `
      ${hatch('M262 666H434L446 676H274Z')}<path class="n" d="M316 566V548Q316 542 322 542H368Q374 542 374 548V566M322 566V548H368V566"/>
      <rect class="b" x="262" y="566" width="166" height="98" rx="9"/><rect class="n thin" x="266" y="570" width="158" height="90" rx="7" stroke-dasharray="4 3"/>
      <path class="a" d="M290 566H306V664H290ZM384 566H400V664H384Z"/>${fine('M293 566V664M303 566V664M387 566V664M397 566V664')}<path d="M286 602H310V614H286ZM380 602H404V614H380Z"/>${fine('M298 598V618M392 598V618')}
      <circle cx="345" cy="616" r="19"/><circle class="n thin" cx="345" cy="616" r="16"/>${fine('M345 600V632M329 616H361M345 604L349 616L345 628L341 616Z')}
      <path d="M264 566L272 560H290L282 566ZM408 664V650L428 640V655Q428 664 420 664Z"/>`)}`;

  const flag = (i) => {
    const x = 410 + i * 80;
    const y = 172 + [0, 10, 14, 10, 0][i];
    return `<path class="${i % 2 ? 'a' : 'b'}" d="M${x} ${y}H${x + 40}L${x + 20} ${y + 36}Z"/>${fine(i % 2 ? `M${x + 8} ${y + 6}H${x + 32}M${x + 12} ${y + 13}H${x + 28}M${x + 15} ${y + 20}H${x + 25}` : `M${x + 10} ${y}L${x + 20} ${y + 28}M${x + 20} ${y}V${y + 36}M${x + 30} ${y}L${x + 20} ${y + 28}`)}`;
  };
  const heart = 'M537 302H555V314H579V302H597V314H609V338H597V350H585V362H577V374H557V362H549V350H537V338H525V314H537Z';

  const play = `${shell(planks + joints)}
    ${say('ハイスコア！', `<g transform="rotate(-3 270 190)"><rect x="200" y="100" width="140" height="190"/><rect class="a" x="207" y="107" width="126" height="176"/>
      <path class="b" d="M242 150H258V162H282V150H298V162H310V186H298V198H286V210H278V220H262V210H254V198H242V186H230V162H242Z"/>${hatch('M298 162H310V186H298V198H286V210H278V220H262V210H270V198H280V186H290V174H298Z')}
      ${fine('M226 124H314M226 128H314M228 240H312M228 246H312M240 258H300M250 264H290M218 116H224M316 116H322M218 274H224M316 274H322')}<path d="M196 96L214 92L216 102L198 106ZM326 92L344 96L342 106L324 102Z"/></g>`)}
    <path class="n" d="M394 168Q600 200 806 168M394 170Q600 202 806 170"/>
    ${say('ピカーン', range(5).map(flag).join(''))}
    ${hatch('M392 562H820L832 572H404Z')}
    <rect x="370" y="470" width="460" height="16" rx="2"/>${grain(372, 471, 440, 15, 3)}<path class="n" d="M396 486L390 566H398L408 486M804 486L810 566H802L792 486M398 528H802V536H397Z"/>
    <rect x="430" y="516" width="92" height="12"/><rect x="438" y="506" width="78" height="10"/><rect x="434" y="497" width="84" height="9"/>${fine('M438 522H500M446 511H500M442 502H490M514 518V526M508 508V514')}
    ${item('game', 'ゲーム機', [728, 240], `
      <path class="n" d="M572 246L530 202M576 246L533 200M606 246L654 206M602 246L651 204"/><circle cx="530" cy="200" r="4"/><circle cx="654" cy="204" r="4"/><path d="M566 250Q590 238 614 250Z"/>
      <path class="n" d="M492 446L486 470H494L502 446M688 446L694 470H686L678 446"/>
      <rect class="a" x="462" y="250" width="256" height="196" rx="15"/><rect class="n thin" x="467" y="255" width="246" height="186" rx="12"/>
      <rect x="480" y="266" width="174" height="150" rx="18"/><rect x="488" y="274" width="158" height="134" rx="24"/>${fine(range(15).map((i) => `M${494 - (i > 1 && i < 13 ? 5 : 0)} ${283 + i * 8.4}H${640 + (i > 1 && i < 13 ? 5 : 0)}`).join(''))}
      <path class="b px" d="${heart}"/>
      <circle cx="686" cy="294" r="14"/><circle class="n thin" cx="686" cy="294" r="10"/><circle cx="686" cy="332" r="14"/><circle class="n thin" cx="686" cy="332" r="10"/><path class="n" d="M686 294L692 285M686 332L677 326"/>
      ${fine(range(9).map((i) => `M670 ${358 + i * 6}H702`).join(''))}${fine('M540 430H600M500 430H510')}<circle class="k" cx="620" cy="430" r="2.4"/>
      ${hatch('M700 262Q714 262 714 276V430Q714 442 700 442Z')}
      <path class="b" d="M728 446L734 438H806L812 446V470H728Z"/><path class="n" d="M728 446H812M736 456H770V463H736Z"/>${fine('M778 456H804M778 460H804M778 464H804M740 442H800')}<circle cx="794" cy="452" r="1.8"/>
      <path class="n" d="M770 470C782 540 720 566 676 584M774 470C786 544 724 570 678 588"/>
      ${hatch('M556 632H700L710 640H566Z')}
      <path class="b" d="M552 596C552 572 580 574 600 580H650C670 574 698 572 698 596C704 636 668 640 656 618H594C582 640 546 636 552 596Z"/>
      ${fine('M557 598C557 580 580 580 600 585H650C670 580 693 578 693 598M616 594H624V598H616ZM630 594H638V598H630ZM604 606C608 612 642 612 646 606')}
      <path d="M574 588H582V595H589V603H582V610H574V603H567V595H574Z"/><circle cx="663" cy="592" r="5"/><circle cx="677" cy="599" r="5"/><circle cx="664" cy="606" r="4"/>`)}
    ${item('record', 'レコードプレイヤー', [372, 372], `
      ${hatch('M160 566H346L358 577H172Z')}
      <path d="M170 552H178L175 572H171ZM330 552H338L337 572H333Z"/>
      <rect class="a" x="150" y="452" width="208" height="102" rx="3"/>${grain(152, 453, 204, 9, 1)}
      <rect x="158" y="464" width="192" height="82"/><path d="M254 464V546"/>${hatch('M158 464H350V471H158Z')}
      ${range(13).map((i) => `<rect class="${['', 'b', '', '', 'a', '', 'b'][i % 7]}" x="${161 + i * 6.4}" y="${476 + ((i * 5) % 4)}" width="6.4" height="${70 - ((i * 5) % 4)}"/>`).join('')}
      <path d="M247 546L253 478" class="n"/>
      ${range(8).map((i) => `<rect class="${['b', '', '', 'a', ''][i % 5]}" x="${257 + i * 6.4}" y="${477 + ((i * 7) % 5)}" width="6.4" height="${69 - ((i * 7) % 5)}"/>`).join('')}
      <path class="b" d="M312 546L322 481L346 485L336 546Z"/>${fine('M318 540L326 487M316 546L325 484')}
      <path d="M168 424L176 352H332L340 424Z"/>${fine('M173 420L180 357H328L335 420M196 360L188 414M204 360L198 402')}
      <path class="a" d="M160 438L170 420H338L348 438Z"/><rect class="a" x="160" y="438" width="188" height="11" rx="2"/>${fine('M164 442H344M164 445H300')}
      <path d="M168 449H182V452H168ZM326 449H340V452H326Z"/>
      <ellipse class="k" cx="238" cy="428.500" rx="56" ry="8"/><ellipse cx="238" cy="426" rx="54" ry="7.200"/><ellipse class="k" cx="238" cy="425" rx="51" ry="6.400"/>
      <path d="M192 425A46 5.400 0 0 1 284 425M202 425A36 4 0 0 1 274 425M212 426A26 3 0 0 0 264 426" style="fill:none;stroke:#fff;stroke-width:.7"/>
      <ellipse class="b" cx="238" cy="425" rx="15" ry="2.200"/><path d="M238 425V420"/>
      <circle cx="318" cy="424" r="6"/><rect x="312" y="410" width="12" height="7" rx="2"/><path class="n" d="M318 418L300 414L276 421M277 419L270 423L273 425L280 421Z"/>
      <circle class="k" cx="334" cy="432" r="1.800"/><path class="n thin" d="M308 434H326"/>`)}
    ${item('camera', 'カメラ', [1026, 264], `
      ${hatch('M876 568H998L1010 576H888Z')}
      <path d="M929 392L878 568H885L936 400ZM939 392L990 568H983L932 400Z"/><path d="M931 392H937V546H931Z"/><path class="n" d="M906 484H962M904 490H964"/>${fine('M914 446H922M946 446H954M898 500H906M962 500H970')}
      <rect x="916" y="366" width="36" height="9" rx="2"/><path d="M922 375H946L942 394H926Z"/><path class="n" d="M946 384L972 394"/><circle cx="975" cy="395" r="4"/>
      <path class="b" d="M900 284L910 262H962L972 284Z"/>${fine('M914 268H958M910 276H962')}<rect x="868" y="274" width="20" height="8" rx="2"/><circle cx="992" cy="278" r="7"/>
      <rect class="a" x="862" y="282" width="150" height="84" rx="9"/><path class="n" d="M862 298H1012M862 352H1012"/>${hatch('M864 299H898V351H864Z')}
      <circle cx="936" cy="325" r="37"/><circle class="n thin" cx="936" cy="325" r="33"/><circle cx="936" cy="325" r="27"/><circle class="n thin" cx="936" cy="325" r="21"/><circle class="b" cx="936" cy="325" r="14"/><circle class="k" cx="936" cy="325" r="6"/>
      ${fine(range(24).map((i) => { const t = (i / 24) * Math.PI * 2; const p = (r) => `${(936 + Math.cos(t) * r).toFixed(1)} ${(325 + Math.sin(t) * r).toFixed(1)}`; return `M${p(33)}L${p(37)}`; }).join(''))}${fine('M922 316A17 17 0 0 1 932 308M985 306H1004V316H985Z')}`)}
    ${say('ぽよん', `${hatch('M1012 646H1150L1160 656H1024Z')}<path class="b" d="M1010 636C1000 576 1040 546 1080 548C1130 550 1160 590 1150 640C1110 656 1050 656 1010 636Z"/><path d="M1072 548Q1080 540 1090 549Q1080 555 1072 548Z"/>${fine('M1076 552C1050 570 1036 610 1040 646M1080 553C1072 580 1074 620 1082 651M1086 552C1108 570 1122 610 1120 648M1020 616C1026 622 1030 624 1036 624M1130 610C1136 612 1142 612 1147 608M1050 580C1054 584 1060 586 1066 584')}`)}`;

  const note = (x, y, w, h, tilt, cls, d) => `<g transform="rotate(${tilt} ${x + w / 2} ${y})"><path class="${cls}" d="M${x} ${y}h${w}v${h - 8}l-8 8h${8 - w}Z"/>${fine(`M${x + w} ${y + h - 8}h-8v8${d}`)}<circle class="k" cx="${x + w / 2}" cy="${y + 4}" r="2.6"/></g>`;

  const studio = `${shell(planks + joints)}
    ${hatch('M452 566H934L948 578H466Z')}
    <rect x="480" y="150" width="330" height="9" rx="2"/>${grain(482, 150, 320, 9, 1)}<path class="n" d="M510 159V176Q510 182 516 176L526 159M764 159L774 176Q780 182 780 176V159"/>
    ${books(500, 150, [14, 18, 12, 16, 14], [48, 42, 52])}<rect x="592" y="112" width="60" height="38" rx="2"/><path d="M588 104H656V114H588Z"/><path class="n" d="M610 126H634V134H610Z"/>
    ${say('すくすく', `<path class="n" d="M700 126C698 108 690 100 684 96M702 126C702 104 704 94 710 86M704 126C708 112 718 106 726 104"/><path class="b" d="M684 96C672 94 670 84 674 78C684 80 690 86 684 96ZM710 86C702 78 704 66 712 62C720 70 720 80 710 86ZM726 104C730 94 740 92 746 96C744 106 736 110 726 104Z"/><path class="a" d="M686 124H720L716 150H690Z"/>${fine('M688 131H718M676 82L684 95M712 67V84M742 98L728 103')}`)}
    ${item('board', 'アイデアボード', [434, 82], `
      ${hatch('M156 292H424L432 300H166Z')}<rect x="150" y="84" width="274" height="208" rx="3"/><rect class="a" x="160" y="94" width="254" height="188"/>${fine('M150 84L160 94M424 84L414 94M150 292L160 282M424 292L414 282')}
      ${note(176, 108, 62, 56, -4, 'b', 'M184 122h44M184 129h38M184 136h42M184 143h26')}
      ${note(258, 104, 74, 62, 2, '', 'M266 118h58v32h-58zM266 150l16 -18l12 12l10 -8l20 14')}
      ${note(350, 112, 48, 50, 5, 'b', 'M374 122a12 12 0 0 1 6 22v5h-12v-5a12 12 0 0 1 6 -22M369 152h10')}
      ${note(180, 190, 80, 68, 3, '', 'M188 204h28v20h-28zM222 204h30v8h-30zM222 216h30v8h-30zM188 230h64M188 237h64M188 244h40')}
      ${note(282, 188, 54, 58, -3, 'b', 'M292 206l5 5l9 -11M312 206h14M292 220l5 5l9 -11M312 220h14M292 236h8v-6h-8zM312 234h14')}
      ${note(354, 186, 46, 76, -2, '', 'M362 202h30M362 212l15 18l15 -18M362 240h30M362 246h22')}
      <path class="n thin" d="M207 112Q250 122 295 108M295 108Q340 126 374 116M220 194Q270 176 309 192M309 192Q346 180 377 190"/>`)}
    <rect x="850" y="84" width="200" height="190" rx="4"/>${fine(range(8).map((i) => range(8).map((k) => `M${868 + k * 23.4} ${100 + i * 22.6}h.8`).join('')).join(''))}
    ${say('カチャカチャ', `<path class="n" d="M888 106V112M936 106V112M984 106V112M1022 106V112"/>
      <circle class="b" cx="880" cy="178" r="11"/><circle class="b" cx="898" cy="178" r="11"/><circle cx="880" cy="178" r="6"/><circle cx="898" cy="178" r="6"/><path d="M884 168L896 114L890 142L894 168ZM894 168L882 114L888 142L884 168Z"/>
      <path class="a" d="M926 112H946V230H926Z"/>${fine(range(13).map((i) => `M926 ${120 + i * 8.4}h${i % 2 ? 5 : 9}`).join(''))}
      <path class="b" d="M978 112H990L992 156H976Z"/><path d="M981 156H987V198L984 206L981 198Z"/>${fine('M981 116V152M984 116V152M987 116V152')}
      <circle class="a" cx="1022" cy="132" r="20"/><circle cx="1022" cy="132" r="9"/><path class="n" d="M1010 148L1006 160L1016 158"/><circle class="n thin" cx="1022" cy="132" r="15"/>
      <path class="n" d="M968 236H1036M974 236V228M1030 236V228"/><path d="M976 236H990V258H976ZM1002 236H1026V252H1002Z"/>${fine('M979 236V224M983 236V220M987 236V226M1008 236V226M1014 236V222M1020 236V228')}`)}
    <path class="n" d="M464 434L446 564H454L476 434M520 434L536 564H528L508 434M460 500H528V505H459"/>
    <rect x="806" y="434" width="112" height="126" rx="2"/><path class="n" d="M812 440H912V474H812ZM812 480H912V514H812ZM812 520H912V554H812ZM846 454H878V460H846ZM846 494H878V500H846ZM846 534H878V540H846Z"/>${hatch('M900 440H912V554H900Z')}
    <rect x="440" y="420" width="496" height="14" rx="2"/>${grain(444, 421, 480, 13, 3)}
    ${say('カチッ', `<ellipse cx="494" cy="416" rx="24" ry="5"/><path class="n" d="M492 412L472 344L520 292M496 412L476 345L523 295"/><circle cx="474" cy="344" r="5"/><path class="a" d="M508 288L532 300L548 334Q520 336 498 314Z"/><path d="M510 284L520 276L532 290L526 298Z"/>${fine('M514 296L534 326M508 304L524 328M526 344L522 360M540 344L542 360M512 338L502 352')}`)}
    ${item('desk', 'モニター', [820, 212], `
      <path class="n" d="M664 366L660 410M700 366L704 410"/><path d="M636 410H728L734 420H630Z"/>
      <rect x="560" y="208" width="246" height="160" rx="7"/><rect class="n thin" x="564" y="212" width="238" height="152" rx="5"/><rect class="a" x="570" y="218" width="226" height="134" rx="2"/>
      <rect x="570" y="218" width="226" height="12"/>${fine('M576 224h2M582 224h2M588 224h2M604 221h80v6h-80zM676 360h14')}
      <rect x="578" y="238" width="44" height="106"/><rect class="b" x="632" y="238" width="98" height="62"/><rect x="740" y="238" width="48" height="106"/><rect x="632" y="308" width="44" height="36"/><rect x="684" y="308" width="46" height="36"/>
      ${fine('M583 246h34M583 254h26M583 262h30M583 270h22M583 284h34M583 292h28M583 300h32M583 314h24M583 322h30M632 300L660 268L680 286L696 274L730 300M746 248h36v20h-36zM746 276h36M746 284h28M746 292h36M746 300h20M746 322h36v12h-36zM638 316h32M638 324h24M638 332h28M690 316h34M690 324h26')}<circle cx="716" cy="252" r="6"/>
      <path d="M598 402H722L730 418H590Z"/>${fine('M600 406H722M598 410H725M595 414H727M614 402L608 418M630 402L626 418M646 402L644 418M662 402V418M678 402L680 418M694 402L698 418M710 402L716 418')}
      <path d="M744 412C744 402 764 402 764 412V418H744Z"/>${fine('M754 405V411')}`)}
    <path class="b" d="M868 392H896V420H868Z"/><path class="n" d="M874 392L870 362M880 392V356M886 392L892 366"/><path d="M867 362L870 352L874 361ZM878 356L880 346L883 356ZM889 367L895 357L895 368Z"/>${fine('M868 400H896')}
    ${say('くるくる', `${hatch('M600 652H752L762 660H612Z')}<path class="n" d="M672 584V618M680 584V618M676 616L612 640M676 616L740 640M676 616L650 648M676 616L702 648M676 620L614 644M676 620L738 644"/><circle cx="612" cy="646" r="6"/><circle cx="740" cy="646" r="6"/><circle cx="650" cy="652" r="6"/><circle cx="702" cy="652" r="6"/>
      <path d="M668 540H684V572H668Z"/><path class="a" d="M620 470Q620 450 640 450H712Q732 450 732 470L726 536Q724 548 712 548H640Q628 548 626 536Z"/><path class="b" d="M612 566Q612 558 622 558H730Q740 558 740 566V574Q740 586 726 586H626Q612 586 612 574Z"/>
      ${fine('M628 472Q628 458 642 458H710Q724 458 724 472L719 532Q718 540 710 540H642Q634 540 633 532ZM640 470L646 530M658 466L661 532M676 465V533M694 466L691 532M712 470L706 530M618 572H734')}<path class="n" d="M612 562H600V528H594M740 562H752V528H758"/><path d="M584 522H606V529H584ZM746 522H768V529H746Z"/>`)}
    ${item('files', '本棚', [1078, 330], `
      ${hatch('M964 548H1070L1080 558H974Z')}<rect x="958" y="336" width="112" height="210" rx="2"/><rect x="953" y="328" width="122" height="9" rx="2"/><path class="n" d="M965 343H1063V404H965ZM965 410H1063V471H965ZM965 477H1063V539H965Z"/>
      ${range(6).map((i) => `<path class="${['a', '', 'b', 'a', '', 'b'][i]}" d="M${968 + i * 15.4} 350h15v54h-15Z"/>${fine(`M${971 + i * 15.4} 358h9v16h-9z`)}<circle cx="${975.5 + i * 15.4}" cy="392" r="3"/>`).join('')}
      ${range(4).map((i) => `<path class="${['b', '', 'a', ''][i]}" d="M${968 + i * 15.4} 417h15v54h-15Z"/>${fine(`M${971 + i * 15.4} 425h9v16h-9z`)}<circle cx="${975.5 + i * 15.4}" cy="459" r="3"/>`).join('')}<path d="M1032 471L1046 420L1058 424L1046 471Z"/>
      <rect class="a" x="970" y="492" width="88" height="47" rx="2"/><path d="M966 484H1062V494H966Z"/><path class="n" d="M1000 508H1028V518H1000Z"/>
      <path d="M976 328L978 312H1040L1042 328Z"/>${fine('M978 317H1040M977 322H1041')}`)}
    ${say('図面いっぱい', `${hatch('M196 562H296L306 572H208Z')}<path class="b" d="M206 460L196 374L212 372L224 460Z"/><path d="M232 460L236 352H252L254 460Z"/><path class="b" d="M262 460L282 384L298 388L284 460Z"/><ellipse cx="204" cy="373" rx="8" ry="3.5"/><ellipse cx="244" cy="352" rx="8" ry="3.5"/><ellipse cx="290" cy="386" rx="8" ry="3.5"/><circle class="n thin" cx="244" cy="352" r="1.6"/>
      <path class="a" d="M190 450H302L292 560H200Z"/><path d="M186 442H306V454H186Z"/>${fine(`${range(9).map((i) => `M${200 + i * 11.4} 454L${207 + i * 9.6} 560`).join('')}M193 480H299M196 508H296M198 536H294`)}`)}
    ${say('ボツ案', `<path d="M392 622L400 606L416 602L430 610L434 626L422 638L402 638Z"/>${fine('M400 606L410 618L416 602M410 618L430 610M410 618L422 638M410 618L392 622M402 638L410 626')}<path d="M440 594L448 584L460 586L464 598L454 604L442 602Z"/>${fine('M448 584L452 594L464 598M452 594L442 602')}`)}`;

  const contact = `${shell(tiles)}
    <path d="M420 576H780L834 664H366Z"/><path class="n" d="M430 582H770L818 658H382Z"/>${fine('M438 587H762L804 653H396Z')}${fine(range(24).map((i) => `M${376 + i * 19.5} 664l${-2 + i * 0.17} 8`).join(''))}
    ${item('door', '玄関ドア', [752, 108], `
      <rect x="456" y="90" width="288" height="430"/><path class="n" d="M462 96H738V520M462 96V520"/><rect class="n" x="472" y="106" width="256" height="414"/>${fine('M456 90L472 106M744 90L728 106')}
      <rect class="a" x="480" y="114" width="240" height="406"/>${hatch('M473 107H727V113H479V519H473Z')}
      <rect x="518" y="148" width="164" height="132" rx="2"/><rect class="b" x="526" y="156" width="148" height="116"/><path class="n" d="M598 156V272M602 156V272M526 212H674M526 216H674"/>
      ${fine('M534 204L570 164M534 194L560 164M612 204L648 164M534 264L570 224M612 264L648 224M618 264L654 224')}
      <path class="n" d="M518 306H594V396H518ZM606 306H682V396H606ZM518 410H594V494H518ZM606 410H682V494H606Z"/>${fine('M525 313H587V389H525ZM613 313H675V389H613ZM525 417H587V487H525ZM613 417H675V487H613ZM518 306L525 313M594 306L587 313M518 396L525 389M594 396L587 389M606 306L613 313M682 306L675 313M606 396L613 389M682 396L675 389')}
      <path d="M692 316H708V366H692Z"/><circle cx="700" cy="330" r="7"/><circle class="n thin" cx="700" cy="330" r="4"/><circle class="k" cx="700" cy="352" r="2"/><path class="n" d="M700 355V361"/>
      <path d="M482 156H488V184H482ZM482 440H488V468H482Z"/><path class="n" d="M480 508H720"/>`)}
    ${say('からっぽです', `${hatch('M226 388H388L398 398H236Z')}
      <path class="a" d="M220 290Q220 256 254 256H350Q384 256 384 290V386H220Z"/><path class="n" d="M220 316H384M226 290Q226 262 254 262H350Q378 262 378 290V310H226Z"/>
      <path d="M246 280H358V290H246Z"/>${hatch('M246 280H358V290H246Z')}${fine('M226 322H378V380H226ZM250 296H354M236 332V370M242 332V370M362 332V370M368 332V370')}
      <circle cx="302" cy="350" r="9"/><circle class="k" cx="302" cy="348" r="2"/><path class="n" d="M302 350V355"/><path class="b" d="M384 300H392V270H410V284H392"/>`)}
    ${say('るすです', `${hatch('M912 236L920 244V388H814L806 380H912Z')}<rect class="a" x="806" y="228" width="106" height="152" rx="11"/><rect class="n thin" x="811" y="233" width="96" height="142" rx="8"/><rect class="b" x="822" y="244" width="74" height="54" rx="3"/>
      ${fine('M826 262L840 248M826 270L848 248M832 292H886M830 308H888M830 312H888M830 316H888M830 320H888M830 324H888')}<circle class="k" cx="848" cy="268" r="2"/><circle class="k" cx="870" cy="268" r="2"/><path class="n" d="M852 279Q859 284 866 279"/>
      <circle cx="859" cy="351" r="14"/><circle class="n thin" cx="859" cy="351" r="10"/>${fine('M854 352L859 347L864 352M855 351V356H863V351')}`)}
    ${hatch('M904 534H1080L1092 544H916Z')}
    <rect x="900" y="428" width="176" height="106" rx="2"/><rect x="893" y="421" width="190" height="9" rx="2"/><path class="n" d="M908 438H984V526H908ZM992 438H1068V526H992Z"/>${fine(range(13).map((i) => `M912 ${445 + i * 6}H980M996 ${445 + i * 6}H1064`).join(''))}<circle cx="977" cy="482" r="3"/><circle cx="999" cy="482" r="3"/>
    ${say('いい香り', `<path class="n" d="M1010 388V336M1010 384C990 372 984 352 986 336M1010 380C1030 368 1036 350 1034 334"/>
      ${[[1010, 324, 14], [984, 324, 11], [1036, 322, 11]].map(([x, y, r]) => `<circle class="b" cx="${x}" cy="${y}" r="${r}"/>${fine(`M${x} ${y}m-3 0a3 3 0 1 1 6 1a6 6 0 1 1 -10 -3a8 8 0 0 1 12 -3M${x - r + 3} ${y + 4}a${r} ${r} 0 0 0 ${r} ${r - 6}`)}`).join('')}
      <path class="n" d="M1010 366C1002 366 996 360 996 352C1006 352 1010 358 1010 366M1010 372C1020 372 1026 366 1026 358C1016 358 1010 364 1010 372"/>
      <path class="a" d="M996 386H1024C1022 396 1034 402 1032 412Q1030 421 1024 421H996Q990 421 988 412C986 402 998 396 996 386Z"/>${fine('M995 390H1025M989 408H1031M989 412H1031')}${hatch('M1016 392C1018 398 1033 402 1031 412Q1029 420 1024 420H1012Q1020 408 1016 392Z')}`)}
    ${say('いってらっしゃい', [520, 612].map((x) => `<path class="a" d="M${x} 634C${x} 606 ${x + 26} 612 ${x + 32} 622C${x + 46} 632 ${x + 68} 628 ${x + 70} 646H${x}Z"/><path d="M${x - 2} 646H${x + 72}V653H${x - 2}Z"/>${slats(x - 2, 647, 74, 5, 5)}${fine(`M${x + 3} 632H${x + 14}M${x + 20} 618L${x + 28} 628M${x + 27} 617L${x + 23} 628M${x + 32} 623L${x + 36} 633M${x + 39} 627L${x + 32} 633M${x + 54} 632C${x + 52} 638 ${x + 54} 642 ${x + 54} 646M${x} 641H${x + 70}`)}`).join(''))}`;

  return {
    works: { art: living, frames: [[250, 64], [500, 64], [750, 64]], frameSize: [200, 125] },
    skills: { art: kitchen },
    profile: { art: profile },
    play: { art: play },
    studio: { art: studio },
    contact: { art: contact },
  };
})();
