// Admissions page: admin-managed fee rows and active admission schemes.
(function(){
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  // Fee rows added in the admin (Fees tab) replace the summary table; the
  // detailed breakdown is hidden then, since it would no longer match.
  fetch('/api/content/fees').then(r=>r.json()).then(data=>{
    if(!data.ok||!data.items||!data.items.length) return;
    const table=document.getElementById('fee-table');
    if(!table) return;
    const body=table.tBodies[0]||table;
    body.innerHTML=data.items.map(i=>`<tr><th scope="row">${esc(i.className)}</th><td colspan="2">${esc(i.amount)}</td></tr>`).join('');
    const head=table.tHead&&table.tHead.rows[0];
    if(head&&head.cells.length===3){head.cells[2].remove();head.cells[1].colSpan=2;head.cells[1].textContent='Fee';}
    const more=document.querySelector('.fee-breakdown');
    if(more) more.hidden=true;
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
