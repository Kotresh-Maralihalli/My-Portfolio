const P = window.PORTFOLIO;
const $ = id => document.getElementById(id);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hasLink = u => u && u !== '#';
const list = a => Array.isArray(a) ? a : [];

// Header and hero
document.title = `${P.name} | Web Developer Portfolio`;
$('mark').textContent = P.initials;
$('where').textContent = P.location;
$('heroName').textContent = P.name;
$('heroRole').textContent = P.role;
$('heroLead').textContent = `${P.tagline} ${P.intro}`;
Object.entries(P.links || {}).forEach(([k, v]) => {
  if (hasLink(v)) $('heroActions').appendChild(el('a', 'btn ghost', esc(k))).href = v;
});
$('heroActions').querySelectorAll('.ghost').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });

// Code window, built from the same data
const q = s => `<b class="s">"${esc(s)}"</b>`;
const arr = a => `[${a.map(q).join(', ')}]`;
const flat = Object.values(P.skills || {}).flat().slice(0, 5);
$('code').innerHTML =
`<b class="k">const</b> <b class="v">developer</b> = {
  name: ${q(P.name)},
  role: ${q(P.role)},
  degree: ${q('BCA, CGPA 8.91')},
  stack: ${arr(flat.slice(0, 3))},
  backend: ${q('Firebase')},
  projects: <b class="n">${list(P.projects).length}</b>,
  openToWork: <b class="n">true</b>
};`;

// Navigation
const sections = [['home','Home'],['about','About'],['skills','Skills'],['projects','Projects'],['resume','Education'],['contact','Contact']];
sections.forEach(([id, label]) => $('navlist').appendChild(el('li', '', `<a href="#${id}" data-id="${id}">${label}</a>`)));

// About
list(P.about).forEach(t => $('aboutText').appendChild(el('p', '', esc(t))));
list(P.facts).forEach(([k, v]) => $('facts').appendChild(el('div', '', `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`)));

// Skills
Object.entries(P.skills || {}).forEach(([group, items]) => {
  $('skillGrid').appendChild(el('div', 'skillrow',
    `<h3>${esc(group)}</h3><ul class="chips">${list(items).map(i => `<li>${esc(i)}</li>`).join('')}</ul>`));
});

