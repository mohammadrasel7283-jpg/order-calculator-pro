(() => {
  if (self.__jbLoaded) return;
  self.__jbLoaded = true;
  let host = null, escFn = null;
  const OV = `.ov{width:min(500px,96vw);max-height:94vh;overflow:auto;border-radius:12px;box-shadow:0 8px 30px #0006;border:1px solid #cfd5dc;background:#fff}
@media (prefers-color-scheme:dark){.ov{border-color:#3a4047;background:#1e2226}}`;

  function toast(msg) {
    const d = document.createElement('div');
    d.textContent = msg;
    d.style.cssText = 'all:initial;position:fixed;top:14px;right:14px;z-index:2147483647;background:#1b1f24;color:#fff;font:14px system-ui,sans-serif;padding:10px 14px;border-radius:8px;box-shadow:0 2px 10px #0006';
    document.documentElement.appendChild(d);
    setTimeout(() => d.remove(), 2800);
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
    try {
      const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok;
    } catch (e) { return false; }
  }
  function close() {
    if (host) { host.remove(); host = null; }
    if (escFn) { document.removeEventListener('keydown', escFn, true); escFn = null; }
  }
  function selectedText() {
    const a = document.activeElement;
    if (a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && /text|search/i.test(a.type)))) {
      try { const t = a.value.slice(a.selectionStart, a.selectionEnd).trim(); if (t) return t; } catch (e) {}
    }
    return (window.getSelection().toString() || '').trim();
  }
  async function run() {
    const sel = selectedText();
    if (!sel) { toast('আগে customer এর মেসেজ select করুন'); return; }
    const st = await chrome.storage.local.get(['plist', 'nlist', 'nsel', 'alias', 'cfg']);
    if (!st.plist && !st.nlist) { toast('Settings এ product list দিন'); chrome.runtime.sendMessage({ cmd: 'options' }); return; }
    close();
    host = document.createElement('div');
    host.style.cssText = 'all:initial;position:fixed;top:10px;right:10px;z-index:2147483647';
    const root = host.attachShadow({ mode: 'open' });
    root.append(Object.assign(document.createElement('style'), { textContent: OV }));
    const wrap = document.createElement('div'); wrap.className = 'ov'; root.append(wrap);
    document.documentElement.appendChild(host);
    const env = {
      plist: st.plist, nlist: st.nlist, nsel: st.nsel, alias: st.alias, cfg: st.cfg || {}, text: sel, onClose: close, copy,
      saveSel: i => chrome.storage.local.set({ nsel: i }),
      saveAlias: async (k, n) => { const s = await chrome.storage.local.get('alias'); const a = s.alias || {}; a[k] = n; await chrome.storage.local.set({ alias: a }); },
      history: async (text, tot) => { const s = await chrome.storage.local.get('hist'); const h = s.hist || []; h.unshift({ t: Date.now(), text, tot }); await chrome.storage.local.set({ hist: h.slice(0, 50) }); }
    };
    JBUI.mount(wrap, env);
    escFn = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', escFn, true);
  }
  self.JBRun = run;
})();
