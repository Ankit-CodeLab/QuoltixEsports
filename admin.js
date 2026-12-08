/* ================= Quoltix admin panel (open the site at #admin) ================= */
(() => {
  const view = $('#adminView'), body = $('#mgBody'), msg = $('#mgMsg');
  const S = { key: '', data: null, tab: 'tournaments', sel: '', booted: false };
  const MAPS_STATUS = ['open', 'closed', 'completed', 'hidden'];

  /* ---------- demo data (only when API_URL is empty) ---------- */
  if (DEMO_MODE) {
    const teams = ['Alpha Squad', 'Night Owls', 'Red Vipers', 'Storm Riders', 'Ghost Unit', 'Iron Wolves', 'Blaze Gang',
      'Silent Kills', 'Rush Mode', 'Zero Gravity', 'Dark Knights', 'Thunder Five', 'Lone Wolves'];
    const mk = (tid, i, status, utr) => ({
      tournamentId: tid, slot: i + 1, teamName: teams[i] + ' (example)', captainName: 'Captain ' + (i + 1),
      captainWhatsApp: '98' + String(10000000 + i * 734521).slice(0, 8), captainInstagram: teams[i].toLowerCase().replace(/ /g, '.'),
      p1Ign: 'Cap' + i, p1Uid: '51' + (1000000 + i * 37), p2Ign: 'Ace' + i, p2Uid: '52' + (1000000 + i * 41),
      p3Ign: 'Snipe' + i, p3Uid: '53' + (1000000 + i * 43), p4Ign: 'Rush' + i, p4Uid: '54' + (1000000 + i * 47),
      subIgn: '', subUid: '', utr: utr || '', status, timestamp: '2026-12-01 1' + (i % 10) + ':2' + i % 6
    });
    const solo = (i, status, utr) => ({ ...mk('livik-1312', i, status, utr), teamName: 'Player' + (i + 1) + '_ex', captainName: 'Player' + (i + 1) + '_ex',
      p1Ign: 'Player' + (i + 1) + '_ex', p2Ign: '', p2Uid: '', p3Ign: '', p3Uid: '', p4Ign: '', p4Uid: '' });
    DEMO.registrations = [0, 1, 2, 3, 4].map(i => solo(i, 'registered', '4' + String(51234567890 + i * 1111)))
      .concat([5, 6].map(i => solo(i, 'pending', '4' + String(51234567890 + i * 1111))))
      .concat([0, 1, 2, 3, 4, 5].map(i => mk('erangel-demo', i, 'registered', '4' + String(31234567890 + i * 1111))))
      .concat([6, 7].map(i => mk('erangel-demo', i, 'pending', '4' + String(31234567890 + i * 1111))))
      .concat([mk('erangel-demo', 8, 'rejected', '400000000000'), mk('erangel-demo', 9, 'expired', '431234577999')]);
    DEMO.allPosts = DEMO.posts.map((p, i) => ({ ...p, id: 'demo' + i, approved: true, timestamp: '2026-11-30 2' + i + ':10' }))
      .concat([{ id: 'demo9', type: 'player', name: 'Zed_OP', roles: 'IGL', level: 'Crown', timing: '7–10 PM', language: 'Hindi',
        device: 'Poco F5', instagram: 'zed.op', message: 'Calm IGL, 2 years scrims experience. Looking for a regular squad.', approved: false, timestamp: '2026-12-01 16:40' }]);
    DEMO.allTournaments = DEMO.tournaments;
  }

  async function call(op, extra = {}) {
    if (DEMO_MODE) {
      await new Promise(r => setTimeout(r, 900));
      const r = demoCall(op, extra);
      if (r.ok && op !== 'login' && op !== 'data') r.data = demoCall('data');
      return r;
    }
    const r = await fetch(CONFIG.API_URL, { method: 'POST', body: JSON.stringify({ action: 'admin', key: S.key, op, ...extra }) });
    return r.json();
  }

  function demoCall(op, x) {
    if (S.key !== 'demo' && op !== 'login') return { ok: false, auth: true, error: 'Wrong password.' };
    if (op === 'login') return x.key === 'demo' ? { ok: true } : { ok: false, auth: true, error: 'Wrong password. In demo mode the password is: demo' };
    if (op === 'data') {
      DEMO.allTournaments.forEach(t => t.filled = DEMO.registrations.filter(r => r.tournamentId === t.id && r.status !== 'rejected' && r.status !== 'expired').length);
      return { ok: true, tournaments: DEMO.allTournaments.slice().sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)),
        registrations: DEMO.registrations.map((r, i) => ({ ...r, row: i + 2 })),
        posts: DEMO.allPosts.map((p, i) => ({ ...p, row: i + 2 })).reverse() };
    }
    if (op === 'saveTournament') {
      const t = x.t, p = [t.prize1, t.prize2, t.prize3].map(v => Math.max(0, Number(v) || 0));
      const rec = { ...t, entryFee: Number(t.entryFee) || 0, prizes: p, prizePool: p[0] + p[1] + p[2], slots: Number(t.slots), matches: Number(t.matches) || 1 };
      const i = DEMO.allTournaments.findIndex(a => a.id === t.id);
      if (i >= 0) DEMO.allTournaments[i] = { ...DEMO.allTournaments[i], ...rec };
      else { rec.id = t.map.toLowerCase() + '-' + t.date.slice(8, 10) + t.date.slice(5, 7) + '-' + Date.now() % 1000; rec.filled = 0; DEMO.allTournaments.push(rec); }
      return { ok: true };
    }
    if (op === 'regStatus') { DEMO.registrations[x.row - 2].status = x.status; return { ok: true }; }
    if (op === 'postApprove') { DEMO.allPosts[x.row - 2].approved = x.approved; return { ok: true }; }
    if (op === 'postDelete') { DEMO.allPosts.splice(x.row - 2, 1); return { ok: true }; }
    return { ok: false, error: 'Unknown' };
  }

  /* ---------- routing ---------- */
  function route() {
    const on = location.hash === '#admin';
    document.body.classList.toggle('admin-mode', on);
    view.hidden = !on;
    if (on) boot();
    else if (S.booted) { loadTournaments(); loadPosts(); }
  }
  window.addEventListener('hashchange', route);

  function boot() {
    S.booted = true;
    $('#mgHint').textContent = DEMO_MODE ? 'Demo mode: example data, nothing is saved. Password: demo' : '';
    try { S.key = sessionStorage.getItem('qx_admin') || ''; } catch (e) { S.key = ''; }
    if (S.key) refresh(true); else showLogin();
  }

  function showLogin(err = '') {
    $('#mgLogin').hidden = false; $('#mgPanel').hidden = true; $('#mgLogout').hidden = true;
    $('#mgLoginErr').textContent = err;
  }

  $('#mgLogin').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = e.target.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Checking…';
    const key = $('#mgPass').value;
    try {
      S.key = key;
      busy('Logging in…');
      const r = await call('login', { key });
      unbusy();
      if (!r.ok) { S.key = ''; showLogin(r.error); }
      else { try { sessionStorage.setItem('qx_admin', key); } catch (e) {} $('#mgPass').value = ''; await refresh(true); }
    } catch (err) { unbusy(); showLogin('Network error. Check your internet.'); }
    btn.disabled = false; btn.textContent = 'Log in';
  });

  $('#mgLogout').addEventListener('click', () => {
    S.key = ''; S.data = null; try { sessionStorage.removeItem('qx_admin'); } catch (e) {}
    showLogin();
  });

  async function refresh(show) {
    if (show) busy('Loading data…');
    try {
      const r = await call('data');
      if (show) unbusy();
      if (!r.ok) { if (r.auth) { S.key = ''; try { sessionStorage.removeItem('qx_admin'); } catch (e) {} } showLogin(r.error); return; }
      S.data = r;
      $('#mgLogin').hidden = true; $('#mgPanel').hidden = false; $('#mgLogout').hidden = false;
      if (!S.sel || !r.tournaments.some(t => t.id === S.sel)) S.sel = r.tournaments[0]?.id || '';
      render();
    } catch (e) { unbusy(); flash('Could not load data. Check your internet and refresh.', true); }
  }

  function flash(text, bad = false) {
    msg.textContent = text; msg.classList.toggle('bad', bad);
    clearTimeout(flash.t); flash.t = setTimeout(() => msg.textContent = '', 4000);
  }

  /* ---------- tabs ---------- */
  document.querySelectorAll('.mg-tab').forEach(b => b.addEventListener('click', () => { S.tab = b.dataset.tab; render(); }));

  function render() {
    const d = S.data;
    document.querySelectorAll('.mg-tab').forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab));
    const pend = d.registrations.filter(r => r.status === 'pending').length;
    const unapproved = d.posts.filter(p => !p.approved).length;
    $('#cntPending').textContent = pend || '';
    $('#cntPosts').textContent = unapproved || '';
    body.innerHTML = S.tab === 'tournaments' ? viewTournaments(d) : S.tab === 'regs' ? viewRegs(d) : viewPosts(d);
  }

  /* ---------- tournaments ---------- */
  function viewTournaments(d) {
    const cards = d.tournaments.map(t => {
      const start = toDate(t.date, t.time);
      const pend = d.registrations.filter(r => r.tournamentId === t.id && r.status === 'pending').length;
      return `<div class="mg-card">
        <div class="mg-row"><h4>${esc(t.name)}</h4><span class="st ${esc(t.status)}">${esc(t.status)}</span></div>
        <div class="mg-meta">
          <span><b>${fmtDay(start)}</b> · ${fmtTime(start)}</span><span>${esc(t.map)} · ${esc(t.mode)} ${esc(t.perspective)}</span>
          <span>Entry <b>${t.entryFee ? inr(t.entryFee) : 'Free'}</b></span><span>Prize <b>${inr(t.prizePool)}</b></span>
          <span>Teams <b>${t.filled} / ${t.slots}</b>${pend ? ` · <b style="color:#B54800">${pend} pending</b>` : ''}</span>
        </div>
        <div class="mg-btns">
          <button class="mini" data-act="editT" data-id="${esc(t.id)}">Edit</button>
          <button class="mini" data-act="openRegs" data-id="${esc(t.id)}">Registrations →</button>
          <label class="sr" style="flex-direction:row;align-items:center;gap:6px">Status
            <select class="mini-sel" data-act="statusT" data-id="${esc(t.id)}" style="width:auto;padding:6px 8px;font-size:14px">
              ${MAPS_STATUS.map(s => `<option ${s === t.status ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
        </div>
      </div>`;
    }).join('');
    return `<div class="mg-bar"><h3>TOURNAMENTS</h3><button class="btn grad sm" data-act="newT">+ New tournament</button></div>
      <div class="mg-list">${cards || '<div class="empty">No tournaments yet. Create your first one.</div>'}</div>`;
  }

  const tDlg = $('#tDlg'), tForm = $('#tForm');
  function openEditor(t) {
    tForm.reset(); $('#tErr').textContent = '';
    $('#tDlgTitle').textContent = t ? 'Edit tournament' : 'New tournament';
    const today = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
    const v = t ? { ...t, matchCount: t.matches, prize1: t.prizes[0], prize2: t.prizes[1], prize3: t.prizes[2], cDate: (t.regCloses || '').slice(0, 10), cTime: (t.regCloses || '').slice(11, 16) }
      : { id: '', name: '', map: 'Livik', mode: 'Squad', perspective: 'TPP', date: today, time: '17:00', cDate: today, cTime: '15:00',
          slots: 13, matchCount: 1, entryFee: 0, prize1: 150, prize2: 100, prize3: 50, note: '', status: 'open' };
    ['id', 'name', 'map', 'mode', 'perspective', 'date', 'time', 'cDate', 'cTime', 'slots', 'matchCount', 'entryFee', 'prize1', 'prize2', 'prize3', 'note', 'status']
      .forEach(k => { if (tForm.elements[k]) tForm.elements[k].value = v[k] ?? ''; });
    updatePool();
    tDlg.showModal();
  }
  function updatePool() {
    const s = ['prize1', 'prize2', 'prize3'].reduce((a, k) => a + (Number(tForm.elements[k].value) || 0), 0);
    $('#tfPool').textContent = inr(s);
  }
  tForm.addEventListener('input', e => { if (/^prize/.test(e.target.name)) updatePool(); });
  tForm.addEventListener('submit', async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(tForm));
    if (!f.name.trim()) return $('#tErr').textContent = 'Enter a tournament name.';
    if (!f.date || !f.time) return $('#tErr').textContent = 'Choose the match date and time.';
    if (!f.cDate || !f.cTime) return $('#tErr').textContent = 'Choose when registration closes.';
    if (toDate(f.cDate, f.cTime) > toDate(f.date, f.time)) return $('#tErr').textContent = 'Registration must close before the match starts.';
    if ((Number(f.slots) || 0) < 2) return $('#tErr').textContent = 'Slots must be at least 2.';
    f.regCloses = f.cDate + ' ' + f.cTime; f.matches = f.matchCount; delete f.cDate; delete f.cTime; delete f.matchCount;
    const btn = tForm.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Saving…';
    busy(f.id ? 'Updating tournament…' : 'Creating tournament…');
    try {
      const r = await call('saveTournament', { t: f });
      if (r.ok) { if (r.data) { S.data = r.data; render(); } else await refresh(); unbusy(); tDlg.close(); flash(f.id ? 'Tournament updated.' : 'Tournament created. It is now on the website.'); }
      else { unbusy(); $('#tErr').textContent = r.error; }
    } catch (err) { unbusy(); $('#tErr').textContent = 'Network error. Try again.'; }
    btn.disabled = false; btn.textContent = 'Save tournament';
  });

  /* ---------- registrations ---------- */
  const off = r => r.status === 'rejected' || r.status === 'expired' ? 1 : 0;
  function viewRegs(d) {
    if (!d.tournaments.length) return '<div class="empty">Create a tournament first.</div>';
    const t = d.tournaments.find(x => x.id === S.sel) || d.tournaments[0];
    const regs = d.registrations.filter(r => r.tournamentId === t.id)
      .sort((a, b) => off(a) - off(b) || a.slot - b.slot);
    const n = s => regs.filter(r => r.status === s).length;
    const gone = n('rejected') + n('expired');
    const cards = regs.map(r => {
      const players = [1, 2, 3, 4].filter(i => r['p' + i + 'Ign']).map(i => `<span>${t.mode === 'Solo' ? 'Player' : 'P' + i}: <b>${esc(r['p' + i + 'Ign'])}</b> <span class="mono">${esc(r['p' + i + 'Uid'])}</span></span>`)
        .concat(r.subIgn ? [`<span>Sub: <b>${esc(r.subIgn)}</b> <span class="mono">${esc(r.subUid)}</span></span>`] : []).join('');
      const btns = r.status === 'pending'
        ? `<button class="mini go" data-act="reg" data-st="registered" data-row="${r.row}">✓ Confirm payment</button><button class="mini no" data-act="reg" data-st="rejected" data-row="${r.row}" data-confirm>Reject</button>`
        : r.status === 'registered'
          ? `<button class="mini no" data-act="reg" data-st="rejected" data-row="${r.row}" data-confirm>Reject / remove</button>`
          : r.utr
            ? `<button class="mini go" data-act="reg" data-st="registered" data-row="${r.row}">✓ Payment found – confirm</button>`
            : `<button class="mini" data-act="reg" data-st="registered" data-row="${r.row}">Restore</button>`;
      return `<div class="mg-card">
        <div class="mg-row"><h4>#${r.slot} ${esc(r.teamName)}</h4><span class="st ${esc(r.status)}">${esc(r.status)}</span></div>
        ${r.status === 'expired' ? '<div class="mg-meta" style="color:#B54800"><b>Not verified within the hold time – slot released.</b></div>' : ''}
        <div class="mg-meta">
          ${t.mode === 'Solo' ? '' : `<span>Captain <b>${esc(r.captainName)}</b></span>`}
          <span>WhatsApp <b class="mono">${esc(r.captainWhatsApp)}</b> <button class="mini" style="padding:2px 8px" data-act="copy" data-text="${esc(r.captainWhatsApp)}">Copy</button></span>
          ${r.captainInstagram ? `<span>IG <b>@${esc(r.captainInstagram)}</b></span>` : ''}
          ${r.utr ? `<span>UTR <b class="mono">${esc(r.utr)}</b></span>` : ''}
        </div>
        <div class="pl">${players}</div>
        <div class="mg-btns">${btns}</div>
      </div>`;
    }).join('');
    return `<div class="mg-bar">
        <select class="mg-sel" data-act="selT" aria-label="Tournament">${d.tournaments.map(x => `<option value="${esc(x.id)}" ${x.id === t.id ? 'selected' : ''}>${esc(x.name)} – ${fmtDay(toDate(x.date, x.time))}</option>`).join('')}</select>
        <div class="mg-btns">
          <button class="mini" data-act="copyWA">Copy WhatsApp numbers</button>
          <button class="mini" data-act="copySlots">Copy slot list</button>
        </div>
      </div>
      <div class="stats" style="margin-bottom:16px">
        <div class="stat"><b>${n('registered')}</b>Confirmed</div>
        <div class="stat"><b>${n('pending')}</b>Pending payment</div>
        <div class="stat"><b>${t.slots - n('registered') - n('pending')}</b>Slots left</div>
        <div class="stat"><b>${gone}</b>Rejected / expired</div>
      </div>
      <div class="mg-list">${cards || '<div class="empty">No registrations yet.</div>'}</div>`;
  }

  /* ---------- posts ---------- */
  function viewPosts(d) {
    const card = p => `<div class="mg-card">
      <div class="mg-row"><h4>${esc(p.name)}</h4><span class="st ${p.approved ? 'open' : 'pending'}">${p.approved ? 'live' : 'waiting'}</span></div>
      <div class="mg-meta"><span><b>${p.type === 'team' ? 'Team needs player' : 'Player looking for team'}</b></span>
        ${p.roles ? `<span>${esc(p.roles)}</span>` : ''}${p.level ? `<span>${esc(p.level)}</span>` : ''}
        <span>IG <b>@${esc(p.instagram)}</b></span><span>${esc(p.timestamp || '')}</span></div>
      ${p.message ? `<p style="font-size:14px;color:var(--sub)">${esc(p.message)}</p>` : ''}
      <div class="mg-btns">
        ${p.approved
          ? `<button class="mini" data-act="post" data-ap="0" data-row="${p.row}" data-id="${esc(p.id)}">Hide from site</button>`
          : `<button class="mini go" data-act="post" data-ap="1" data-row="${p.row}" data-id="${esc(p.id)}">✓ Approve</button>`}
        <button class="mini no" data-act="delPost" data-row="${p.row}" data-id="${esc(p.id)}" data-confirm>Delete</button>
      </div></div>`;
    const wait = d.posts.filter(p => !p.approved), live = d.posts.filter(p => p.approved);
    return `<div class="mg-sub">WAITING FOR APPROVAL (${wait.length})</div>
      <div class="mg-list">${wait.map(card).join('') || '<div class="empty">Nothing to approve.</div>'}</div>
      <div class="mg-sub">LIVE ON SITE (${live.length})</div>
      <div class="mg-list">${live.map(card).join('') || '<div class="empty">No live posts.</div>'}</div>`;
  }

  /* ---------- actions ---------- */
  body.addEventListener('change', async e => {
    const el = e.target;
    if (el.dataset.act === 'selT') { S.sel = el.value; render(); }
    if (el.dataset.act === 'statusT') {
      const t = S.data.tournaments.find(x => x.id === el.dataset.id);
      await act(el, 'saveTournament', { t: { ...t, prize1: t.prizes[0], prize2: t.prizes[1], prize3: t.prizes[2], status: el.value } }, 'Status changed to ' + el.value + '.');
    }
  });

  body.addEventListener('click', async e => {
    const b = e.target.closest('[data-act]');
    if (!b || b.tagName === 'SELECT') return;
    if (b.hasAttribute('data-confirm') && !b.classList.contains('arm')) {
      const txt = b.textContent; b.classList.add('arm'); b.textContent = 'Tap again to confirm';
      setTimeout(() => { if (b.isConnected) { b.classList.remove('arm'); b.textContent = txt; } }, 3000);
      return;
    }
    const a = b.dataset.act, d = S.data;
    if (a === 'newT') return openEditor(null);
    if (a === 'editT') return openEditor(d.tournaments.find(t => t.id === b.dataset.id));
    if (a === 'openRegs') { S.sel = b.dataset.id; S.tab = 'regs'; return render(); }
    if (a === 'copy') return copy(b.dataset.text, b);
    const t = d.tournaments.find(x => x.id === S.sel) || d.tournaments[0];
    if (a === 'copyWA') {
      const nums = d.registrations.filter(r => r.tournamentId === t.id && r.status === 'registered').map(r => '+91' + r.captainWhatsApp);
      return nums.length ? copy(nums.join('\n'), b) : flash('No confirmed teams yet.', true);
    }
    if (a === 'copySlots') {
      const list = d.registrations.filter(r => r.tournamentId === t.id && r.status === 'registered').sort((x, y) => x.slot - y.slot)
        .map(r => `#${r.slot} ${r.teamName}`);
      return list.length ? copy(`${t.name.toUpperCase()} – SLOT LIST\n\n${list.join('\n')}`, b) : flash('No confirmed teams yet.', true);
    }
    if (a === 'reg') {
      const r = d.registrations.find(x => x.row === Number(b.dataset.row));
      const label = { registered: 'Confirmed ' + r.teamName + '.', rejected: 'Removed ' + r.teamName + '. Slot is free again.', pending: 'Moved back to pending.' }[b.dataset.st];
      return act(b, 'regStatus', { row: r.row, tournamentId: r.tournamentId, teamName: r.teamName, status: b.dataset.st }, label);
    }
    if (a === 'post') return act(b, 'postApprove', { row: Number(b.dataset.row), id: b.dataset.id, approved: b.dataset.ap === '1' }, b.dataset.ap === '1' ? 'Post approved. It is live on the site.' : 'Post hidden from the site.');
    if (a === 'delPost') return act(b, 'postDelete', { row: Number(b.dataset.row), id: b.dataset.id }, 'Post deleted.');
  });

  async function act(el, op, extra, okText) {
    el.disabled = true;
    busy('Saving…');
    try {
      const r = await call(op, extra);
      if (r.ok) { if (r.data) { S.data = r.data; render(); } else await refresh(); unbusy(); flash(okText); }
      else { unbusy(); flash(r.error || 'Something went wrong.', true); if (r.auth) showLogin(r.error); el.disabled = false; }
    } catch (e) { unbusy(); flash('Network error. Try again.', true); el.disabled = false; }
  }

  async function copy(text, btn) {
    const old = btn.textContent;
    try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; }
    catch (e) {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e2) {}
      ta.remove(); btn.textContent = ok ? 'Copied' : 'Copy failed';
    }
    setTimeout(() => btn.textContent = old, 1500);
  }

  route();
})();
