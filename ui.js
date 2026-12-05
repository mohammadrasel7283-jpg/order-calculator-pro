// Shared calculator UI (used by the in-page overlay and by the toolbar popup)
(function (g) {
  const CSS = `
.jb{--bg:#fff;--cd:#f5f7f9;--tx:#1b1f24;--mu:#667085;--bd:#d8dde3;--ac:#1a7f37;--wn:#b45309;--hv:#e8ecf0;
 font:13px/1.45 system-ui,'Segoe UI',Roboto,sans-serif;color:var(--tx);background:var(--bg);padding:10px;box-sizing:border-box}
@media (prefers-color-scheme:dark){.jb{--bg:#1e2226;--cd:#272c31;--tx:#e8eaed;--mu:#9aa0a6;--bd:#3a4047;--ac:#2ea043;--wn:#f0b254;--hv:#323840}}
.jb *{box-sizing:border-box;font-family:inherit}
.jb button{font:inherit;border:1px solid var(--bd);border-radius:7px;padding:5px 10px;background:var(--cd);color:var(--tx);cursor:pointer}
.jb button:hover{background:var(--hv)}
.jb button.pri{background:var(--ac);border-color:var(--ac);color:#fff;font-weight:600}
.jb button.on{background:var(--ac);border-color:var(--ac);color:#fff}
.jb button.ic{padding:2px 8px;border:0;background:transparent;color:var(--mu);font-size:15px}
.jb input,.jb textarea,.jb select{font:inherit;color:var(--tx);background:var(--bg);border:1px solid var(--bd);border-radius:7px;padding:5px 7px;max-width:100%}
.jb textarea{width:100%;resize:vertical}
.jb .hd,.jb .r,.jb .rt,.jb .qr{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.jb .hd{position:sticky;top:-10px;z-index:5;background:var(--bg);margin:-10px -10px 6px;padding:8px 10px;border-bottom:1px solid var(--bd)}.jb .sp{flex:1}.jb .r{margin:5px 0}
.jb .ti{font-size:15px}.jb .mu{color:var(--mu);font-size:12px}
.jb .sec{font-weight:700;font-size:12px;color:var(--mu);margin:10px 0 2px;text-transform:uppercase;letter-spacing:.04em}
.jb details.mb{border:1px solid var(--bd);border-radius:8px;padding:6px 8px;margin-bottom:6px}
.jb details.mb summary{cursor:pointer;font-weight:600}.jb details.mb textarea{height:80px;margin-top:6px}
.jb .sch input{width:100%}.jb [data-w=sr]{margin-top:4px}
.jb .sr{border-top:1px solid var(--bd);padding:5px 0}
.jb .row{border:1px solid var(--bd);border-radius:9px;padding:7px 9px;margin:7px 0;background:var(--cd)}
.jb .row.ask{border-color:var(--wn)}.jb .row.bad{border-color:#c0392b}
.jb .rt{justify-content:space-between;flex-wrap:nowrap}.jb .nm{font-weight:700}
.jb .szs{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0}
.jb .chip{padding:4px 9px}
.jb .qr input{width:58px;text-align:center}.jb .qr .lt{margin-left:auto;font-weight:700}
.jb .wn{color:var(--wn);font-size:12px;margin-top:4px}
.jb .out{height:200px;font-size:13px;line-height:1.45;white-space:pre-wrap}
.jb .tt{font-size:17px}.jb .sm{width:76px}.jb .md{width:150px}
.jb label{display:inline-flex;align-items:center;gap:4px}
.jb .pills{display:flex;gap:8px;margin:6px 0 4px}
.jb .pill{flex:1;min-height:46px;padding:6px 8px;border-radius:999px;border:2px solid var(--bd);background:var(--cd);color:var(--tx);font-size:15px;font-weight:700;letter-spacing:.2px;cursor:pointer;transition:background .12s,border-color .12s,box-shadow .12s,transform .06s}
.jb .pill:hover{background:var(--hv)}
.jb .pill:active{transform:scale(.97)}
.jb .pill.on,.jb .pill.on:hover{background:var(--ac);border-color:var(--ac);color:#fff;box-shadow:0 0 0 3px rgba(46,160,67,.28)}
.jb button:focus-visible,.jb input:focus-visible,.jb textarea:focus-visible,.jb select:focus-visible{outline:3px solid #2b7fff;outline-offset:1px}
`;
  const el = (t, a, k) => { const e = document.createElement(t); if (a) for (const x in a) { if (x === 'class') e.className = a[x]; else e.setAttribute(x, a[x]); } (k || []).forEach(c => e.append(c)); return e; };
  const DEL = [['None', 0, ''], ['ঢাকার মধ্যে · 80', 80, 'ঢাকার মধ্যে'], ['ঢাকার পার্শ্ববর্তী · 100', 100, 'ঢাকার পার্শ্ববর্তী'], ['ঢাকার বাহিরে · 150', 150, 'ঢাকার বাহিরে']];
  const SPN = { paid: 'PAID', gift: 'গিফট', ret: 'রিটার্ন' };

  function mount(root, env) {
    const cfg = env.cfg || {};
    const st = { fee: 0, lab: '', pct: 0, flat: 0, note: '', bq: !!cfg.bq, sp: [], lastCopy: '', timer: null };
    P = []; loadList(env.plist || '');
    NL = []; if (env.nlist) loadNum(env.nlist);
    NSEL = Math.min(+env.nsel || 0, Math.max(0, NL.length - 1));
    ALIAS = Object.assign({}, env.alias || {});

    root.append(el('style', null, [CSS]));
    const box = el('div', { class: 'jb' }); root.append(box);
    box.innerHTML = `
<div class="hd"><b class="ti">🧮 Order Calculator</b><span class="sp"></span><span class="mu" data-w="st2"></span><b class="tt" data-w="tt2"></b><button class="pri" data-a="copy">Copy</button><button class="ic" data-a="close" title="Close (Esc)">✕</button></div>
<details class="mb"><summary>Customer message <span class="mu" data-w="mc"></span></summary>
 <textarea data-w="msg" placeholder="Paste the customer's message here…"></textarea>
 <div class="r"><button class="pri" data-a="calc">Calculate</button><button data-a="paste">📋 Paste &amp; Calculate</button><span class="mu">Ctrl+Enter</span></div></details>
<div class="r" data-w="nlr"></div>
<div class="sch"><input data-w="sq" placeholder="🔍 Search product &amp; add (e.g. ghee, মধু, sagu)…" autocomplete="off"><div data-w="sr"></div></div>
<div data-w="rows"></div><div data-w="ign" class="mu"></div>
<div class="sec">Delivery</div><div class="r" data-w="dv"></div>
<div class="sec">Discount</div><div class="r" data-w="dp"></div>
<div class="r"><label>Flat off <input data-w="df" type="number" min="0" class="sm"></label><label>Note <input data-w="nt" class="md" placeholder="e.g. winter10%"></label></div>
<div class="sec">Tags &middot; shown at the bottom, then one *****</div><div class="pills"><button class="pill" data-add="paid" data-label="PAID" aria-pressed="false">PAID</button><button class="pill" data-add="gift" data-label="গিফট" aria-pressed="false">গিফট</button><button class="pill" data-add="ret" data-label="রিটার্ন" aria-pressed="false">রিটার্ন</button></div>
<div class="sec">Memo</div><textarea data-w="o" readonly class="out"></textarea>
<div class="r"><b class="tt" data-w="tt"></b><label><input type="checkbox" data-w="bq"> [N টা] style</label><span class="sp"></span><span data-w="stt" class="mu"></span><button class="pri" data-a="copy">Copy</button></div>`;
    const W = n => box.querySelector('[data-w="' + n + '"]');
    W('msg').value = env.text || ''; W('bq').checked = st.bq;
    if (!env.onClose) box.querySelector('[data-a=close]').remove();
    if (env.text) box.querySelector('details.mb').open = !!env.openMsg;
    else box.querySelector('details.mb').open = true;

    const setStatus = t => { W('stt').textContent = t || ''; W('st2').textContent = t || ''; };
    function renderNl() {
      const c = W('nlr'); c.textContent = '';
      if (NL.length < 2) return;
      const s = el('select');
      NL.forEach((l, i) => { const o = el('option', { value: i }, [l.name]); if (i === NSEL) o.selected = true; s.append(o); });
      s.addEventListener('change', () => { NSEL = +s.value; env.saveSel && env.saveSel(NSEL); recalc(); });
      c.append(el('span', { class: 'mu' }, ['Item numbers (e.g. 12,16,2) come from:']), s);
    }
    function renderCtl() {
      const dv = W('dv'); dv.textContent = '';
      DEL.forEach(([n, f, l]) => dv.append(el('button', { class: st.fee === f ? 'on' : '', 'data-a': 'dv', 'data-f': f, 'data-l': l }, [n])));
      const dp = W('dp'); dp.textContent = '';
      [0, 5, 10, 15, 20, 25].forEach(v => dp.append(el('button', { class: st.pct === v ? 'on' : '', 'data-a': 'dp', 'data-v': v }, [v ? v + ' %' : 'None'])));
    }
    function renderSp() {
      box.querySelectorAll('[data-add]').forEach(b => {
        const on = st.sp.some(x => x.k === b.dataset.add);
        b.className = 'pill' + (on ? ' on' : ''); b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.textContent = (on ? '✓ ' : '') + b.dataset.label;
      });
    }
    function renderRows() {
      const c = W('rows'); c.textContent = '';
      R.forEach((r, i) => {
        if (r.p) {
          const ask = r.flag && /No size|Size \d|Similar/.test(r.flag);
          const card = el('div', { class: 'row' + (ask ? ' ask' : '') });
          card.append(el('div', { class: 'rt' }, [el('div', { class: 'nm' }, [r.p.name]), el('button', { class: 'ic', 'data-a': 'del', 'data-i': i, title: 'Remove' }, ['✕'])]));
          if (r.t && r.t !== r.p.name && r.t !== 'search') card.append(el('div', { class: 'mu' }, ['“' + r.t + '”']));
          const sz = el('div', { class: 'szs' });
          r.p.sizes.forEach((z, j) => sz.append(el('button', { class: 'chip' + (j === r.s ? ' on' : ''), 'data-a': 'size', 'data-i': i, 'data-j': j }, [z.label + ' · ' + z.price])));
          card.append(sz);
          const z = r.p.sizes[r.s];
          card.append(el('div', { class: 'qr' }, [el('button', { 'data-a': 'qm', 'data-i': i }, ['−']), el('input', { type: 'number', min: 1, value: r.qty, 'data-q': i }), el('button', { 'data-a': 'qp', 'data-i': i }, ['+']), el('span', { class: 'lt' }, [(z.price * r.qty) + ' টাকা'])]));
          if (r.flag) { const w = el('div', { class: 'wn' }, ['⚠ ' + r.flag + ' ']); w.append(el('button', { class: 'chip', 'data-a': 'ok', 'data-i': i }, ['✓ ok'])); card.append(w); }
          if (r.sug && r.sug.length) { const w = el('div', { class: 'wn' }, ['Or: ']); r.sug.forEach(p => w.append(el('button', { class: 'chip', 'data-a': 'pick', 'data-i': i, 'data-pi': P.indexOf(p) }, [p.name]))); card.append(w); }
          c.append(card);
        } else {
          const card = el('div', { class: 'row bad' });
          card.append(el('div', { class: 'rt' }, [el('div', { class: 'nm' }, ['❓ ' + r.t]), el('button', { class: 'ic', 'data-a': 'del', 'data-i': i }, ['✕'])]));
          card.append(el('div', { class: 'wn' }, ['⚠ ' + (r.flag || 'Not recognised')]));
          if (r.sug && r.sug.length) { const w = el('div', { class: 'wn' }, ['Did you mean: ']); r.sug.forEach(p => w.append(el('button', { class: 'chip', 'data-a': 'pick', 'data-i': i, 'data-pi': P.indexOf(p) }, [p.name]))); card.append(w); }
          c.append(card);
        }
      });
      const ig = W('ign'); ig.textContent = '';
      if (IGN.length) { ig.append('Ignored text (click to add as an item): '); IGN.forEach((r, i) => ig.append(el('button', { class: 'chip', 'data-a': 'ig', 'data-i': i }, [r.t]))); }
    }
    function memo() {
      const rows = R.filter(r => r.p);
      const m = buildMemo(rows, { fee: st.fee, lab: st.lab, pct: st.pct, flat: st.flat, custom: st.note, bq: st.bq, sp: st.sp });
      W('o').value = rows.length ? m.text : ''; W('tt').textContent = W('tt2').textContent = rows.length ? m.tot + ' টাকা' : '';
      const need = R.filter(r => !r.p || (r.flag && /No size|Size \d|Similar|Not/.test(r.flag))).length;
      setStatus(need ? '⚠ ' + need + ' item(s) need a check' : '');
      return rows.length ? m : null;
    }
    async function doCopy() {
      const t = W('o').value; if (!t) return;
      const ok = await env.copy(t);
      if (ok) { const need = W('stt').textContent; setStatus('✓ Copied' + (need ? '  ' + need : '')); if (env.history && t !== st.lastCopy) { st.lastCopy = t; env.history(t, W('tt').textContent); } }
      else setStatus('Copy failed - select the memo and press Ctrl+C');
    }
    function refresh(typing) { const m = memo(); clearTimeout(st.timer); if (m && cfg.autoCopy !== false) { if (typing) st.timer = setTimeout(doCopy, 250); else doCopy(); } }
    function update() { renderRows(); refresh(); }
    function recalc() { analyse(W('msg').value); W('mc').textContent = ''; renderNl(); update(); }

    function pick(i, pi) {
      const r = R[i], p = P[pi]; if (!r || !p) return;
      const w = r.sz, ix = p.sizes.findIndex(z => z.n === w);
      r.p = p; r.s = Math.max(0, ix); r.sug = [];
      r.flag = w == null ? (p.sizes.length > 1 ? 'No size given (first size chosen) - please check' : '') : ix < 0 ? 'Size ' + w + ' not available - please check' : '';
      if (r.key) { ALIAS[r.key] = p.name; env.saveAlias && env.saveAlias(r.key, p.name); }
      update();
    }
    function addProduct(pi, j) {
      const p = P[pi]; if (!p) return;
      const d = R.find(x => x.p === p && x.s === j && !x.flag);
      if (d) d.qty++; else R.push({ t: 'search', p, qty: 1, s: j, flag: '', sz: null, key: '', sug: [] });
      update();
    }
    function showSr() {
      const c = W('sr'); c.textContent = '';
      srch(W('sq').value).forEach(p => {
        const d = el('div', { class: 'sr' }, [el('div', null, [p.name])]); const z = el('div', { class: 'szs' });
        p.sizes.forEach((s, j) => z.append(el('button', { class: 'chip', 'data-a': 'addp', 'data-pi': P.indexOf(p), 'data-j': j }, [s.label + ' · ' + s.price])));
        d.append(z); c.append(d);
      });
    }

    box.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.add) { const k = b.dataset.add, ix = st.sp.findIndex(x => x.k === k); if (ix >= 0) st.sp.splice(ix, 1); else st.sp.push({ k }); renderSp(); refresh(); return; }
      const a = b.dataset.a, i = +b.dataset.i, j = +b.dataset.j, r = R[i];
      switch (a) {
        case 'close': env.onClose && env.onClose(); break;
        case 'calc': recalc(); break;
        case 'paste': try { W('msg').value = await navigator.clipboard.readText(); recalc(); } catch (err) { setStatus('Clipboard read blocked - paste manually'); } break;
        case 'size': if (r) { r.s = j; r.flag = (r.flag || '').replace(/No size given[^;]*;?\s*/, '').replace(/Size \d+(\.\d+)? not available[^;]*;?\s*/, '').trim(); update(); } break;
        case 'qp': if (r) { r.qty++; update(); } break;
        case 'qm': if (r) { r.qty = Math.max(1, r.qty - 1); update(); } break;
        case 'del': R.splice(i, 1); update(); break;
        case 'ok': if (r) { r.flag = ''; r.sug = []; update(); } break;
        case 'pick': pick(i, +b.dataset.pi); break;
        case 'addp': addProduct(+b.dataset.pi, j); break;
        case 'ig': R.push(IGN.splice(i, 1)[0]); update(); break;
        case 'dv': st.fee = +b.dataset.f; st.lab = b.dataset.l; renderCtl(); refresh(); break;
        case 'dp': st.pct = +b.dataset.v; renderCtl(); refresh(); break;
                case 'copy': doCopy(); break;
      }
    });
    box.addEventListener('change', e => {
      const t = e.target;
      if (t.dataset.q != null) { const r = R[+t.dataset.q]; if (r) { r.qty = Math.max(1, Math.round(+t.value) || 1); update(); } }
      else if (t === W('bq')) { st.bq = t.checked; refresh(); }
    });
    box.addEventListener('input', e => {
      const t = e.target;
      if (t === W('sq')) showSr();
      else if (t === W('df')) { st.flat = +t.value || 0; refresh(true); }
      else if (t === W('nt')) { st.note = t.value.trim(); refresh(true); }
    });
    W('msg').addEventListener('keydown', e => { if (e.ctrlKey && e.key === 'Enter') recalc(); });
    W('msg').addEventListener('paste', () => setTimeout(recalc, 0));

    renderCtl(); renderSp();
    if (env.text) recalc(); else { renderNl(); }
    return { recalc, setText(t) { W('msg').value = t; recalc(); } };
  }
  g.JBUI = { mount };
})(self);
