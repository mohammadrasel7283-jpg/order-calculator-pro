importScripts('defaults.js');

// remove duplicate "name + size" lines from a saved list (keeps the first one, renumbers)
function dedupeList(txt) {
  const seen = new Set(), out = []; let n = 0;
  txt.split('\n').forEach(l => {
    const m = l.match(/^\s*\d+\.\s*(.+?)\s+-\s+(.+?)\s*::\s*(\d+)/);
    if (!m) { if (l.trim() && !/^\s*মোট/.test(l)) out.push(l.trim()); return; }
    const name = m[1].replace(/\s+/g, ' ').trim().replace('কাজুু', 'কাজু'), size = m[2].trim(), k = name + '|' + size;
    if (seen.has(k)) return;
    seen.add(k); out.push(`${++n}. ${name} - ${size} :: ${m[3]} টাকা`);
  });
  return out.join('\n') + '\n';
}

chrome.runtime.onInstalled.addListener(async (details) => {
  const s = await chrome.storage.local.get(['plist', 'nlist']);
  const o = {};
  if (!s.plist) o.plist = DEFAULT_PLIST;
  else if (details && details.reason === 'update') { const d = dedupeList(s.plist); if (d !== s.plist) o.plist = d; }
  if (!s.nlist) o.nlist = DEFAULT_NLIST;
  if (Object.keys(o).length) await chrome.storage.local.set(o);
});

chrome.runtime.onMessage.addListener((m) => { if (m && m.cmd === 'options') chrome.runtime.openOptionsPage(); });

chrome.commands.onCommand.addListener(async (cmd) => {
  if (cmd !== 'calc-selection') return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || tab.id == null) return;
  try {
    const [{ result }] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => !!self.__jbLoaded });
    if (!result) await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['logic.js', 'ui.js', 'content.js'] });
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => { if (self.JBRun) self.JBRun(); } });
  } catch (e) {
    // restricted page (chrome://, web store...) - use the popup instead
    chrome.action.setBadgeBackgroundColor({ color: '#b45309' });
    chrome.action.setBadgeText({ text: '!', tabId: tab.id });
    setTimeout(() => chrome.action.setBadgeText({ text: '', tabId: tab.id }), 3500);
  }
});
