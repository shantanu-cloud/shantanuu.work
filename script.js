{
const $ = id => document.getElementById(id);
const V = 9 / 16, W = 16 / 9;

// To add a video: put it in videos/, a 6 second silent copy in previews/, a cover in posters/, then add a line here.
// file, title, what was done, length, shape, columns out of 24, tilt
const recent = [
  ['trailer-standards', 'Podcast trailer, Standards', 'Every line turned into a picture: glowing words, cut outs, type', '1:01', W, 24, 0],
  ['trailer-freedom', 'Podcast trailer, Freedom', 'Film texture, animated words, neon titles', '0:36', 4 / 3, 10, -1.6],
  ['trailer-never-again', 'Podcast trailer, Never again', 'Kinetic type, halftone stills, one accent colour', '0:24', W, 14, 1],
  ['reel-one-recording', 'Talking head reel', 'Elegant serif captions, floating cards', '0:27', V, 6, 1.4],
  ['reel-the-goal', 'Podcast reel, The goal', 'Glow captions, 3D objects, name card', '0:29', V, 6, -1.2],
  ['reel-line-of-code', 'Split screen reel', 'B roll matched to every line', '0:30', V, 6, 1.7],
];
const earlier = [
  ['reel-superfood', 'Health reel, superfood', '3D anatomy, word captions', '1:09', V],
  ['reel-22-hours', 'Story short, 22 hours', 'Movie b roll, title hook', '0:50', V],
  ['long-form', 'Long YouTube video', 'Multicam, animated charts', '2:16', W],
  ['reel-zero-maida', 'React reel, Zero Maida', 'Split screen, food b roll', '1:07', V],
  ['story-elon-musk', 'Photo story, Elon Musk', 'Archive photos brought to life in After Effects', '0:28', 4 / 3],
  ['reel-motion', 'Motion graphics video', 'Step cards and diagrams', '0:35', V],
  ['reel-background-story', 'Health reel, gluten', 'Punch ins, keyword captions', '1:24', V],
  ['reel-retirement', 'Podcast short, retirement', 'Two speaker layout', '0:54', V],
  ['reel-podcast-cut', 'Podcast clip', 'Wide shot cut to vertical', '0:56', V],
];
const all = [...recent, ...earlier];

const shot = ([f, t, , d]) => `<span class="shot"><img src="posters/${f}.webp" alt="" loading="lazy"><i>${d}</i></span>`;
const cap = ([, t, s]) => `<span class="cap"><b>${t}</b>${s}</span>`;
$('prints').innerHTML = recent.map((v, i) =>
  `<button class="print ${v[4] > 1 ? 'w' : 'v'}" id="v${i}" data-i="${i}" aria-label="Play ${v[1]}" style="--a:${v[4]};--c:${v[5]};--r:${v[6]}deg">${shot(v)}${cap(v)}</button>`).join('');
$('reel').innerHTML = earlier.map((v, i) =>
  `<button class="cell" id="v${i + recent.length}" data-i="${i + recent.length}" aria-label="Play ${v[1]}" style="--a:${v[4]}">${shot(v)}${cap(v)}</button>`).join('');

$('tools').innerHTML = [
  ['premiere', 'Premiere Pro'], ['aftereffects', 'After Effects'], ['photoshop', 'Photoshop'],
  ['claude', 'Claude'], ['chatgpt', 'ChatGPT'], ['grok', 'Grok'],
].map(([f, n]) => `<li><span><img src="assets/${f}-c.svg" alt=""></span>${n}</li>`).join('');

// name, what it does, clips as [left %, width %, colour, text]
$('tracks').innerHTML = [
  ['Captions', 'Two or three words at a time, key word in colour', [[1, 13, '#8a681c', 'Hook'], [18, 9, '#5c4a1e'], [30, 12, '#8a681c', 'Key word'], [46, 10, '#5c4a1e'], [60, 13, '#8a681c', 'Number'], [77, 8, '#5c4a1e'], [88, 11, '#8a681c', 'End line']]],
  ['B roll and graphics', 'One picture for each line, never a random filler', [[14, 9, '#3a6f55', 'B roll'], [25, 8, '#3a6f55', 'B roll'], [44, 13, '#655399', 'Motion'], [62, 9, '#3a6f55', 'B roll'], [74, 11, '#655399', 'Chart']]],
  ['Speaker', 'Breaths and filler cut, punch in on strong lines', [[0, 18, '#33528a', 'Wide'], [18.4, 13, '#4569ab', 'Punch in'], [31.8, 21, '#33528a', 'Wide'], [53.2, 15, '#4569ab', 'Punch in'], [68.6, 31.400, '#33528a', 'Wide']]],
  ['Clicks and hits', 'A soft click on each cut, an impact on each turn', [14, 23, 25, 33, 44, 57, 62, 71, 74, 85].map(x => [x, .45, '', '', 1])],
  ['Music', 'A new track when the story changes', [[0, 43, '#8f5030', 'Tension'], [43.6, 30, '#80405f', 'Build'], [74.200, 25.800, '#8f5030', 'Release']]],
].map(([n, d, c]) => `<div class="trk"><p><b>${n}</b>${d}</p><div class="lane" aria-hidden="true">${c.map(([l, w, k, t = '', tk]) => `<span class="${tk ? 'tk' : ''}" style="--l:${l}%;--w:${w}%;--k:${k || '#1c2130'}">${t}</span>`).join('')}</div></div>`).join('') + '<div class="head" aria-hidden="true"><i></i></div>';
// a clip too short for its label shows none, like a real timeline
const fit = () => document.querySelectorAll('.lane span').forEach(s => s.classList.toggle('sm', s.scrollWidth > s.clientWidth));
const lanes = new ResizeObserver(fit); lanes.observe($('tracks')); document.fonts.ready.then(fit);

// silent previews run only while a print is on screen
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches || navigator.connection?.saveData;
if (!calm) {
  const seen = new IntersectionObserver(es => es.forEach(({ target: b, isIntersecting: on }) => {
    let v = b.querySelector('video');
    if (on && !v) {
      v = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, src: `previews/${all[b.dataset.i][0]}.mp4` });
      v.style.opacity = 0; v.addEventListener('playing', () => { v.style.opacity = 1; }, { once: true });
      b.querySelector('img').after(v);
    }
    if (v) on ? v.play().catch(() => {}) : v.pause();
  }), { threshold: .45 });
  document.querySelectorAll('[data-i]').forEach(b => seen.observe(b));
}

