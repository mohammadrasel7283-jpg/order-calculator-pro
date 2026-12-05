const $ = id => document.getElementById(id);
function counts() {
  P = []; const n = loadList($('pl').value); $('pc').textContent = n ? `(${P.length} products, ${n} sizes)` : '(no products found - check the format)';
  NL = []; const m = loadNum($('nl').value); $('nc').textContent = m ? `(${NL.length} list${NL.length > 1 ? 's' : ''}, ${m} items)` : '';
}
chrome.storage.local.get(['plist', 'nlist', 'cfg'], st => {
  const c = st.cfg || {};
  $('pl').value = st.plist || DEFAULT_PLIST; $('nl').value = st.nlist || DEFAULT_NLIST;
  $('ac').checked = c.autoCopy !== false; $('bq').checked = !!c.bq; $('ap').checked = c.autoPaste !== false;
  counts();
});
$('pl').addEventListener('input', counts); $('nl').addEventListener('input', counts);
$('sv').onclick = () => chrome.storage.local.set({ plist: $('pl').value, nlist: $('nl').value, cfg: { autoCopy: $('ac').checked, bq: $('bq').checked, autoPaste: $('ap').checked } }, () => { counts(); $('ok').textContent = '✓ Saved'; setTimeout(() => $('ok').textContent = '', 2000); });
$('rs').onclick = () => { if (confirm('Replace both lists with the built-in ones?')) { $('pl').value = DEFAULT_PLIST; $('nl').value = DEFAULT_NLIST; counts(); } };
