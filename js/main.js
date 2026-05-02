/* ============================
   JCIL Ministry — Site Interactions
   ============================ */

// ===== Sticky nav =====
const nav = document.querySelector('.nav');
const onScroll = () => {
  if (window.scrollY > 40) nav.classList.add('scrolled');
  else nav.classList.remove('scrolled');
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ===== Mobile menu =====
const toggle = document.querySelector('.menu-toggle');
const links = document.querySelector('.nav-links');
if (toggle) {
  toggle.addEventListener('click', () => {
    links.classList.toggle('open');
  });
  links.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => links.classList.remove('open'))
  );
}

// ===== Reveal on scroll (handles .reveal, .reveal-left, .reveal-right, .reveal-zoom) =====
const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-zoom');
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
revealEls.forEach(el => io.observe(el));

// ===== Scroll progress bar =====
const progress = document.getElementById('scrollProgress');
if (progress) {
  const updateProgress = () => {
    const h = document.documentElement;
    const scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight);
    progress.style.width = (scrolled * 100) + '%';
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();
}

// ===== Back to top =====
const btnTop = document.getElementById('backToTop');
if (btnTop) {
  const onScrollTop = () => {
    if (window.scrollY > 600) btnTop.classList.add('show');
    else btnTop.classList.remove('show');
  };
  window.addEventListener('scroll', onScrollTop, { passive: true });
  btnTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  onScrollTop();
}

// ===== Hero slideshow =====
const stage = document.getElementById('heroStage');
if (stage) {
  const slides = stage.querySelectorAll('.hero-slide');
  if (slides.length > 1) {
    let idx = 0;
    setInterval(() => {
      slides[idx].classList.remove('active');
      idx = (idx + 1) % slides.length;
      slides[idx].classList.add('active');
    }, 6500);
  }
}

// ===== Subtle mouse-parallax on hero content =====
const hero = document.querySelector('.hero-home');
const heroContent = hero ? hero.querySelector('.hero-content') : null;
if (hero && heroContent && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    heroContent.style.transform = `translate(${x * -10}px, ${y * -8}px)`;
  });
  hero.addEventListener('mouseleave', () => {
    heroContent.style.transform = '';
  });
}

// ===== Next service countdown (Sunday 7:00 AM local time) =====
const cd = document.getElementById('countdown');
if (cd) {
  const pad = n => String(n).padStart(2, '0');
  const tick = () => {
    const now = new Date();
    const target = new Date(now);
    const day = now.getDay(); // 0 = Sunday
    let daysUntilSunday = (7 - day) % 7;
    target.setHours(7, 0, 0, 0);
    if (daysUntilSunday === 0 && now >= target) daysUntilSunday = 7;
    target.setDate(now.getDate() + daysUntilSunday);

    let diff = Math.max(0, target - now);
    const days = Math.floor(diff / 86400000); diff -= days * 86400000;
    const hours = Math.floor(diff / 3600000); diff -= hours * 3600000;
    const mins = Math.floor(diff / 60000); diff -= mins * 60000;
    const secs = Math.floor(diff / 1000);

    if (days > 0) cd.textContent = `${days}d ${pad(hours)}h ${pad(mins)}m`;
    else cd.textContent = `${pad(hours)}h ${pad(mins)}m ${pad(secs)}s`;
  };
  tick();
  setInterval(tick, 1000);
}

// ===== Stats counter (animate on view) =====
const statNums = document.querySelectorAll('.stat-num[data-count]');
if (statNums.length) {
  const counterIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || '';
      const duration = 1600;
      const start = performance.now();
      const animate = (t) => {
        const p = Math.min(1, (t - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.floor(target * eased).toLocaleString() + (p === 1 ? suffix : '');
        if (p < 1) requestAnimationFrame(animate);
      };
      requestAnimationFrame(animate);
      counterIO.unobserve(el);
    });
  }, { threshold: 0.4 });
  statNums.forEach(s => counterIO.observe(s));
}

// ===== Testimonial slider =====
const track = document.getElementById('testimonialTrack');
const dotsHost = document.getElementById('testimonialDots');
if (track && dotsHost) {
  const slides = track.querySelectorAll('.testimonial');
  let active = 0;
  let timer = null;

  // Build dots
  slides.forEach((_, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', `Show testimonial ${i + 1}`);
    if (i === 0) b.classList.add('active');
    b.addEventListener('click', () => go(i, true));
    dotsHost.appendChild(b);
  });
  const dots = dotsHost.querySelectorAll('button');

  const go = (i, manual) => {
    slides[active].classList.remove('active');
    dots[active].classList.remove('active');
    active = (i + slides.length) % slides.length;
    slides[active].classList.add('active');
    dots[active].classList.add('active');
    if (manual) restart();
  };
  const next = () => go(active + 1);
  const restart = () => {
    if (timer) clearInterval(timer);
    timer = setInterval(next, 6000);
  };
  restart();

  // Pause on hover
  const wrap = track.parentElement;
  wrap.addEventListener('mouseenter', () => timer && clearInterval(timer));
  wrap.addEventListener('mouseleave', restart);
}

// ===== Contact form — submits to Netlify Forms via AJAX =====
const form = document.querySelector('.contact-form');
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const originalHTML = btn.innerHTML;
    btn.innerHTML = 'Sending...';
    btn.disabled = true;

    const data = new URLSearchParams(new FormData(form)).toString();

    fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: data
    })
      .then(res => {
        if (!res.ok) throw new Error('Submission failed (' + res.status + ')');
        btn.innerHTML = 'Message Sent ✓';
        form.reset();
        setTimeout(() => { btn.innerHTML = originalHTML; btn.disabled = false; }, 3000);
      })
      .catch(() => {
        btn.innerHTML = 'Failed — Try Again';
        setTimeout(() => { btn.innerHTML = originalHTML; btn.disabled = false; }, 2500);
      });
  });
}