// player
const dlg = $('player'), vid = $('vid'); let at = 0;
const show = i => {
  at = (i + all.length) % all.length; const [f, t, s, , a] = all[at];
  $('pt').textContent = t; $('ps').textContent = s;
  dlg.style.setProperty('--a', a); dlg.style.setProperty('--n', a);
  vid.poster = `posters/${f}.webp`; vid.src = `videos/${f}.mp4`; vid.play().catch(() => {});
};
document.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { dlg.showModal(); show(+b.dataset.i); } });
$('pv').onclick = () => show(at - 1); $('nx').onclick = () => show(at + 1); $('close').onclick = () => dlg.close();
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener('close', () => { vid.pause(); vid.removeAttribute('src'); vid.load(); });
dlg.addEventListener('keydown', e => { if (e.target !== vid && /Arrow(Left|Right)/.test(e.key)) show(at + (e.key === 'ArrowLeft' ? -1 : 1)); });

// film strip buttons and keys
const reel = $('reel'), move = d => reel.scrollBy({ left: d * reel.clientWidth * .7, behavior: calm ? 'auto' : 'smooth' });
$('prev').onclick = () => move(-1); $('next').onclick = () => move(1);
reel.addEventListener('keydown', e => { if (e.target === reel && /Arrow(Left|Right)/.test(e.key)) { e.preventDefault(); move(e.key === 'ArrowLeft' ? -1 : 1); } });

// copy email
$('copy').onclick = async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText('shantanupanwarx@gmail.com'); b.textContent = 'Copied'; } catch { b.textContent = 'Select it above'; }
  setTimeout(() => { b.textContent = 'Copy email'; }, 1800);
};

// the badge swings on its lanyard: drops in on load, sways when you brush or drag it
const badge = $('badge');
if (!calm) {
  const rest = -6; let ang = 9, vel = 0, raf = 0, last = 0, held = null;
  const tick = t => {
    const dt = Math.min(.032, (t - last) / 1000 || .016); last = t;
    if (!held) { vel += (-(ang - rest) * 26 - vel * 1.700) * dt; ang += vel * dt; }
    badge.style.transform = `rotate(${ang.toFixed(2)}deg)`;
    raf = held || Math.abs(vel) > .05 || Math.abs(ang - rest) > .03 ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  badge.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { held = { x: e.clientX, a: ang }; badge.setPointerCapture(e.pointerId); e.preventDefault(); wake(); } else { vel += 34; wake(); } });
  badge.addEventListener('pointermove', e => {
    if (held) { const n = Math.max(-24, Math.min(20, held.a - (e.clientX - held.x) / 8)); vel = (n - ang) * 12; ang = n; } else if (e.pointerType === 'mouse') { vel -= Math.max(-6, Math.min(6, e.movementX * .5)); wake(); }
  });
  ['pointerup', 'pointercancel'].forEach(n => badge.addEventListener(n, () => { held = null; }));
  wake();
}
}
