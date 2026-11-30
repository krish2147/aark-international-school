// Admissions page: admin-managed fee rows and active admission schemes.
(function(){
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  // Fee rows added in the admin (Fees tab) replace the tables in the official
  // fee sheet, and the PDF link is hidden since it would no longer match.
  fetch('/api/content/fees').then(r=>r.json()).then(data=>{
    if(!data.ok||!data.items||!data.items.length) return;
    const sheet=document.querySelector('.fee-sheet');
    if(!sheet) return;
    const tables=[...sheet.querySelectorAll('.fs-scroll')];
    if(!tables.length) return;
    tables.slice(1).forEach(t=>t.remove());
    tables[0].innerHTML=`<table class="fs-table" style="min-width:0"><thead><tr><th scope="col">Class</th><th scope="col">Fee</th></tr></thead><tbody>${data.items.map(i=>`<tr><th scope="row">${esc(i.className)}</th><td>${esc(i.amount)}</td></tr>`).join('')}</tbody></table>`;
    const hint=sheet.querySelector('.fs-hint'); if(hint) hint.remove();
    const pdf=document.querySelector('a[href$="fee-structure-2027-28.pdf"]'); if(pdf) pdf.closest('.button-row').hidden=true;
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
