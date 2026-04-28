/* HR WorkTech Summit Indonesia 2026 — interactions */
(function(){
  const $  = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
  const D = window.SUMMIT_DATA;

  /* NAV scroll state */
  const nav = $('#nav');
  const onScroll = () => {
    if (window.scrollY > 40) nav.classList.add('is-scrolled');
    else nav.classList.remove('is-scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Cursor glow */
  const glow = $('.cursor-glow');
  let gx = window.innerWidth / 2, gy = window.innerHeight / 2;
  let tx = gx, ty = gy;
  window.addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; });
  (function tick(){
    gx += (tx - gx) * 0.08;
    gy += (ty - gy) * 0.08;
    glow.style.transform = `translate(${gx}px, ${gy}px) translate(-50%, -50%)`;
    requestAnimationFrame(tick);
  })();

  /* Ambient canvas: particles + lines */
  const canvas = $('#ambient');
  const ctx = canvas.getContext('2d');
  let W, H, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let particles = [];
  function resize(){
    W = canvas.width = window.innerWidth * dpr;
    H = canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
  }
  window.addEventListener('resize', resize);
  resize();

  function initParticles(){
    particles = [];
    const n = Math.min(70, Math.floor(window.innerWidth / 22));
    for (let i = 0; i < n; i++){
      particles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.15 * dpr,
        vy: (Math.random() - 0.5) * 0.15 * dpr,
        r: (Math.random() * 1.2 + 0.3) * dpr,
        a: Math.random() * 0.5 + 0.15
      });
    }
  }
  initParticles();

  let mouseX = W/2, mouseY = H/2;
  window.addEventListener('pointermove', e => {
    mouseX = e.clientX * dpr; mouseY = e.clientY * dpr;
  });

  function drawAmbient(){
    ctx.clearRect(0, 0, W, H);
    const mdx = (W/2 - mouseX) * 0.02;
    const mdy = (H/2 - mouseY) * 0.02;

    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
      ctx.beginPath();
      ctx.arc(p.x + mdx, p.y + mdy, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(127,189,255,${p.a * 0.6})`;
      ctx.fill();
    });

    for (let i = 0; i < particles.length; i++){
      for (let j = i+1; j < particles.length; j++){
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d = Math.sqrt(dx*dx + dy*dy);
        const maxD = 160 * dpr;
        if (d < maxD){
          const o = (1 - d/maxD) * 0.10;
          ctx.beginPath();
          ctx.moveTo(a.x + mdx, a.y + mdy);
          ctx.lineTo(b.x + mdx, b.y + mdy);
          ctx.strokeStyle = `rgba(75,161,248,${o})`;
          ctx.lineWidth = 0.5 * dpr;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(drawAmbient);
  }
  drawAmbient();

  /* Hero typewriter */
  const tw = $('#typewriter');
  const words = ['Where', 'When', 'How'];
  let wIdx = 0, cIdx = 0, deleting = false;
  function typeLoop(){
    const word = words[wIdx];
    if (!deleting){
      cIdx++;
      tw.textContent = word.slice(0, cIdx);
      if (cIdx === word.length){
        deleting = true;
        setTimeout(typeLoop, 1800);
        return;
      }
      setTimeout(typeLoop, 90);
    } else {
      cIdx--;
      tw.textContent = word.slice(0, cIdx);
      if (cIdx === 0){
        deleting = false;
        wIdx = (wIdx + 1) % words.length;
        setTimeout(typeLoop, 300);
        return;
      }
      setTimeout(typeLoop, 42);
    }
  }
  setTimeout(typeLoop, 800);

  /* About slideshow */
  (function slideshow(){
    const ss = $('#aboutSlideshow');
    if (!ss) return;
    const imgs = $$('.slideshow__img', ss);
    const dotsWrap = $('#slideshowDots');
    if (dotsWrap){
      dotsWrap.innerHTML = imgs.map((_, i) =>
        `<span class="slideshow__dot${i === 0 ? ' is-active' : ''}"></span>`).join('');
    }
    const dots = $$('.slideshow__dot');
    let i = 0;
    setInterval(() => {
      imgs[i].classList.remove('is-active');
      if (dots[i]) dots[i].classList.remove('is-active');
      i = (i + 1) % imgs.length;
      imgs[i].classList.add('is-active');
      if (dots[i]) dots[i].classList.add('is-active');
    }, 3500);
  })();

  /* Countdown — 19 November 2026, 09:00 WIB */
  const target = new Date('2026-11-19T09:00:00+07:00').getTime();
  const cd = {
    d: $('[data-u=d]'), h: $('[data-u=h]'),
    m: $('[data-u=m]'), s: $('[data-u=s]')
  };
  function pad(n, w=2){ return String(n).padStart(w, '0'); }
  function tickCountdown(){
    const now = Date.now();
    let diff = Math.max(0, target - now);
    const d = Math.floor(diff / (1000*60*60*24));
    diff -= d * 1000*60*60*24;
    const h = Math.floor(diff / (1000*60*60));
    diff -= h * 1000*60*60;
    const m = Math.floor(diff / (1000*60));
    diff -= m * 1000*60;
    const s = Math.floor(diff / 1000);
    cd.d.textContent = pad(d, 3);
    cd.h.textContent = pad(h);
    cd.m.textContent = pad(m);
    cd.s.textContent = pad(s);
  }
  tickCountdown();
  setInterval(tickCountdown, 1000);

  /* Stat counters */
  const statIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const num = el.querySelector('.stats__num');
      const target = +el.dataset.count;
      const suffix = el.dataset.suffix || '';
      const dur = 1600;
      const start = performance.now();
      function run(t){
        const p = Math.min(1, (t - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        num.textContent = Math.floor(target * eased) + (p === 1 ? suffix : '');
        if (p < 1) requestAnimationFrame(run);
        else num.textContent = target + suffix;
      }
      requestAnimationFrame(run);
      statIO.unobserve(el);
    });
  }, { threshold: 0.4 });
  $$('.stats__item').forEach(el => statIO.observe(el));

  /* Render speakers */
  (function renderSpeakers(){
    const grid = $('#speakersGrid');
    const VISIBLE = 12;
    grid.innerHTML = D.speakers.map((s, i) => {
      const hidden = i >= VISIBLE ? ' is-hidden' : '';
      return `
        <article class="speaker${hidden}" data-spk-i="${i}" tabindex="0" role="button" aria-label="View biography of ${s.name}">
          <div class="speaker__portrait">
            <img class="speaker__avatar" src="assets/speaker.png" alt="${s.name}" />
            <span class="speaker__tag">${String(i+1).padStart(2,'0')} / ${D.speakers.length}</span>
            <div class="speaker__sheen"></div>
          </div>
          <h3 class="speaker__name">${s.name}</h3>
          <p class="speaker__role">${s.title}</p>
          <p class="speaker__org">${s.org}</p>
        </article>`;
    }).join('');

    /* Speaker bio modal */
    const BIO = `Elon Musk is a globally recognized entrepreneur, engineer, and business magnate known for leading groundbreaking innovations across multiple industries. Born on June 28, 1971, in Pretoria, South Africa, he later moved to the United States to pursue higher education and entrepreneurial ambitions. Musk first gained prominence as a co-founder of Zip2, a software company, and later played a key role in the creation of X.com, which evolved into PayPal and was eventually acquired by eBay.||He is the founder, CEO, and chief engineer of SpaceX, where he has revolutionized space technology by developing reusable rockets and advancing plans for human colonization of Mars. Musk is also the CEO of Tesla, a leading electric vehicle and clean energy company that has accelerated the global transition to sustainable energy through innovative car design, battery technology, and energy solutions.||Beyond these ventures, Musk has been involved in several ambitious projects, including Neuralink, which focuses on brain-computer interfaces, and The Boring Company, aimed at developing underground transportation systems. Known for his bold vision and risk-taking approach, Musk continues to shape industries ranging from space exploration to artificial intelligence, making him one of the most influential figures in modern technology and business.`;
    const bioModal = document.createElement('div');
    bioModal.className = 'spk-modal';
    bioModal.id = 'spkModal';
    bioModal.innerHTML = `
      <div class="spk-modal__back"></div>
      <div class="spk-modal__card glass-3d" role="dialog" aria-modal="true">
        <button class="spk-modal__close" aria-label="Close">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
        <div class="spk-modal__grid">
          <div class="spk-modal__photo"><img id="spkModalPhoto" src="assets/speaker.png" alt="" /></div>
          <div class="spk-modal__body">
            <span class="eyebrow eyebrow--accent" id="spkModalRole"></span>
            <h3 class="spk-modal__name" id="spkModalName"></h3>
            <p class="spk-modal__org" id="spkModalOrg"></p>
            <div class="spk-modal__bio" id="spkModalBio"></div>
          </div>
        </div>
      </div>`;
    document.body.appendChild(bioModal);
    const closeBtn = bioModal.querySelector('.spk-modal__close');
    const back = bioModal.querySelector('.spk-modal__back');
    function openBio(idx){
      const s = D.speakers[idx];
      if (!s) return;
      bioModal.querySelector('#spkModalName').textContent = s.name;
      bioModal.querySelector('#spkModalRole').textContent = s.title;
      bioModal.querySelector('#spkModalOrg').textContent = s.org;
      bioModal.querySelector('#spkModalBio').innerHTML = BIO.split('||').map(p => `<p>${p}</p>`).join('');
      bioModal.classList.add('is-open');
      document.documentElement.style.overflow = 'hidden';
    }
    function closeBio(){
      bioModal.classList.remove('is-open');
      document.documentElement.style.overflow = '';
    }
    grid.addEventListener('click', e => {
      const card = e.target.closest('.speaker');
      if (!card || !grid.contains(card)) return;
      openBio(+card.dataset.spkI);
    });
    grid.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const card = e.target.closest('.speaker');
      if (!card) return;
      e.preventDefault();
      openBio(+card.dataset.spkI);
    });
    closeBtn.addEventListener('click', closeBio);
    back.addEventListener('click', closeBio);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && bioModal.classList.contains('is-open')) closeBio(); });

    const toggle = $('#speakersToggle');
    const tLabel = $('.speakers__toggle-label', toggle);
    const tIcon  = $('.speakers__toggle-icon', toggle);
    if (D.speakers.length <= VISIBLE){
      toggle.style.display = 'none';
    } else {
      toggle.addEventListener('click', () => {
        const expanded = grid.classList.toggle('is-expanded');
        toggle.setAttribute('aria-expanded', String(expanded));
        tLabel.textContent = expanded ? 'Show less' : 'Show all speakers';
        tIcon.classList.toggle('is-rot', expanded);
      });
    }
  })();

  /* Render agenda */
  (function renderAgenda(){
    const tl = $('#agendaTimeline');
    tl.innerHTML = D.agenda.map((a, i) => {
      const hasBody = !!(a.d || a.sp);
      const kClass = ({
        "Keynote":"keynote","Panel":"panel","Fireside":"panel",
        "Break":"break","Opening":"break","Closing":"break","End":"break",
        "Dinner":"break",
        "Tech Talk":""
      })[a.k] || '';
      const kMod = kClass ? `ag-item__kind--${kClass}` : '';
      const body = hasBody ? `
        <div class="ag-item__body">
          ${a.d ? `<p class="ag-item__desc">${a.d}</p>` : ''}
          ${a.sp ? `<div class="ag-item__speakers">
            ${a.sp.map(([lbl, val]) => `<span class="ag-item__spk"><strong>${lbl}</strong>${val}</span>`).join('')}
          </div>` : ''}
        </div>` : '';
      return `
        <article class="ag-item ${hasBody ? 'has-body' : ''}" data-i="${i}">
          <span class="ag-item__time">${a.t}</span>
          <div class="ag-item__head">
            <h3 class="ag-item__title">${a.title}</h3>
            <span class="ag-item__kind ${kMod}">${a.k}</span>
          </div>
          ${body}
        </article>`;
    }).join('');

    $$('.ag-item.has-body').forEach(el => {
      el.addEventListener('pointerenter', () => el.classList.add('is-open'));
      el.addEventListener('pointerleave', () => el.classList.remove('is-open'));
      el.addEventListener('click', () => el.classList.toggle('is-open'));
    });
  })();

  /* Marquee — sample of recent attendees / partners */
  (function buildMarquee(){
    const track = $('#marqueeTrack');
    const all = D.partners.concat(D.partners);
    track.innerHTML = all.map(p => `<span class="marquee__item">${p}</span>`).join('');
  })();

  /* Modal (ticket details) */
  const modal = $('#modal');
  const body = $('#modalBody');
  const back = $('.modal__back');
  const closeBtn = $('.modal__close');
  function openModal(key){
    const d = D.ticketDetails[key]; if (!d) return;
    body.innerHTML = `
      <span class="eyebrow eyebrow--accent modal__eye">${d.eye}</span>
      <h3>${d.title}</h3>
      <span class="modal__price">${d.price}</span>
      <ul>${d.items.map(i => `<li>${i}</li>`).join('')}</ul>
      <div class="modal__cta">
        <a href="mailto:ashley.liu@escom-events.com?subject=${encodeURIComponent('HR WorkTech Summit Indonesia 2026 — ' + d.title)}" class="btn-lux btn-lux--solid">
          <span>Contact Organizer</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
        </a>
        <button class="btn-lux btn-lux--ghost modal__close-alt"><span>Close</span></button>
      </div>`;
    modal.classList.add('is-open');
    document.documentElement.style.overflow = 'hidden';
    body.querySelector('.modal__close-alt').addEventListener('click', closeModal);
  }
  function closeModal(){
    modal.classList.remove('is-open');
    document.documentElement.style.overflow = '';
  }
  $$('[data-modal]').forEach(b => b.addEventListener('click', () => openModal(b.dataset.modal)));
  back.addEventListener('click', closeModal);
  closeBtn.addEventListener('click', closeModal);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  /* Venue slideshow */
  (function venueSlideshow(){
    const ss = $('#venueSlideshow');
    if (!ss) return;
    const slides = $$('.venue__slide', ss);
    const dotsWrap = $('#venueSlideDots');
    if (dotsWrap){
      dotsWrap.innerHTML = slides.map((_, i) =>
        `<span class="venue__slide-dot${i === 0 ? ' is-active' : ''}" data-i="${i}"></span>`).join('');
    }
    const dots = $$('.venue__slide-dot');
    let i = 0;
    function go(n){
      slides[i].classList.remove('is-active');
      if (dots[i]) dots[i].classList.remove('is-active');
      i = (n + slides.length) % slides.length;
      slides[i].classList.add('is-active');
      if (dots[i]) dots[i].classList.add('is-active');
    }
    dots.forEach(d => d.addEventListener('click', () => go(+d.dataset.i)));
    setInterval(() => go(i + 1), 4000);
  })();

  /* Floorplan modal */
  (function floorplan(){
    const fm = $('#floorModal');
    const open = $('#viewFloorplanBtn');
    const close = $('#floorModalClose');
    const back = fm && fm.querySelector('.floor-modal__back');
    if (!fm || !open) return;
    function openModal(){
      fm.classList.add('is-open');
      document.documentElement.style.overflow = 'hidden';
    }
    function closeModal(){
      fm.classList.remove('is-open');
      document.documentElement.style.overflow = '';
    }
    open.addEventListener('click', openModal);
    if (close) close.addEventListener('click', closeModal);
    if (back) back.addEventListener('click', closeModal);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && fm.classList.contains('is-open')) closeModal(); });
  })();

  /* Topic card click-to-toggle (mobile) */
  $$('.topic-card--fold').forEach(c => {
    c.addEventListener('click', () => c.classList.toggle('is-open'));
  });

  /* Scroll to top */
  $('#scrollTop').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* Reveal on scroll */
  const revealIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting){
        e.target.classList.add('is-in');
        revealIO.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  $$('.section-title, .about__copy, .about__media, .topic-card, .speaker, .pkg, .why, .demo__card, .testi__card, .contact-card, .acc, .venue__map')
    .forEach(el => { el.classList.add('reveal'); revealIO.observe(el); });

  /* Smooth scroll */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id.length <= 1) return;
      const t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      const y = t.getBoundingClientRect().top + window.scrollY - 60;
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });

  /* Share buttons */
  (function shareBtns(){
    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(document.title || 'HR WorkTech Summit Indonesia 2026');
    const targets = {
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      x:        `https://twitter.com/intent/tweet?url=${url}&text=${title}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`
    };
    $$('.share-btn').forEach(btn => {
      const k = btn.getAttribute('data-share');
      const t = targets[k];
      if (!t) return;
      btn.setAttribute('href', t);
      btn.setAttribute('target', '_blank');
      btn.setAttribute('rel', 'noopener');
    });
  })();
})();
