(async () => {
  const st = await chrome.storage.local.get(['plist', 'nlist', 'nsel', 'alias', 'cfg']);
  const cfg = st.cfg || {};
  async function copy(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
    try { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } catch (e) { return false; }
  }
  async function renderHist() {
    const s = await chrome.storage.local.get('hist'), box = document.getElementById('hl'); box.textContent = '';
    (s.hist || []).forEach(h => {
      const d = document.createElement('div'); d.className = 'h1';
      const sp = document.createElement('span'); sp.textContent = new Date(h.t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' · ' + (h.tot || '') + ' · ' + h.text.split('\n')[0];
      const b = document.createElement('button'); b.textContent = 'Copy'; b.onclick = async () => { await copy(h.text); b.textContent = '✓'; setTimeout(() => b.textContent = 'Copy', 1200); };
      d.append(sp, b); box.append(d);
    });
  }
  const env = {
    plist: st.plist, nlist: st.nlist, nsel: st.nsel, alias: st.alias, cfg, text: '', copy,
    saveSel: i => chrome.storage.local.set({ nsel: i }),
    saveAlias: async (k, n) => { const s = await chrome.storage.local.get('alias'); const a = s.alias || {}; a[k] = n; await chrome.storage.local.set({ alias: a }); },
    history: async (text, tot) => { const s = await chrome.storage.local.get('hist'); const h = s.hist || []; h.unshift({ t: Date.now(), text, tot }); await chrome.storage.local.set({ hist: h.slice(0, 50) }); renderHist(); }
  };
  const app = document.getElementById('app');
  if (!st.plist && !st.nlist) { app.textContent = 'Settings এ product list paste করুন (right-click the icon → Options).'; chrome.runtime.sendMessage({ cmd: 'options' }); return; }
  const ui = JBUI.mount(app, env);
  renderHist();
  // auto-paste a customer message from the clipboard (skips our own memos)
  if (cfg.autoPaste !== false) {
    try {
      const t = (await navigator.clipboard.readText()).trim();
      const looksMemo = /মোট\s*\d+\s*টাকা/.test(t) || /::\s*\d+\s*টাকা/.test(t);
      if (t && !looksMemo && t.length < 4000) ui.setText(t);
    } catch (e) {}
  }
})();
