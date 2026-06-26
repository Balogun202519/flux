// ── FAQ toggle ──
function toggleFaq(el) {
  const item = el.parentElement;
  const isOpen = item.classList.contains('open');
  document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
  if (!isOpen) item.classList.add('open');
}

// ── Scroll reveal ──
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// ── Carousel ──
(function () {
  const track    = document.querySelector('.carousel-track');
  const slides   = Array.from(document.querySelectorAll('.carousel-slide'));
  const dots     = Array.from(document.querySelectorAll('.carousel-dot'));
  const prevBtn  = document.querySelector('.carousel-prev');
  const nextBtn  = document.querySelector('.carousel-next');

  if (!track || !slides.length) return;

  const TOTAL       = slides.length;
  const AUTO_DELAY  = 3000;   // ms between auto-slides
  let   current     = 0;
  let   autoTimer   = null;

  // How many slides are fully visible at once (matches CSS breakpoints)
  function visibleCount() {
    const w = window.innerWidth;
    if (w <= 600)  return 1;
    if (w <= 1024) return 2;
    return 4;
  }

  // Maximum index we can scroll to
  function maxIndex() {
    return Math.max(0, TOTAL - visibleCount());
  }

  function goTo(index, userAction = false) {
    current = Math.max(0, Math.min(index, maxIndex()));

    // Measure one slide width + gap
    const slideEl  = slides[0];
    const gap      = 20; // matches CSS gap
    const offset   = current * (slideEl.offsetWidth + gap);

    track.style.transform = `translateX(-${offset}px)`;

    dots.forEach((d, i) => d.classList.toggle('active', i === current));

    if (userAction) resetAuto();
  }

  function next(userAction = false) {
    goTo(current >= maxIndex() ? 0 : current + 1, userAction);
  }

  function prev(userAction = false) {
    goTo(current <= 0 ? maxIndex() : current - 1, userAction);
  }

  // Auto-play
  function startAuto() {
    autoTimer = setInterval(() => next(false), AUTO_DELAY);
  }

  function resetAuto() {
    clearInterval(autoTimer);
    startAuto();
  }

  // Arrow buttons
  nextBtn.addEventListener('click', () => next(true));
  prevBtn.addEventListener('click', () => prev(true));

  // Dot buttons
  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      goTo(parseInt(dot.dataset.index, 10), true);
    });
  });

  // Drag / swipe support
  let dragStartX = 0;
  let dragDelta  = 0;
  let isDragging = false;

  track.addEventListener('pointerdown', e => {
    dragStartX = e.clientX;
    isDragging = true;
    track.classList.add('dragging');
    track.setPointerCapture(e.pointerId);
    clearInterval(autoTimer);
  });

  track.addEventListener('pointermove', e => {
    if (!isDragging) return;
    dragDelta = e.clientX - dragStartX;
    const slideEl = slides[0];
    const gap = 20;
    const base = current * (slideEl.offsetWidth + gap);
    track.style.transform = `translateX(${-base + dragDelta}px)`;
  });

  track.addEventListener('pointerup', () => {
    if (!isDragging) return;
    isDragging = false;
    track.classList.remove('dragging');
    if (dragDelta < -60) next(true);
    else if (dragDelta > 60) prev(true);
    else goTo(current, true);
    dragDelta = 0;
  });

  // Recalculate on resize
  window.addEventListener('resize', () => goTo(current));

  // Keyboard support
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') next(true);
    if (e.key === 'ArrowLeft')  prev(true);
  });

  // Pause on hover
  track.addEventListener('mouseenter', () => clearInterval(autoTimer));
  track.addEventListener('mouseleave', () => startAuto());

  // Init
  goTo(0);
  startAuto();
})();
