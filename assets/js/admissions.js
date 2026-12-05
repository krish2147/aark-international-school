// Admissions page: admin-managed fee rows and active admission schemes.
(function(){
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  // Fee rows added in the admin (Fees tab) replace the tables in the official
  // fee sheet.
  fetch('/api/content/fees').then(r=>r.json()).then(data=>{
    if(!data.ok||!data.items||!data.items.length) return;
    const sheet=document.querySelector('.fee-sheet');
    if(!sheet) return;
    const tables=[...sheet.querySelectorAll('.fs-scroll')];
    if(!tables.length) return;
    tables.slice(1).forEach(t=>t.remove());
    tables[0].innerHTML=`<table class="fs-table" style="min-width:0"><thead><tr><th scope="col">Class</th><th scope="col">Fee</th></tr></thead><tbody>${data.items.map(i=>`<tr><th scope="row">${esc(i.className)}</th><td>${esc(i.amount)}</td></tr>`).join('')}</tbody></table>`;
    const hint=sheet.querySelector('.fs-hint'); if(hint) hint.remove();
  }).catch(()=>{});
  fetch('/api/content/schemes').then(r=>r.json()).then(data=>{
    if(!data.ok||!data.items) return;
    const active=data.items.filter(i=>i.active);
    if(!active.length) return;
    const section=document.getElementById('schemes');
    const list=section.querySelector('.scheme-list');
    list.innerHTML=active.map(i=>`<div style="padding:16px;border:1px solid var(--line);border-radius:14px"><strong>${esc(i.title)}</strong><p style="margin:6px 0 0;color:var(--muted)">${esc(i.description)}</p></div>`).join('');
    section.hidden=false;
  }).catch(()=>{});
})();

// Fee sheet: discourage copying, saving, printing and screenshots. A web page
// cannot fully stop screenshots (phones, photos of the screen), so these are
// deterrents: no right-click/copy/drag/select, hidden when printed (CSS), and
// blurred while the window is not in focus or when Print Screen is pressed.
// Skipped in the admin's edit mode so the text stays editable.
(function(){
  const sheet=document.querySelector('.fee-sheet');
  if(!sheet||document.documentElement.classList.contains('aark-editing')||new URLSearchParams(location.search).has('edit')) return;
  sheet.classList.add('is-protected');
  ['contextmenu','dragstart','copy','cut','selectstart'].forEach(t=>sheet.addEventListener(t,e=>e.preventDefault()));
  let timer;
  const shield=ms=>{sheet.classList.add('is-shielded');clearTimeout(timer);if(ms)timer=setTimeout(()=>{if(document.hasFocus()&&!document.hidden)sheet.classList.remove('is-shielded')},ms)};
  const unshield=()=>{clearTimeout(timer);sheet.classList.remove('is-shielded')};
  const screenKeys=e=>e.key==='PrintScreen'||((e.ctrlKey||e.metaKey)&&e.shiftKey&&/^[345s]$/i.test(e.key));
  document.addEventListener('keydown',e=>{if(screenKeys(e))shield(2500)});
  document.addEventListener('keyup',e=>{if(e.key==='PrintScreen'){shield(2500);try{navigator.clipboard&&navigator.clipboard.writeText('').catch(()=>{})}catch(_){}}});
  window.addEventListener('blur',()=>shield());
  window.addEventListener('focus',unshield);
  document.addEventListener('visibilitychange',()=>{document.hidden?shield():unshield()});
})();
