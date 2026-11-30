// Gallery page: photos added in the admin (Gallery tab, or "Add photos" in edit
// mode) appear first, newest first, ahead of the school's own photos.
(function(){
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  const grid=document.querySelector('.gallery-grid');
  if(!grid) return;
  const slug=t=>String(t||'').toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

  // Event buttons: "All" plus one per event, in the order events first appear
  // (photos added in the admin come first, so the newest event leads). A photo
  // added under an existing event name joins that event's button.
  const bar=document.querySelector('.gallery-filter');
  let current=new URLSearchParams(location.search).get('event')||'all';
  function buildFilter(){
    if(!bar) return;
    const events=new Map();
    grid.querySelectorAll('figure[data-event]').forEach(f=>{
      const k=f.dataset.event, e=events.get(k);
      if(e) e.n++; else events.set(k,{label:f.dataset.eventLabel||k,n:1});
    });
    if(current!=='all'&&!events.has(current)) current='all';
    const total=grid.querySelectorAll('figure[data-event]').length;
    bar.innerHTML=[['all',{label:'All photos',n:total}],...events].map(([k,e])=>
      `<button type="button" data-filter="${esc(k)}" aria-pressed="${k===current}">${esc(e.label)} <span>${e.n}</span></button>`).join('');
    apply();
  }
  function apply(){
    grid.querySelectorAll('figure[data-event]').forEach(f=>{ f.hidden=current!=='all'&&f.dataset.event!==current; });
    grid.classList.toggle('is-filtered',current!=='all');
    if(bar) bar.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===current)));
  }
  if(bar) bar.addEventListener('click',e=>{
    const b=e.target.closest('button[data-filter]');
    if(!b) return;
    current=b.dataset.filter;
    apply();
    const u=new URL(location.href);
    if(current==='all') u.searchParams.delete('event'); else u.searchParams.set('event',current);
    history.replaceState(null,'',u);
  });
  buildFilter();
  function render(items){
    grid.querySelectorAll('[data-admin-photo]').forEach(n=>n.remove());
    const html=items.filter(i=>i.photoUrl).slice().reverse().map(item=>{
      const cap=item.caption||[item.event,item.date].filter(Boolean).join(' · ');
      const ev=String(item.event||'').trim();
      return `<figure class="gallery-item" data-admin-photo="${esc(item.id)}" data-event="${esc(slug(ev)||'more')}" data-event-label="${esc(ev||'More photos')}"><img src="${esc(item.photoUrl)}" alt="${esc(item.caption||item.event||'AARK school photo')}" loading="lazy" decoding="async">${cap?`<figcaption>${esc(cap)}</figcaption>`:''}</figure>`;
    }).join('');
    grid.insertAdjacentHTML('afterbegin',html);
    buildFilter();
  }
  function load(fresh){
    return fetch('/api/content/gallery'+(fresh?'?fresh=1':''),{credentials:'same-origin',cache:fresh?'no-store':'default'})
      .then(r=>r.json()).then(data=>{ if(data.ok&&Array.isArray(data.items)) render(data.items); }).catch(()=>{});
  }
  load(new URLSearchParams(location.search).has('edit'));
  window.AARKGallery={reload:()=>load(true),events:()=>[...new Set([...grid.querySelectorAll('figure[data-event-label]')].map(f=>f.dataset.eventLabel))]};
})();

// "Coming up": each event drops off the list the day after it happens, and the
// list hides itself once every event has passed.
(function(){
  const box=document.querySelector('.gallery-upcoming');
  if(!box) return;
  const d=new Date();
  const today=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const items=[...box.querySelectorAll('li[data-date]')];
  items.forEach(li=>{ if(li.dataset.date<today) li.remove(); });
  if(items.length&&!box.querySelector('li')) box.hidden=true;
})();