// Projects with filter
const types = ['All', ...new Set(list(P.projects).map(p => p.type).filter(Boolean))];
const drawProjects = type => {
  $('projectList').innerHTML = '';
  list(P.projects).filter(p => type === 'All' || p.type === type).forEach(p => {
    const btns = [hasLink(p.live) && `<a class="btn primary sm" href="${esc(p.live)}" target="_blank" rel="noopener">Live demo</a>`,
                  hasLink(p.code) && `<a class="btn sm" href="${esc(p.code)}" target="_blank" rel="noopener">View code</a>`].filter(Boolean).join('');
    $('projectList').appendChild(el('article', 'proj',
      `<div class="bar"><i></i><i></i><i></i><span>${esc(p.when)}</span></div>
       <div class="body"><h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p>
       <ul class="chips">${list(p.stack).map(s => `<li>${esc(s)}</li>`).join('')}</ul>
       ${btns ? `<div class="links">${btns}</div>` : ''}</div>`));
  });
};
if (types.length > 2) types.forEach((t, i) => {
  const b = el('button', 'chip' + (i ? '' : ' on'), esc(t));
  b.type = 'button'; b.setAttribute('aria-pressed', i === 0);
  b.onclick = () => { $('filters').querySelectorAll('button').forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', false); }); b.classList.add('on'); b.setAttribute('aria-pressed', true); drawProjects(t); };
  $('filters').appendChild(b);
});
drawProjects('All');

// Education, achievements, experience
const group = (title, items, fn) => {
  if (!items.length) return;
  $('timeline').appendChild(el('h3', 'grp', esc(title)));
  items.forEach(e => $('timeline').appendChild(fn(e)));
};
group('Education', list(P.education), e => el('div', 'entry',
  `<span class="when">${esc(e.when)}</span><div><h4>${esc(e.what)}</h4><p>${esc(e.where)}${e.note ? ', ' + esc(e.note) : ''}</p></div>`));
group('Achievements', list(P.certifications), c => el('div', 'entry single', `<div><p>${esc(c)}</p></div>`));
group('Experience', list(P.experience), e => el('div', 'entry',
  `<span class="when">${esc(e.when)}</span><div><h4>${esc(e.what)}</h4><p>${esc(e.where)}${e.note ? ', ' + esc(e.note) : ''}</p></div>`));
$('resumeBtn').href = P.resumeFile;

// Contact
$('contactForm').addEventListener('submit', async e => {
  e.preventDefault();
  const f = new FormData(e.target), st = $('status');
  if (P.formspree) {
    try {
      const r = await fetch(P.formspree, { method: 'POST', body: f, headers: { Accept: 'application/json' } });
      if (!r.ok) throw 0;
      e.target.reset(); st.textContent = 'Message sent. I’ll reply by email.';
    } catch { st.textContent = 'Message not sent. Email me directly at ' + P.email + '.'; }
    return;
  }
  const body = `${f.get('message')}\n\nFrom: ${f.get('name')} (${f.get('email')})`;
  location.href = `mailto:${P.email}?subject=${encodeURIComponent('Portfolio message from ' + f.get('name'))}&body=${encodeURIComponent(body)}`;
  st.textContent = 'Your email app should open with the message ready to send.';
});
const fLink = (k, v) => `<li><a href="${esc(v)}" target="_blank" rel="noopener">${esc(k)}</a></li>`;
$('footer').innerHTML = `<div class="footin">
  <div><h3>${esc(P.name)}</h3><p>${esc(P.role)}</p><p>${esc(P.location)}</p></div>
  <div><h4>Explore</h4><ul>${sections.slice(1).map(([id, l]) => `<li><a href="#${id}">${l}</a></li>`).join('')}</ul></div>
  <div><h4>Get in touch</h4><ul>
    <li><a href="mailto:${esc(P.email)}">${esc(P.email)}</a></li>
    <li><a href="tel:${esc(String(P.phone).replace(/\s/g, ''))}">${esc(P.phone)}</a></li>
    ${Object.entries(P.links || {}).filter(([, v]) => hasLink(v)).map(([k, v]) => fLink(k, v)).join('')}
  </ul></div>
</div>
<div class="footbar"><span>© ${new Date().getFullYear()} ${esc(P.name)}</span><span>Built with HTML, CSS and JavaScript</span></div>`;

// Theme toggle
const root = document.documentElement, tb = $('themeBtn');
const paint = () => { const d = root.dataset.theme === 'dark'; tb.textContent = d ? 'Light' : 'Dark'; tb.setAttribute('aria-label', d ? 'Switch to light theme' : 'Switch to dark theme'); };
let saved = null; try { saved = localStorage.getItem('theme'); } catch (e) {}
if (!saved && matchMedia('(prefers-color-scheme: dark)').matches) root.dataset.theme = 'dark';
paint();
tb.onclick = () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {} paint(); };

// Mobile menu
const mb = $('menuBtn'), nav = $('nav');
const setMenu = o => { nav.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); mb.textContent = o ? 'Close' : 'Menu'; };
mb.onclick = () => setMenu(!nav.classList.contains('open'));
nav.addEventListener('click', e => { if (e.target.tagName === 'A') setMenu(false); });

// Active link on scroll, and back to top
const navLinks = [...document.querySelectorAll('#navlist a')];
const io = new IntersectionObserver(es => es.forEach(en => {
  if (en.isIntersecting) navLinks.forEach(a => {
    const on = a.dataset.id === en.target.id;
    a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  });
}), { rootMargin: '-40% 0px -55% 0px' });
document.querySelectorAll('main section').forEach(s => io.observe(s));
const toTopBtn = $('toTop');
addEventListener('scroll', () => { toTopBtn.hidden = scrollY < 600; }, { passive: true });
toTopBtn.onclick = () => scrollTo({ top: 0 });
