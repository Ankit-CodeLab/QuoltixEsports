/* Quoltix – one-click tournament poster.
   Draws a 1080 x 1350 poster on a canvas from a tournament's own data (name, map, mode, date, prizes, entry fee…).
   Nothing is sent anywhere: it all happens in the browser. Used by Admin → Tournaments → Poster.
   The two small poster images are built in below.
   It also uses the Anton and Inter fonts that the site already loads. */
(function () {
  const W = 1080, H = 1350, O1 = '#FF6A00', O2 = '#FFC21A', INK = '#141414', SUB = '#3A3A3A';
  const ANTON = "Anton, Impact, 'Arial Narrow Bold', sans-serif", INTER = "Inter, system-ui, Arial, sans-serif";
  const DAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const imgCache = {};
  /* the two poster images are built in (small PNGs), so no extra files are needed */
  const IMG_Q = 'data:image/png;base64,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', IMG_HELMET = 'data:image/png;base64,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';

  const loadImg = src => imgCache[src] || (imgCache[src] = new Promise(res => {
    const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src;
  }));
  const parse = (d, t) => { const [y, m, dd] = d.split('-').map(Number), [h, mi] = (t || '00:00').split(':').map(Number); return new Date(y, m - 1, dd, h, mi); };
  const dayMon = d => d.getDate() + ' ' + MON[d.getMonth()];
  const clock = d => { const h = d.getHours(), m = d.getMinutes(); return ((h % 12) || 12) + ':' + String(m).padStart(2, '0') + ' ' + (h >= 12 ? 'PM' : 'AM'); };

  /* text with letter spacing, drawn letter by letter so it also works where ctx.letterSpacing is missing */
  function width(ctx, s, ls) { let w = 0; for (const ch of s) w += ctx.measureText(ch).width + ls; return Math.max(0, w - ls); }
  function text(ctx, s, x, y, o) {
    const ls = o.ls || 0; ctx.font = o.font; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    const w = width(ctx, s, ls); let cx = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
    ctx.fillStyle = o.fill || INK;
    for (const ch of s) { ctx.fillText(ch, cx, y); cx += ctx.measureText(ch).width + ls; }
    return w;
  }
  /* baseline that puts the capital letters exactly in the middle of cy */
  function mid(ctx, font, cy) { ctx.font = font; return cy + ctx.measureText('H').actualBoundingBoxAscent / 2; }
  function fit(ctx, s, fontOf, size, ls, max) { ctx.font = fontOf(size); while (size > 24 && width(ctx, s, ls) > max) { size -= 2; ctx.font = fontOf(size); } return size; }
  const hGrad = (ctx, x0, x1) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, O1); g.addColorStop(1, O2); return g; };
  const vGrad = (ctx, y0, y1) => { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, O2); g.addColorStop(1, O1); return g; };
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  /* slanted orange label with white text, like "WINNER" or "PRIZE POOL" */
  function pill(ctx, label, cx, cy, size, padX, padY) {
    const font = `400 ${size}px ${ANTON}`, ls = size * 0.1; ctx.font = font;
    const tw = width(ctx, label, ls), w = tw + padX * 2, h = size * 1.12 + padY * 2;
    ctx.save(); ctx.translate(cx, cy); ctx.transform(1, 0, Math.tan(-8 * Math.PI / 180), 1, 0, 0);
    ctx.shadowColor = 'rgba(0,0,0,.12)'; ctx.shadowOffsetY = 5; ctx.fillStyle = hGrad(ctx, -w / 2, w / 2); rr(ctx, -w / 2, -h / 2, w, h, 9); ctx.fill(); ctx.restore();
    text(ctx, label, cx, mid(ctx, font, cy), { font, ls, fill: '#fff', align: 'center' });
    return { w, h };
  }

  function drawBase(ctx, qImg, helmet, badge, bsz) {
    /* background */
    ctx.save(); ctx.translate(540, 607); ctx.scale(1, 700 / 900);
    const bg = ctx.createRadialGradient(0, 0, 0, 0, 0, 900); bg.addColorStop(0, '#FFFFFF'); bg.addColorStop(.55, '#F3F3F3'); bg.addColorStop(1, '#E0E0E0');
    ctx.fillStyle = bg; ctx.fillRect(-540, -607 * 900 / 700, W, H * 900 / 700); ctx.restore();
    const streak = (x, y) => { ctx.save(); ctx.translate(x + 700, y + 55); ctx.rotate(-28 * Math.PI / 180);
      const g = ctx.createLinearGradient(-700, 0, 700, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(-700, -55, 1400, 110); ctx.restore(); };
    streak(-300, 260); streak(150, 980);
    if (qImg) { ctx.save(); ctx.globalAlpha = .05; const bw = 760, bh = bw * qImg.height / qImg.width; ctx.drawImage(qImg, 540 - bw / 2, 675 - bh / 2, bw, bh); ctx.restore(); }

    /* top: helmet, logo, badge */
    if (helmet) { ctx.save(); ctx.translate(540, 26 + 75 * helmet.height / helmet.width); ctx.rotate(-6 * Math.PI / 180);
      ctx.shadowColor = 'rgba(255,106,0,.45)'; ctx.shadowOffsetX = 5; ctx.shadowOffsetY = 7; ctx.drawImage(helmet, -75, -75 * helmet.height / helmet.width, 150, 150 * helmet.height / helmet.width); ctx.restore(); }
    if (qImg) ctx.drawImage(qImg, 70, 56, 92, 92 * qImg.height / qImg.width);
    text(ctx, 'QUOLTIX', 180, 100, { font: `400 44px ${ANTON}`, ls: 3 });
    ctx.save(); ctx.fillStyle = vGrad(ctx, 106, 146); text(ctx, 'ESPORTS', 180, 144, { font: `400 44px ${ANTON}`, ls: 3, fill: ctx.fillStyle }); ctx.restore();
    ctx.font = `400 ${bsz}px ${ANTON}`; const bw = width(ctx, badge, 3) + 52, bx = W - 70 - bw;
    ctx.save(); ctx.translate(bx + bw / 2, 104); ctx.transform(1, 0, Math.tan(-8 * Math.PI / 180), 1, 0, 0);
    ctx.shadowColor = 'rgba(0,0,0,.12)'; ctx.shadowOffsetY = 6; ctx.fillStyle = hGrad(ctx, -bw / 2, bw / 2); rr(ctx, -bw / 2, -36, bw, 72, 10); ctx.fill(); ctx.restore();
    text(ctx, badge, bx + bw / 2, mid(ctx, `400 ${bsz}px ${ANTON}`, 104), { font: `400 ${bsz}px ${ANTON}`, ls: 3, fill: '#fff', align: 'center' });

  }


  async function render(t, opts) {
    opts = opts || {};
    try { await Promise.all([document.fonts.load(`190px Anton`), document.fonts.load(`800 24px Inter`), document.fonts.load(`900 24px Inter`), document.fonts.load(`700 24px Inter`)]); } catch (e) {}
    const [qImg, helmet] = await Promise.all([loadImg(opts.logo || IMG_Q), loadImg(opts.helmet || IMG_HELMET)]);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d');

    const start = parse(t.date, t.time), closes = t.regCloses ? parse(...t.regCloses.split(' ')) : start;
    const opens = t.regOpens ? parse(...t.regOpens.split(' ')) : null, locked = opens && opens > new Date();
    const solo = /solo/i.test(t.mode), duo = /duo/i.test(t.mode), unit = solo ? 'PLAYER' : duo ? 'TEAM' : 'SQUAD';
    const prizes = (t.prizes || []).filter(p => p > 0), n = Math.max(1, prizes.length);
    const noteLow = String(t.note || ''), bonus = /^5th place/i.test(noteLow) ? noteLow.replace(/^5th place:?\s*/i, '').toUpperCase() : '';
    const mapUp = String(t.map || '').toUpperCase(), nameUp = String(t.name || '').toUpperCase();
    const line1 = mapUp;
    const line2 = nameUp.startsWith(mapUp) ? nameUp.slice(mapUp.length).trim() : nameUp;
    const handle = '@' + ((typeof CONFIG !== 'undefined' && CONFIG.INSTAGRAM) || 'quoltix.esports');

    const badge = t.entryFee ? `ENTRY ${t.entryFee} INR / ${unit}` : 'FREE ENTRY', bsz = t.entryFee ? 30 : 34;
    drawBase(ctx, qImg, helmet, badge, bsz);

    /* title */
    text(ctx, 'PRESENTS', 540, 207, { font: `800 22px ${INTER}`, ls: 8, fill: SUB, align: 'center' });
    const s1 = fit(ctx, line1, s => `400 ${s}px ${ANTON}`, 190, 8, 940);
    text(ctx, line1, 540, 388 - (190 - s1) * 0.0, { font: `400 ${s1}px ${ANTON}`, ls: 8, align: 'center' });
    const s2 = fit(ctx, line2, s => `400 ${s}px ${ANTON}`, 74, 6, 940);
    ctx.save(); ctx.font = `400 ${s2}px ${ANTON}`; const g2 = vGrad(ctx, 405, 470); text(ctx, line2, 540, 468, { font: `400 ${s2}px ${ANTON}`, ls: 6, fill: g2, align: 'center' }); ctx.restore();

    /* prize pool */
    pill(ctx, 'PRIZE POOL', 540, 533, 30, 32, 9.5);
    const amount = `${t.prizePool || prizes.reduce((a, b) => a + b, 0)} INR`, af = `400 150px ${ANTON}`;
    text(ctx, amount, 545, 723, { font: af, ls: 4, fill: O1, align: 'center' });
    text(ctx, amount, 540, 716, { font: af, ls: 4, fill: INK, align: 'center' });

    /* prize tree */
    const cw = 940 / n, cxs = prizes.map((_, i) => 70 + cw * (i + .5)), names = ['WINNER', '2ND PLACE', '3RD PLACE', '4TH PLACE', '5TH PLACE'];
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineCap = 'butt'; ctx.beginPath();
    ctx.moveTo(540, 720); ctx.lineTo(540, 742);
    if (n > 1) { ctx.moveTo(cxs[0], 742); ctx.lineTo(cxs[n - 1], 742); } ctx.moveTo(cxs[0], 742);
    cxs.forEach(x => { ctx.moveTo(x, 742); ctx.lineTo(x, 778); });
    ctx.stroke();
    const ps = n >= 5 ? 18 : 22, vs = n >= 5 ? 42 : 52;
    prizes.forEach((p, i) => { pill(ctx, names[i], cxs[i], 799, ps, 19, 8.5); text(ctx, p + ' INR', cxs[i], 800 + 88, { font: `400 ${vs}px ${ANTON}`, ls: 2, align: 'center' }); });

    /* 5th place line */
    let y = 908;
    if (bonus) {
      ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.85)'; rr(ctx, 71, y + 1, 938, 52, 12); ctx.fill(); ctx.setLineDash([9, 7]); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
      ctx.font = `800 26px ${INTER}`; const a = '5TH PLACE: ', wa = width(ctx, a, 3), wb = width(ctx, bonus, 3), x0 = 540 - (wa + wb) / 2;
      text(ctx, a, x0, y + 37, { font: `900 26px ${INTER}`, ls: 3, fill: O1 }); text(ctx, bonus, x0 + wa + 3, y + 37, { font: `800 26px ${INTER}`, ls: 3 });
      y += 54 + 24;
    } else y += 22;

    /* info boxes */
    const matches = Number(t.matches) || 1, slotWord = solo ? 'PLAYERS' : duo ? 'TEAMS' : 'SQUADS';
    const room = new Date(start.getTime() - 15 * 60000);
    const boxes = [['DATE', dayMon(start), DAYS[start.getDay()] + ' \u00B7 ' + start.getFullYear()], ['TIME', clock(start), 'ROOM AT ' + clock(room).replace(/ (AM|PM)$/, '')],
      ['MODE', String(t.mode).toUpperCase(), `${String(t.perspective || 'TPP').toUpperCase()} \u00B7 ${mapUp}`], ['SLOTS', `${t.slots} ${slotWord}`, matches + (matches > 1 ? ' MATCHES' : ' MATCH')]];
    const bwid = (940 - 16 * 3) / 4;
    boxes.forEach((b, i) => {
      const x = 70 + i * (bwid + 16), by = y;
      ctx.save(); ctx.fillStyle = O1; rr(ctx, x + 5, by + 5, bwid, 112, 12); ctx.fill(); ctx.restore();
      ctx.save(); ctx.fillStyle = '#fff'; rr(ctx, x, by, bwid, 112, 12); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
      text(ctx, b[0], x + bwid / 2, by + 34, { font: `800 18px ${INTER}`, ls: 3, fill: O1, align: 'center' });
      const vf = fit(ctx, b[1], s => `400 ${s}px ${ANTON}`, 36, 1.5, bwid - 18);
      text(ctx, b[1], x + bwid / 2, by + 74, { font: `400 ${vf}px ${ANTON}`, ls: 1.5, align: 'center' });
      const sf = fit(ctx, b[2], s => `700 ${s}px ${INTER}`, 17, 1, bwid - 16);
      text(ctx, b[2], x + bwid / 2, by + 98, { font: `700 ${sf}px ${INTER}`, ls: 1, fill: SUB, align: 'center' });
    });
    y += 112 + 43;

    /* closing time */
    const k = locked ? 'REGISTRATION OPENS ' : 'REGISTRATION CLOSES ', v = locked ? dayMon(opens) + ' \u00B7 ' + clock(opens) : dayMon(closes) + ' \u00B7 ' + clock(closes);
    ctx.font = `800 24px ${INTER}`; const wk = width(ctx, k, 3), wv = width(ctx, v, 3), xk = 540 - (wk + wv) / 2;
    text(ctx, k, xk, y, { font: `800 24px ${INTER}`, ls: 3 }); text(ctx, v, xk + wk + 3, y, { font: `900 24px ${INTER}`, ls: 3, fill: O1 });

    /* bottom bar + handle */
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.12)'; ctx.shadowOffsetY = 7; ctx.fillStyle = hGrad(ctx, 70, 1010); rr(ctx, 70, 1194, 940, 68, 14); ctx.fill(); ctx.restore();
    const cta = locked ? 'REGISTRATION OPENS SOON \u00B7 LINK IN BIO' : 'REGISTER NOW \u00B7 LINK IN BIO';
    const cs = fit(ctx, cta, s => `900 ${s}px ${INTER}`, 32, 2, 900);
    text(ctx, cta, 540, mid(ctx, `900 ${cs}px ${INTER}`, 1194 + 34), { font: `900 ${cs}px ${INTER}`, ls: 2, fill: '#fff', align: 'center' });
    text(ctx, handle, 540, 1304, { font: `800 24px ${INTER}`, ls: 1, align: 'center' });
    return cv;
  }

  /* ---- result posters (green / lime look): winners list and MVP ---- */
  const G1 = '#1FA34A', G2 = '#BEF03A', GD = '#1B9A3E', BG = '#F2F2F2';
  async function resultBase(t, qImg, tagTop) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d');
    ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
    if (qImg) { ctx.save(); ctx.globalAlpha = .06; const bw = 900, bh = bw * qImg.height / qImg.width; ctx.drawImage(qImg, 620, 560 - bh / 2 + 60, bw, bh); ctx.restore(); }
    const bar = ctx.createLinearGradient(0, 0, W, 0); bar.addColorStop(0, G1); bar.addColorStop(1, G2); ctx.fillStyle = bar; ctx.fillRect(0, 0, W, 16);
    if (qImg) ctx.drawImage(qImg, 72, 72, 72, 72 * qImg.height / qImg.width);
    text(ctx, 'QUOLTIX', 162, 105, { font: `400 33px ${ANTON}`, ls: 1 }); text(ctx, 'ESPORTS', 162, 141, { font: `400 33px ${ANTON}`, ls: 1 });
    const paid = Number(t.entryFee) > 0, start = parse(t.date, t.time);
    const tag = `${paid ? 'PAID' : 'FREE'} ${String(t.name || '').toUpperCase()} - ${dayMon(start)} ${start.getFullYear()}`, tf = `400 37px ${ANTON}`;
    ctx.font = tf; const tw = width(ctx, tag, .5), pw = tw + 62, cy = tagTop + 34.5;
    ctx.save(); ctx.translate(68 + pw / 2, cy); ctx.transform(1, 0, Math.tan(-8 * Math.PI / 180), 1, 0, 0);
    const g = ctx.createLinearGradient(-pw / 2, 0, pw / 2, 0); g.addColorStop(0, G1); g.addColorStop(1, G2); ctx.fillStyle = g; rr(ctx, -pw / 2, -34.5, pw, 69, 12); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(98, mid(ctx, tf, cy)); ctx.transform(1, 0, Math.tan(-10 * Math.PI / 180), 1, 0, 0); text(ctx, tag, 0, 0, { font: tf, ls: .5 }); ctx.restore();
    return { cv, ctx };
  }
  const box = (ctx, x, y, w, h, dark) => {
    ctx.save(); ctx.fillStyle = G1; rr(ctx, x + 10, y + 10, w, h, 22); ctx.fill(); ctx.restore();
    ctx.save(); rr(ctx, x, y, w, h, 22); ctx.fillStyle = dark ? '#141414' : '#fff'; ctx.fill(); if (!dark) { ctx.lineWidth = 3; ctx.strokeStyle = '#141414'; ctx.stroke(); } ctx.restore();
  };

  async function renderWinners(t, winners, opts) {
    opts = opts || {};
    try { await Promise.all([document.fonts.load(`110px Anton`), document.fonts.load(`700 26px Inter`)]); } catch (e) {}
    const qImg = await loadImg(opts.logo || IMG_Q);
    const { cv, ctx } = await resultBase(t, qImg, 177);
    const list = (winners || []).slice().sort((a, b) => a.place - b.place).slice(0, 5), bonus = /^5th place/i.test(String(t.note || ''));
    const ts = fit(ctx, 'MATCH COMPLETED', s => `400 ${s}px ${ANTON}`, 118, 2, 936);
    text(ctx, 'MATCH COMPLETED', 72, 372, { font: `400 ${ts}px ${ANTON}`, ls: 2 });
    text(ctx, 'WINNERS', 72, 453, { font: `400 54px ${ANTON}`, ls: 1, fill: GD });
    const ord = ['', '1ST', '2ND', '3RD', '4TH', '5TH'];
    let y = 482;
    /* fewer winners -> bigger boxes: the list always fills the page down to the same bottom edge */
    const GAP = 20, BOTTOM = 1286, FW = 180 / 136, weight = list.reduce((a, w) => a + (w.place === 1 ? FW : 1), 0) || 1;
    const unit = (BOTTOM - y - GAP * Math.max(0, list.length - 1)) / weight, hOther = Math.min(205, unit), hFirst = Math.min(255, FW * unit);
    list.forEach(w => {
      const first = w.place === 1, h = Math.round(first ? hFirst : hOther), x = 72, wd = 936, cy = y + h / 2, k = first ? Math.min(1.3, h / 180) : Math.min(1.05, .85 * h / 136);
      box(ctx, x, y, wd, h, first);
      text(ctx, ord[w.place] || w.place + 'TH', x + 32, mid(ctx, `400 ${Math.round(66 * k)}px ${ANTON}`, cy), { font: `400 ${Math.round(66 * k)}px ${ANTON}`, fill: first ? G2 : GD });
      const prize = (t.prizes || [])[w.place - 1] ? '\u20B9' + t.prizes[w.place - 1] : '';
      let pw = 0;
      if (prize) { const pf = `400 ${Math.round(66 * k)}px ${ANTON}`; ctx.font = pf; pw = width(ctx, prize, 1) + 20; text(ctx, prize, x + wd - 36, mid(ctx, pf, cy), { font: pf, ls: 1, fill: first ? '#fff' : INK, align: 'right' }); }
      else if (w.place === 5 && bonus) { pw = 210; text(ctx, 'FREE SLOT', x + wd - 36, cy - 4, { font: `400 40px ${ANTON}`, ls: 1, fill: GD, align: 'right' }); text(ctx, 'NEXT PAID MATCH', x + wd - 36, cy + 34, { font: `400 27px ${ANTON}`, ls: 1, align: 'right' }); }
      const tx = x + 179, mw = wd - 179 - 36 - pw - 24, team = String(w.teamName || '').toUpperCase(), ns = fit(ctx, team, s => `400 ${s}px ${ANTON}`, Math.round(52 * k), 1.5, mw);
      const lines = []; const pl = (w.players || []).filter(Boolean).join(' / '); if (pl) lines.push(pl);
      if (w.finishes !== '' && w.finishes !== undefined && w.finishes !== null) lines.push(w.finishes + (Number(w.finishes) === 1 ? ' finish' : ' finishes'));
      const nb = lines.length === 2 ? cy - 10 * k : lines.length === 1 ? cy - 6 * k : cy + ns * .43;
      text(ctx, team, tx, nb, { font: `400 ${ns}px ${ANTON}`, ls: 1.5, fill: first ? '#fff' : INK });
      lines.forEach((ln, i) => {
        const f = `700 ${Math.round(26 * k)}px ${INTER}`, sz = fit(ctx, ln, s => `700 ${s}px ${INTER}`, Math.round(26 * k), 0, mw);
        text(ctx, ln, tx, nb + (lines.length === 2 ? 32 + i * 31 : 34) * k, { font: `700 ${sz}px ${INTER}`, fill: first ? '#D6D6D6' : '#444' });
      });
      y += h + GAP;
    });
    return cv;
  }

  async function renderMvp(t, mvp, opts) {
    opts = opts || {};
    try { await Promise.all([document.fonts.load(`110px Anton`), document.fonts.load(`700 26px Inter`)]); } catch (e) {}
    const qImg = await loadImg(opts.logo || IMG_Q);
    const { cv, ctx } = await resultBase(t, qImg, 203);
    text(ctx, 'MVP', 72, 500, { font: `400 214px ${ANTON}`, ls: 4 });
    box(ctx, 72, 571, 936, 621, true);
    const ign = String(mvp.player || '').toUpperCase(), is = fit(ctx, ign, s => `400 ${s}px ${ANTON}`, 104, 2, 840);
    text(ctx, ign, 540, 727, { font: `400 ${is}px ${ANTON}`, ls: 2, fill: '#fff', align: 'center' });
    text(ctx, String(mvp.teamName || '').toUpperCase(), 540, 813, { font: `400 42px ${ANTON}`, ls: 2, fill: '#D6D6D6', align: 'center' });
    const has = mvp.finishes !== '' && mvp.finishes !== undefined && mvp.finishes !== null;
    if (has) {
      text(ctx, String(mvp.finishes), 540, 1028, { font: `400 190px ${ANTON}`, fill: G2, align: 'center' });
      text(ctx, Number(mvp.finishes) === 1 ? 'FINISH' : 'FINISHES', 540, 1122, { font: `400 43px ${ANTON}`, ls: 1, fill: '#fff', align: 'center' });
    }
    return cv;
  }

  /* one team's poster (any of the top 5): big place, team name, players (admin only), prize and finishes */
  async function renderTeam(t, w, opts) {
    opts = opts || {};
    try { await Promise.all([document.fonts.load(`110px Anton`), document.fonts.load(`700 26px Inter`)]); } catch (e) {}
    const qImg = await loadImg(opts.logo || IMG_Q);
    const { cv, ctx } = await resultBase(t, qImg, 203);
    const place = Number(w.place), ord = ['', '1ST', '2ND', '3RD', '4TH', '5TH'], title = place === 1 ? 'WINNER' : (ord[place] || place + 'TH') + ' PLACE';
    const ts = fit(ctx, title, s => `400 ${s}px ${ANTON}`, 214, 4, 936);
    text(ctx, title, 72, 500, { font: `400 ${ts}px ${ANTON}`, ls: 4 });
    box(ctx, 72, 571, 936, 621, true);
    const team = String(w.teamName || '').toUpperCase(), tsz = fit(ctx, team, s => `400 ${s}px ${ANTON}`, 104, 2, 840);
    text(ctx, team, 540, 727, { font: `400 ${tsz}px ${ANTON}`, ls: 2, fill: '#fff', align: 'center' });
    const pl = (w.players || []).filter(Boolean).join(' / ');
    if (pl) { const ps = fit(ctx, pl, s => `700 ${s}px ${INTER}`, 34, 0, 840); text(ctx, pl, 540, 790, { font: `700 ${ps}px ${INTER}`, fill: '#D6D6D6', align: 'center' }); }
    const prize = (t.prizes || [])[place - 1], free = !prize && place === 5 && /^5th place/i.test(String(t.note || ''));
    if (prize) {
      text(ctx, '\u20B9' + prize, 540, 985, { font: `400 190px ${ANTON}`, fill: G2, align: 'center' });
      text(ctx, 'PRIZE', 540, 1050, { font: `400 43px ${ANTON}`, ls: 3, fill: '#fff', align: 'center' });
    } else if (free) {
      text(ctx, 'FREE SLOT', 540, 975, { font: `400 130px ${ANTON}`, ls: 2, fill: G2, align: 'center' });
      text(ctx, 'IN THE NEXT PAID MATCH', 540, 1045, { font: `400 43px ${ANTON}`, ls: 3, fill: '#fff', align: 'center' });
    }
    const f = w.finishes;
    if (f !== '' && f !== undefined && f !== null) text(ctx, f + (Number(f) === 1 ? ' FINISH' : ' FINISHES'), 540, 1140, { font: `400 46px ${ANTON}`, ls: 3, fill: G2, align: 'center' });
    return cv;
  }

  window.QXPoster = { render, renderWinners, renderMvp, renderTeam, fileName: (t, kind) => `Quoltix_${kind === 'winners' ? 'Winners_' : kind === 'mvp' ? 'MVP_' : /^team/.test(kind || '') ? 'Place' + String(kind).split(':')[1] + '_' : ''}${String(t.map).replace(/\W+/g, '')}_${String(t.mode).replace(/\W+/g, '')}_${t.date.slice(8, 10)}${MON[Number(t.date.slice(5, 7)) - 1]}.png` };
})();
