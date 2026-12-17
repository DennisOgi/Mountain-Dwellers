/* Mountain Dwellers — site behaviour. No dependencies. */
(function () {
  'use strict';
  const C = window.MD_CONFIG || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const get = (path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), C);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  /* ------------------------------------------------ entrance */
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('loaded')));
  setTimeout(() => document.documentElement.classList.add('settled'), 3200);

  /* ------------------------------------------------ config bindings */
  $$('[data-cfg]').forEach((el) => { el.textContent = get(el.dataset.cfg) || ''; });
  $$('[data-href-cfg]').forEach((el) => { const v = get(el.dataset.hrefCfg); if (v) el.href = v; });
  $$('[data-social]').forEach((el) => { const v = C.socials?.[el.dataset.social]; v ? (el.href = v) : el.remove(); });
  $$('[data-yt-channel]').forEach((el) => { el.href = C.youtube?.channelUrl || C.socials?.youtube || '#'; });
  const fbLive = C.live?.facebookPageUrl ? C.live.facebookPageUrl.replace(/\/$/, '') + '/live' : '#';
  $$('[data-fb-link]').forEach((el) => { el.href = C.live?.facebookLiveVideoUrl || fbLive; });
  const mail = $('[data-mail]'); if (mail && C.church?.email) { mail.href = 'mailto:' + C.church.email; mail.textContent = C.church.email; }
  const tel = $('[data-tel]'); if (tel && C.church?.phone) { tel.href = 'tel:' + C.church.phone.replace(/[^\d+]/g, ''); tel.textContent = C.church.phone; }
  const prayer = $('[data-prayer]'); if (prayer && C.church?.email) prayer.href = `mailto:${C.church.email}?subject=${encodeURIComponent('Prayer request')}`;
  $$('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ------------------------------------------------ copy + toast */
  const toastEl = $('[data-toast]'); let toastT;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('is-on'), 2200); }
  async function copy(text, btn, label) {
    try { await navigator.clipboard.writeText(text); }
    catch { const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); }
    if (btn) { btn.classList.add('is-done'); setTimeout(() => btn.classList.remove('is-done'), 1800); }
    toast(label ? `${label} copied` : 'Copied');
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-copy],[data-copy-cfg]'); if (!b) return;
    const v = b.dataset.copy ?? get(b.dataset.copyCfg); copy(v, b, b.dataset.label || b.getAttribute('aria-label')?.replace(/^Copy /, '').replace(/^./, (c) => c.toUpperCase()));
  });

  /* ------------------------------------------------ nav */
  const nav = $('#nav'), toggle = $('.nav__toggle'), menu = $('#menu');
  let lastY = scrollY;
  function onScrollNav() {
    const y = scrollY;
    nav.classList.toggle('is-scrolled', y > 40);
    nav.classList.toggle('is-hidden', y > 600 && y > lastY + 4 && !menu.classList.contains('is-open'));
    if (y < lastY - 4) nav.classList.remove('is-hidden');
    lastY = y;
  }
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', open); toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('is-open', open); document.body.style.overflow = open ? 'hidden' : '';
  }
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ------------------------------------------------ altitude rail + active link */
  const sections = ['top', 'highest', 'about', 'live', 'sermons', 'book', 'gather', 'give'].map((id) => document.getElementById(id)).filter(Boolean);
  const rail = $('.rail'), railFill = $('.rail__fill'), altEl = $('[data-alt]'), stops = $$('.rail__stops li');
  const SUMMIT = 2828; // metres — a little nod to Mount Hermon (2,814 m) & Psalm 133
  function onScrollRail() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = Math.min(1, Math.max(0, scrollY / max));
    rail.classList.toggle('is-on', scrollY > innerHeight * .6);
    const mid = scrollY + innerHeight * .45;
    let idx = 0; sections.forEach((s, i) => { if (s.offsetTop <= mid) idx = i; });
    stops.forEach((li, i) => { li.classList.toggle('is-active', i === idx); li.classList.toggle('is-past', i <= idx); });
    if (stops[idx]) {
      const top = stops[0].offsetTop, h = stops[stops.length - 1].offsetTop - top;
      railFill.style.height = (stops[idx].offsetTop - top + (idx < stops.length - 1 ? ((mid - sections[idx].offsetTop) / Math.max(1, (sections[idx + 1]?.offsetTop || max) - sections[idx].offsetTop)) * (h / (stops.length - 1)) : 0)) + 'px';
    }
    altEl.textContent = Math.round(p * SUMMIT).toLocaleString();
    const light = ['sermons', 'gather'].includes(sections[idx]?.id);
    rail.classList.toggle('on-light', light);
    $$('.nav__links a').forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + sections[idx]?.id));
  }
  /* ------------------------------------------------ parallax mountains */
  const hero = $('.hero'), layers = $$('.scene .layer').map((el) => ({ el, d: +el.dataset.depth || 0 }));
  const heroInner = $('[data-hero-inner]'), glow = $('.scene__glow');
  const heroExtras = $$('.hero__next, .hero__cue');
  let heroOn = true, mx = 0, tx = 0, mRaf = 0;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  function parallax() {
    if (reduceMotion || !heroOn) return;
    const y = Math.min(scrollY, innerHeight * 1.2);
    // far ridges drift with the sky; near ridges rise past you — like climbing through the range
    layers.forEach(({ el, d }) => { el.style.transform = `translate3d(${(mx * d * 60).toFixed(1)}px, ${(-y * (.55 - d) * .9).toFixed(1)}px, 0)`; });
    if (glow) glow.style.transform = `translate3d(0, ${(y * .15).toFixed(1)}px, 0)`;
    const fade = Math.max(0, 1 - y / (innerHeight * .7)).toFixed(3);
    if (heroInner) { heroInner.style.transform = `translate3d(0, ${(y * .3).toFixed(1)}px, 0)`; heroInner.style.opacity = fade; }
    heroExtras.forEach((el) => { el.style.opacity = y > 0 ? fade : ''; });
  }
  if (finePointer && !reduceMotion) {
    addEventListener('pointermove', (e) => {
      tx = e.clientX / innerWidth - .5;
      if (!mRaf && heroOn) mRaf = requestAnimationFrame(function ease() {
        mx += (tx - mx) * .06; parallax();
        mRaf = Math.abs(tx - mx) > .001 ? requestAnimationFrame(ease) : 0;
      });
    }, { passive: true });
  }
  new IntersectionObserver(([e]) => { heroOn = e.isIntersecting; }).observe(hero);

  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { onScrollNav(); onScrollRail(); parallax(); ticking = false; }); } }, { passive: true });
  onScrollNav(); onScrollRail(); parallax();

  /* ------------------------------------------------ reveal on scroll */
  const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px', threshold: .08 });
  function observeReveals(root = document) { $$('.reveal:not(.is-in)', root).forEach((el, i) => { if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', (i % 4) * 0.08 + 's'); io.observe(el); }); }
  observeReveals();

  /* ------------------------------------------------ schedule / live state */
  const off = (() => { const m = /^([+-])(\d{2}):?(\d{2})$/.exec(C.utcOffset || '+00:00'); return m ? (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +m[3]) : 0; })();
  const services = (C.services || []).map((s) => ({ ...s, sh: s.start.split(':').map(Number), eh: s.end.split(':').map(Number) }));
  function occurrences(now = Date.now()) {
    // returns sorted upcoming/ongoing occurrences in UTC ms
    const local = new Date(now + off * 60000); const out = [];
    for (let d = -1; d < 8; d++) {
      const y = local.getUTCFullYear(), mo = local.getUTCMonth(), da = local.getUTCDate() + d;
      const dow = new Date(Date.UTC(y, mo, da)).getUTCDay();
      services.forEach((s) => {
        if (s.day !== dow) return;
        const start = Date.UTC(y, mo, da, s.sh[0], s.sh[1]) - off * 60000;
        const end = Date.UTC(y, mo, da, s.eh[0], s.eh[1]) - off * 60000;
        if (end > now) out.push({ s, start, end });
      });
    }
    return out.sort((a, b) => a.start - b.start);
  }
  const fmtChurch = (h, m) => { const ap = h >= 12 ? 'PM' : 'AM'; const hh = h % 12 || 12; return `${hh}:${String(m).padStart(2, '0')} ${ap}`; };
  const fmtLocal = (ts) => new Intl.DateTimeFormat(undefined, { weekday: 'long', hour: 'numeric', minute: '2-digit' }).format(new Date(ts));
  const visitorOffset = -new Date().getTimezoneOffset();

  function state(now = Date.now()) {
    const occ = occurrences(now);
    const current = occ.find((o) => o.s.live && o.start <= now && now < o.end);
    const next = occ.find((o) => o.start > now && o.s.live) || occ.find((o) => o.start > now);
    return { live: !!(C.live?.forceLive || current), current: current || (C.live?.forceLive ? next : null), next };
  }

  /* gather list */
  const timesEl = $('[data-times]');
  if (timesEl) timesEl.innerHTML = services.map((s, i) => {
    const t = fmtChurch(s.sh[0], s.sh[1]).split(' ');
    return `<li class="reveal" style="--d:${i * .1}s">${s.live ? '<span class="tag">Streamed</span>' : ''}
      <div class="day">${DAYS[s.day]}s</div>
      <div class="time">${t[0]}<small>${t[1]} ${esc(C.timezoneLabel || '')}</small></div>
      <div class="name">${esc(s.name)}</div><div class="note">${esc(s.note || '')}</div></li>`;
  }).join('');
  observeReveals(timesEl);

  /* live screen */
  const screen = $('[data-screen-state]');
  const ridgeSVG = `<svg class="screen__ridge" viewBox="0 0 1600 400" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="rg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2a68"/><stop offset="1" stop-color="#070b22"/></linearGradient></defs>
    <path d="M0 260 L170 170 L260 210 L420 90 L560 200 L700 120 L800 30 L900 130 L1040 80 L1180 190 L1300 120 L1450 210 L1600 150 V400 H0Z" fill="#26357f" opacity=".5"/>
    <path d="M0 330 L140 260 L300 310 L470 210 L640 300 L800 180 L980 290 L1160 220 L1340 300 L1600 240 V400 H0Z" fill="url(#rg)"/>
</svg>`;
  let mode = '';
  function renderScreen() {
    const st = state(); const root = document.documentElement;
    root.classList.toggle('is-live', st.live);
    const pill = $('[data-live-pill-text]'); if (pill) pill.textContent = st.live ? 'Live now' : 'Watch';
    const hl = $('[data-hero-live-text]'); if (hl) hl.textContent = st.live ? 'We’re live — join now' : 'Join us live';

    // inline "next gathering" in hero
    const nx = $('[data-next-inline]');
    if (nx && st.next) nx.innerHTML = st.live ? `<b>Live now · ${esc(st.current?.s.name || '')}</b>Join on Zoom or Facebook` :
      `Next gathering<b>${esc(st.next.s.name)} · ${DAYS[st.next.s.day]} ${fmtChurch(st.next.s.sh[0], st.next.s.sh[1])}</b>`;

    const wantMode = st.live ? 'live' : 'wait';
    if (wantMode === 'live' && mode !== 'live') {
      mode = 'live';
      const fbUrl = C.live?.facebookLiveVideoUrl, ytLive = C.live?.youtubeLive && C.youtube?.channelId;
      if (fbUrl) {
        screen.innerHTML = `<iframe title="Live service on Facebook" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" allowfullscreen
          src="https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(fbUrl)}&show_text=false&width=1280&height=720&autoplay=true"></iframe>`;
      } else if (ytLive) {
        screen.innerHTML = `<iframe title="Live service on YouTube" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen
          src="https://www.youtube-nocookie.com/embed/live_stream?channel=${encodeURIComponent(C.youtube.channelId)}&autoplay=1"></iframe>`;
      } else {
        screen.innerHTML = `${ridgeSVG}<div class="screen__inner">
          <div class="screen__badge live"><span class="dot"></span>Live now</div>
          <h3 class="screen__title">${esc(st.current?.s.name || 'We’re gathered')}</h3>
          <p class="screen__when">The service has begun. Come in — you’re right on time.</p>
          <div class="screen__actions">
            <a class="btn btn--gold" href="${esc(C.live?.zoomUrl || '#')}" target="_blank" rel="noopener">Join on Zoom</a>
            <a class="btn btn--ghost" href="${esc(fbLive)}" target="_blank" rel="noopener">Watch on Facebook</a>
          </div></div>`;
      }
    } else if (wantMode === 'wait') {
      if (mode !== 'wait') {
        mode = 'wait';
        const n = st.next;
        const localNote = n && visitorOffset !== off ? ` · <span title="Your local time">${esc(fmtLocal(n.start))} your time</span>` : '';
        screen.innerHTML = `${ridgeSVG}<div class="screen__inner">
          <div class="screen__badge"><span class="dot"></span>Next live gathering</div>
          <h3 class="screen__title">${esc(n?.s.name || 'Stay tuned')}</h3>
          <p class="screen__when">${n ? `${DAYS[n.s.day]} · ${fmtChurch(n.s.sh[0], n.s.sh[1])} ${esc(C.timezoneLabel || '')}${localNote}` : ''}</p>
          <div class="countdown" role="timer" aria-live="off">
            <div><b data-cd="d">0</b><span>Days</span></div><div><b data-cd="h">00</b><span>Hours</span></div>
            <div><b data-cd="m">00</b><span>Min</span></div><div><b data-cd="s">00</b><span>Sec</span></div>
          </div></div>`;
      }
      tickCountdown(st.next);
    }
  }
  function tickCountdown(n) {
    if (!n) return;
    let d = Math.max(0, n.start - Date.now()) / 1000;
    const vals = { d: Math.floor(d / 86400), h: Math.floor(d % 86400 / 3600), m: Math.floor(d % 3600 / 60), s: Math.floor(d % 60) };
    $$('[data-cd]', screen).forEach((el) => { const k = el.dataset.cd; const v = k === 'd' ? String(vals.d) : String(vals[k]).padStart(2, '0'); if (el.textContent !== v) el.textContent = v; });
  }
  renderScreen(); setInterval(renderScreen, 1000);

  /* add to calendar (.ics, weekly recurring) */
  $('[data-ics]')?.addEventListener('click', () => {
    const occ = occurrences().find((o) => o.s.live) ; if (!occ) return;
    const z = (ts) => new Date(ts).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mountain Dwellers//Live//EN', 'BEGIN:VEVENT',
      `UID:${occ.start}@mountaindwellers`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(occ.start)}`, `DTEND:${z(occ.end)}`, 'RRULE:FREQ=WEEKLY',
      `SUMMARY:${occ.s.name} — Mountain Dwellers (Live)`,
      `DESCRIPTION:Join on Zoom: ${C.live?.zoomUrl || ''}\\nMeeting ID: ${C.live?.zoomMeetingId || ''}\\nPasscode: ${C.live?.zoomPasscode || ''}\\nFacebook: ${fbLive}`,
      `URL:${location.href.split('#')[0]}#live`, 'BEGIN:VALARM', 'TRIGGER:-PT15M', 'ACTION:DISPLAY', 'DESCRIPTION:Service starts soon', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'mountain-dwellers-service.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('Calendar invite downloaded');
  });
  const icsBtn = $('[data-ics] span'); const firstLive = services.find((s) => s.live); if (icsBtn && firstLive) icsBtn.textContent = `Add ${firstLive.name} to my calendar`;

  /* ------------------------------------------------ giving */
  const accEl = $('[data-accounts]');
  if (accEl) {
    accEl.innerHTML = (C.giving?.accounts || []).map((a, i) => {
      const rows = [['Bank', a.bank], ['Account name', a.accountName], ['Currency', a.currency], ...(a.extra || []).map((x) => [x.k, x.v])].filter((r) => r[1]);
      const all = [`${a.label}`, `Bank: ${a.bank}`, `Account name: ${a.accountName}`, `Account number: ${a.accountNumber}`, ...rows.slice(2).map((r) => `${r[0]}: ${r[1]}`)].join('\n');
      return `<article class="acct reveal" style="--d:${i * .12}s">
        <div class="acct__top"><span class="acct__label">${esc(a.label)}</span><svg class="acct__mark" viewBox="0 0 885 495" aria-hidden="true"><use href="#mark"/></svg></div>
        <div class="acct__number"><span>${esc(a.accountNumber)}</span><button class="copy" data-copy="${esc(String(a.accountNumber).replace(/\s/g, ''))}" data-label="Account number" aria-label="Copy account number"></button></div>
        <dl>${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd><span>${esc(v)}</span><button class="copy" data-copy="${esc(v)}" data-label="${esc(k)}" aria-label="Copy ${esc(k)}"></button></dd></div>`).join('')}</dl>
        <button class="acct__all" data-copy="${esc(all)}" data-label="All details">Copy all details</button>
      </article>`;
    }).join('');
    observeReveals(accEl);
    const note = $('[data-give-note]'); if (note) note.textContent = C.giving?.note || '';
    // gentle 3D tilt + light that follows the pointer
    if (!reduceMotion && matchMedia('(hover: hover)').matches) $$('.acct', accEl).forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.transform = `rotateX(${(.5 - y) * 6}deg) rotateY(${(x - .5) * 8}deg) translateY(-4px)`;
        card.style.setProperty('--mx', x * 100 + '%'); card.style.setProperty('--my', y * 100 + '%');
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  /* ------------------------------------------------ sermons */
  const grid = $('[data-grid]'), chipsEl = $('[data-chips]'), searchEl = $('[data-search]'), moreBtn = $('[data-more]'), featuredEl = $('[data-featured]');
  const PAGE = 9; let all = [], filter = 'All', query = '', shown = PAGE, isDemo = false;

  const DEMO = [
    ['The Highest Place', 'Ascent', 'Isaiah 2:1-5', 52], ['I Will Lift Up Mine Eyes', 'Ascent', 'Psalm 121', 47],
    ['Who May Ascend?', 'Ascent', 'Psalm 24', 44], ['Prayers Rising as Incense', 'Upper Room', 'Psalm 141:2', 38],
    ['The Upper Room', 'Upper Room', 'Acts 1:12-14', 41], ['When Heaven Answers by Fire', 'Upper Room', '1 Kings 18', 55],
    ['A City Set on a Hill', 'Kingdom Come', 'Matthew 5:14-16', 46], ['Thy Kingdom Come', 'Kingdom Come', 'Matthew 6:9-13', 49],
    ['All Nations Shall Flow', 'Kingdom Come', 'Micah 4:1-2', 43], ['Dwelling in the Secret Place', 'Dwelling Place', 'Psalm 91', 51],
    ['One Thing Have I Desired', 'Dwelling Place', 'Psalm 27:4', 39], ['Transfigured on the Mountain', 'Dwelling Place', 'Matthew 17:1-9', 48],
  ].map(([title, series, scripture, min], i) => {
    const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 7) % 7) - i * 7);
    return { id: '', title, series, scripture, speaker: 'Mountain Dwellers', date: d.toISOString().slice(0, 10), duration: `${min}:${String((i * 17) % 60).padStart(2, '0')}`, demo: true };
  });

  const seriesFromTitle = (t) => { const m = /^(.+?)\s*[|–—:-]\s+(.+)$/.exec(t); return m && m[1].length < 32 ? [m[1].trim(), m[2].trim()] : [null, t]; };

  async function loadSermons() {
    const yt = C.youtube || {};
    if (yt.apiKey && yt.channelId) {
      try {
        const pl = 'UU' + yt.channelId.slice(2);
        const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=${Math.min(50, yt.maxResults || 24)}&playlistId=${pl}&key=${yt.apiKey}`;
        const res = await fetch(url); if (!res.ok) throw new Error(res.status);
        const data = await res.json();
        const items = (data.items || []).filter((it) => it.snippet?.title && !/^(Private|Deleted) video$/i.test(it.snippet.title));
        if (items.length) return items.map((it) => {
          const sn = it.snippet, th = sn.thumbnails || {}; const [series, title] = seriesFromTitle(sn.title);
          const sc = /(?:[1-3]\s)?[A-Z][a-z]+\s\d+(?::\d+(?:-\d+)?)?/.exec(sn.description || '');
          return { id: it.contentDetails.videoId, title, series: series || 'Sermons', scripture: sc ? sc[0] : '', speaker: '', date: (it.contentDetails.videoPublishedAt || sn.publishedAt || '').slice(0, 10),
            thumb: (th.maxres || th.standard || th.high || th.medium || {}).url };
        });
      } catch (e) { console.warn('YouTube API failed, falling back', e); }
    }
    if (C.sermons?.length) return C.sermons.map((s) => ({ series: 'Sermons', ...s, thumb: s.thumb || (s.id ? `https://i.ytimg.com/vi/${s.id}/hqdefault.jpg` : '') }));
    isDemo = true; return DEMO;
  }

  function hash(str) { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
  const PALETTES = [['#1d2a68', '#3b4ea8'], ['#13204f', '#51a3dc'], ['#1b1f4a', '#a07c1c'], ['#22306f', '#6b5bb0'], ['#0f1a45', '#2f7fb8']];
  function ridge(seed) {
    let r = seed, pts = []; const rnd = () => ((r = Math.imul(r ^ (r >>> 15), 2246822507) ^ Math.imul(r ^ (r >>> 13), 3266489909)) >>> 0) / 4294967296;
    const peakX = 25 + rnd() * 50;
    for (let x = 0; x <= 100; x += 4) { const dist = Math.abs(x - peakX); pts.push(`${x},${(18 + dist * .9 + rnd() * 14).toFixed(1)}`); }
    const back = pts.map((p) => { const [x, y] = p.split(','); return `${x},${(+y * .7 + 10 + rnd() * 6).toFixed(1)}`; }).join(' ');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><polygon points="0,100 ${back} 100,100" fill="#26357f" opacity=".55"/><polygon points="0,100 ${pts.join(' ')} 100,100" fill="#070b22"/></svg>`;
    return `url(data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29')})`;
  }
  function media(s, big) {
    if (s.thumb) return `<img src="${esc(s.thumb)}" alt="" loading="${big ? 'eager' : 'lazy'}" decoding="async">`;
    const h = hash(s.title), [c1, c2] = PALETTES[h % PALETTES.length];
    const inner = big ? `<svg class="cover__mark" viewBox="0 0 885 495" aria-hidden="true"><use href="#mark"/></svg><span class="cover__series">${esc(s.series || 'Sermon')}</span>`
                      : `<span>${esc(s.title)}<small>${esc(s.scripture || '')}</small></span>`;
    return `<div class="cover${big ? ' cover--big' : ''}" style="--c1:${c1};--c2:${c2};--ridge:${ridge(h)}">${inner}</div>`;
  }
  const fmtDate = (d) => { if (!d) return ''; const x = new Date(d + 'T12:00:00'); return isNaN(x) ? d : x.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); };

  function renderFeatured(s) {
    if (!s) { featuredEl.remove(); return; }
    featuredEl.innerHTML = `<div class="featured__media" role="button" tabindex="0" aria-label="Play ${esc(s.title)}">${media(s, true)}<span class="play" aria-hidden="true"></span></div>
      <div class="featured__body"><div class="featured__tag">Latest message${s.series ? ' · ' + esc(s.series) : ''}</div>
      <h3 class="featured__title">${esc(s.title)}</h3>
      <p class="featured__meta">${[s.speaker, fmtDate(s.date)].filter(Boolean).map(esc).join(' · ')}${s.scripture ? `<br><em>${esc(s.scripture)}</em>` : ''}</p>
      <div><button class="btn btn--gold" data-play-featured>Watch now</button></div></div>`;
    const m = $('.featured__media', featuredEl);
    const play = () => { if (!s.id) return openModal(s); m.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(s.id)}?autoplay=1&rel=0&modestbranding=1" title="${esc(s.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`; m.removeAttribute('role'); };
    m.addEventListener('click', play, { once: true }); m.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); } });
    $('[data-play-featured]', featuredEl).addEventListener('click', play);
  }

  function renderChips() {
    const series = ['All', ...new Set(all.map((s) => s.series).filter(Boolean))];
    if (series.length < 3) { chipsEl.innerHTML = ''; return; }
    chipsEl.innerHTML = series.map((s) => `<button class="chip" role="tab" aria-selected="${s === filter}" data-series="${esc(s)}">${esc(s)}</button>`).join('');
  }
  chipsEl.addEventListener('click', (e) => { const b = e.target.closest('[data-series]'); if (!b) return; filter = b.dataset.series; shown = PAGE; renderChips(); renderGrid(); });
  let qt; searchEl.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => { query = searchEl.value.trim().toLowerCase(); shown = PAGE; renderGrid(); }, 140); });
  moreBtn.addEventListener('click', () => { shown += PAGE; renderGrid(true); });

  function list() {
    return all.slice(1).concat(filter !== 'All' || query ? [all[0]] : []).filter((s) =>
      (filter === 'All' || s.series === filter) && (!query || `${s.title} ${s.series} ${s.scripture} ${s.speaker}`.toLowerCase().includes(query)));
  }
  function renderGrid(append) {
    const items = list(); const start = append ? grid.children.length : 0;
    const html = items.slice(start, shown).map((s, i) => `<button class="tile" style="--i:${i}" data-idx="${all.indexOf(s)}">
      <div class="tile__media">${media(s)}<span class="play" aria-hidden="true"></span>${s.duration ? `<span class="tile__dur">${esc(s.duration)}</span>` : ''}</div>
      ${s.series ? `<span class="tile__series">${esc(s.series)}</span>` : ''}<h3 class="tile__title">${esc(s.title)}</h3>
      <div class="tile__meta">${[fmtDate(s.date), s.scripture].filter(Boolean).map(esc).join(' · ')}</div></button>`).join('');
    if (append) grid.insertAdjacentHTML('beforeend', html); else grid.innerHTML = html;
    moreBtn.hidden = items.length <= shown;
    $('[data-empty]').hidden = items.length > 0;
  }
  grid.addEventListener('click', (e) => { const t = e.target.closest('[data-idx]'); if (t) openModal(all[+t.dataset.idx]); });

  /* modal */
  const modal = $('[data-modal]'), mPlayer = $('[data-modal-player]'), mMeta = $('[data-modal-meta]');
  function openModal(s) {
    mPlayer.innerHTML = s.id
      ? `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(s.id)}?autoplay=1&rel=0&modestbranding=1" title="${esc(s.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`
      : `${media(s, true)}<div class="modal__demo" style="background:rgba(7,11,34,.7)"><div><strong>This is a sample sermon</strong>Connect the Mountain Dwellers YouTube channel in <code>js/config.js</code> and the real messages will play here.</div></div>`;
    mMeta.innerHTML = `<h3>${esc(s.title)}</h3><p>${[s.series, s.speaker, fmtDate(s.date), s.scripture].filter(Boolean).map(esc).join(' · ')}</p>`;
    modal.showModal();
  }
  function closeModal() { modal.close(); }
  modal.addEventListener('close', () => { mPlayer.innerHTML = ''; });
  modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('[data-close]')) closeModal(); });

  loadSermons().then((items) => {
    all = items.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    $('[data-demo-note]').hidden = !isDemo;
    renderFeatured(all[0]); renderChips(); renderGrid();
  });
})();
