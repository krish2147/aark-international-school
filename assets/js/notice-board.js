// Notice board (Home and Calendar & Circulars): a cork board with every update
// pinned on as a paper note. Sources, newest first:
//   - Admin → Notice Board items marked "Show on the notice board"
//   - live schemes (Admin → Schemes)
//   - new Gallery photos, grouped by event (last 60 days)
//   - upcoming school-calendar events
//   - the standing admissions and fee-structure notices
// Each board says how many notes to show with data-limit (0 = all) and,
// optionally, data-limit-mobile for phones.
// Built with DOM APIs (textContent) since notes contain admin-entered text.
(function(){
  const boards = [...document.querySelectorAll('[data-notice-board]')];
  if (!boards.length) return;
  const DAY = 864e5, now = Date.now();
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const slug = t => String(t || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const safe = l => /^([a-z0-9][a-z0-9\-/]*\.html(\?[\w=&-]+)?(#[\w-]+)?|https:\/\/[^\s"'<>]+)$/i.test(l || '') ? l : '';
  const day = d => new Date(String(d).length === 10 ? d + 'T12:00:00' : d);
  const fmt = d => day(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const LABEL = { admission: 'Admissions', scheme: 'Scheme', event: 'Event', photos: 'New photos', notice: 'Notice', calendar: 'Coming up' };

  // Standing notices and the official 2026–27 school calendar.
  const base = [
    { id: 'adm', kind: 'admission', title: 'Admissions open for 2027–28', message: 'Apply online for Nursery to Grade 8. Grades 9–12: please apply at the school.', link: 'admissions.html', date: '2026-11-29', cta: 'Apply now' },
    { id: 'fees', kind: 'notice', title: '2027–28 fee structure', message: 'The full fee structure is published. Download the PDF from the Admissions page.', link: 'admissions.html#fees', date: '2026-11-30', cta: 'See fees' },
  ];
  // Animated illustrations (assets/illustrations) for each calendar event.
  const I = 'assets/illustrations/';
  [['2026-12-24', 'Annual Function', 'Pre-Primary through Grade 11', I + 'annual-function.svg'],
   ['2027-01-29', 'Annual Sports Day', 'Pre-Primary', I + 'sports-pre-primary.svg'],
   ['2027-01-30', 'Annual Sports Day', 'Grades 1–12', I + 'sports-swimming.svg'],
   ['2027-03-20', 'Annual Result Day', 'All grades', I + 'result-day.svg']]
    .forEach(([d, t, who, photo]) => { if (day(d).getTime() + DAY / 2 >= now) base.push({ id: 'cal-' + d, kind: 'calendar', title: t, message: who, link: 'circulars.html', date: d, when: d, cta: 'See calendar', photo }); });

  // Paper styles and pin colours rotate so the board looks hand-pinned.
  const PINS = ['red', 'blue', 'green', 'yellow', 'purple'];
  const TILT = [-2.2, 1.6, -0.8, 2.4, -1.6, 0.9, -2.6, 1.2];

  function note(it, i){
    const li = el('li', 'nb-note nb-' + it.kind);
    li.style.setProperty('--tilt', TILT[i % TILT.length] + 'deg');
    const link = safe(it.link);
    const card = link ? el('a', 'nb-paper') : el('div', 'nb-paper');
    if (link) { card.href = link; if (/^https:/i.test(link)) { card.target = '_blank'; card.rel = 'noopener'; } }
    card.appendChild(el('span', 'nb-pin pin-' + PINS[i % PINS.length]));
    let photo = null;
    if (it.photo) { photo = el('img', 'nb-photo'); photo.src = it.photo; photo.alt = ''; photo.loading = 'lazy'; photo.decoding = 'async'; }
    if (it.kind === 'calendar') {
      // A tear-off calendar page, pinned over the corner of the event photo.
      const d = day(it.when), cal = el('span', 'nb-cal');
      cal.append(el('span', 'nb-cal-m', d.toLocaleDateString('en-IN', { month: 'short' })), el('span', 'nb-cal-d', String(d.getDate())), el('span', 'nb-cal-w', d.toLocaleDateString('en-IN', { weekday: 'short' })));
      if (photo) { const top = el('span', 'nb-cal-top'); top.append(photo, cal); card.appendChild(top); } else card.appendChild(cal);
    } else if (photo) card.appendChild(photo);
    card.appendChild(el('span', 'nb-label', LABEL[it.kind] || LABEL.notice));
    card.appendChild(el('strong', 'nb-title', it.title));
    if (it.message) card.appendChild(el('span', 'nb-msg', it.message));
    const meta = el('span', 'nb-meta');
    if (it.date && it.kind !== 'calendar') meta.appendChild(el('span', 'nb-date', fmt(it.date)));
    if (link) meta.appendChild(el('span', 'nb-cta', (it.cta || 'Read more') + ' →'));
    if (meta.childNodes.length) card.appendChild(meta);
    li.appendChild(card);
    return li;
  }

  function render(items){
    // Newest news first; upcoming events in date order after it.
    const news = items.filter(i => i.kind !== 'calendar').sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const dates = items.filter(i => i.kind === 'calendar').sort((a, b) => a.when.localeCompare(b.when));
    const all = [...news.slice(0, 2), ...dates.slice(0, 2), ...news.slice(2), ...dates.slice(2)];
    boards.forEach(b => {
      const small = window.matchMedia('(max-width: 600px)').matches;
      const limit = Number((small && b.dataset.limitMobile) || b.dataset.limit || 0);
      const list = b.querySelector('.nb-notes');
      list.replaceChildren(...(limit ? all.slice(0, limit) : all).map(note));
      const more = b.querySelector('.nb-more');
      if (more) more.hidden = !limit || all.length <= limit;
    });
  }
  render(base);

  const get = r => fetch('/api/content/' + r).then(x => x.json()).then(d => d && d.ok && Array.isArray(d.items) ? d.items : []).catch(() => []);
  Promise.all([get('notices'), get('schemes'), get('gallery')]).then(([notices, schemes, gallery]) => {
    const items = base.slice();
    notices.filter(i => i.active).forEach(i => items.push({ id: 'n' + i.id, kind: LABEL[i.kind] && i.kind !== 'calendar' ? i.kind : 'notice', title: i.title, message: i.message, link: i.link, date: i.createdAt }));
    schemes.filter(i => i.active).forEach(i => items.push({ id: 's' + i.id, kind: 'scheme', title: i.title, message: String(i.description || '').slice(0, 140), link: 'admissions.html#schemes', date: i.createdAt, cta: 'View scheme' }));
    const events = new Map();
    gallery.filter(i => i.photoUrl && i.createdAt && now - new Date(i.createdAt).getTime() < 60 * DAY).forEach(i => {
      const k = slug(i.event) || 'more', e = events.get(k);
      if (!e) events.set(k, { name: i.event || 'School photos', n: 1, date: i.createdAt, photo: i.photoUrl });
      else { e.n++; if (i.createdAt > e.date) { e.date = i.createdAt; e.photo = i.photoUrl; } }
    });
    events.forEach((e, k) => items.push({ id: 'g' + k, kind: 'photos', title: e.name, message: e.n + ' new photo' + (e.n > 1 ? 's' : '') + ' in the Gallery', link: 'gallery.html?event=' + k, date: e.date, photo: e.photo, cta: 'See photos' }));
    render(items);
  });
})();
