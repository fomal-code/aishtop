/**
 * AISHTOP SALON & SPA — Main JavaScript
 * Premium Hair, Beauty & Spa Experience
 * ============================================================
 */

'use strict';

/* ============================================================
   UTILITY FUNCTIONS
   ============================================================ */

/**
 * Select a single DOM element
 * @param {string} selector
 * @param {Element} [scope=document]
 */
const $ = (selector, scope = document) => scope.querySelector(selector);

/**
 * Select multiple DOM elements
 * @param {string} selector
 * @param {Element} [scope=document]
 */
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

/**
 * Throttle function calls
 * @param {Function} fn
 * @param {number} delay
 */
function throttle(fn, delay = 100) {
  let last = 0;
  return (...args) => {
    const now = Date.now();
    if (now - last >= delay) { last = now; fn(...args); }
  };
}

/**
 * Debounce function calls
 * @param {Function} fn
 * @param {number} delay
 */
function debounce(fn, delay = 150) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/* ============================================================
   LOADING SCREEN
   ============================================================ */
function initLoader() {
  const loader = $('#loading-screen');
  if (!loader) return;

  // Wait for page load or 1.8s max
  const hideLoader = () => {
    loader.classList.add('hidden');
    document.body.style.overflow = '';
  };

  document.body.style.overflow = 'hidden';

  window.addEventListener('load', () => {
    setTimeout(hideLoader, 600);
  });

  // Fallback
  setTimeout(hideLoader, 2400);
}

/* ============================================================
   NAVBAR
   ============================================================ */
function initNavbar() {
  const navbar   = $('#navbar');
  const hamburger = $('.nav-hamburger');
  const mobileOverlay = $('.nav-mobile-overlay');
  const mobileLinks   = $$('.nav-mobile-overlay a');
  const navLinks      = $$('.nav-links a');

  if (!navbar) return;

  // Scroll behaviour
  const handleScroll = throttle(() => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);

    // Active nav link highlighting
    const sections = $$('section[id]');
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 120) {
        current = sec.id;
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  }, 80);

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // Mobile menu toggle
  if (hamburger && mobileOverlay) {
    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.classList.toggle('open');
      mobileOverlay.classList.toggle('open', isOpen);
      document.body.classList.toggle('menu-open', isOpen);
    });

    // Close on link click
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileOverlay.classList.remove('open');
        document.body.classList.remove('menu-open');
      });
    });

    // Close on overlay background click
    mobileOverlay.addEventListener('click', e => {
      if (e.target === mobileOverlay) {
        hamburger.classList.remove('open');
        mobileOverlay.classList.remove('open');
        document.body.classList.remove('menu-open');
      }
    });
  }
}

/* ============================================================
   SCROLL PROGRESS BAR
   ============================================================ */
function initScrollProgress() {
  const bar = $('#scroll-progress');
  if (!bar) return;

  window.addEventListener('scroll', throttle(() => {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    const progress = (window.scrollY / total) * 100;
    bar.style.width = `${Math.min(progress, 100)}%`;
  }, 50), { passive: true });
}

/* ============================================================
   SMOOTH SCROLLING
   ============================================================ */
function initSmoothScroll() {
  document.addEventListener('click', e => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;

    const targetId = anchor.getAttribute('href');
    if (targetId === '#') return;

    const target = $(targetId);
    if (!target) return;

    e.preventDefault();
    const offset = 80; // Navbar height
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
}

/* ============================================================
   SCROLL REVEAL ANIMATIONS
   ============================================================ */
function initScrollReveal() {
  const items = $$('[data-reveal]');
  if (!items.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  items.forEach(item => observer.observe(item));
}

/* ============================================================
   ANIMATED STAT COUNTERS
   ============================================================ */
function initCounters() {
  const counters = $$('[data-count]');
  if (!counters.length) return;

  const formatNumber = (n) => n >= 1000 ? `${(n/1000).toFixed(0)}K` : String(n);

  const animateCounter = (el, target, suffix = '') => {
    const duration = 2000;
    const start = Date.now();
    const startVal = 0;

    const update = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(startVal + (target - startVal) * eased);

      el.textContent = formatNumber(current) + suffix;

      if (progress < 1) requestAnimationFrame(update);
    };

    requestAnimationFrame(update);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        animateCounter(el, target, suffix);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
}

/* ============================================================
   SERVICES TAB FILTER
   ============================================================ */
function initServicesTabs() {
  const tabs  = $$('.services-tab');
  const cards = $$('.service-card');

  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const cat = tab.dataset.cat;

      // Update active tab
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      // Filter cards
      cards.forEach(card => {
        const show = cat === 'all' || card.dataset.cat === cat;
        card.style.display = show ? '' : 'none';
        if (show) {
          card.style.animation = 'fadeUp 0.4s ease both';
          setTimeout(() => { card.style.animation = ''; }, 400);
        }
      });
    });
  });
}

/* ============================================================
   GALLERY FILTER + MASONRY
   ============================================================ */
function initGallery() {
  const filters = $$('.gallery-filter');
  const items   = $$('.gallery-item');

  if (!filters.length) return;

  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.cat;

      filters.forEach(f => f.classList.remove('active'));
      btn.classList.add('active');

      items.forEach(item => {
        const match = cat === 'all' || item.dataset.cat === cat;
        item.style.opacity = '0';
        item.style.transform = 'scale(0.9)';

        setTimeout(() => {
          item.style.display = match ? '' : 'none';
          if (match) {
            requestAnimationFrame(() => {
              item.style.opacity = '1';
              item.style.transform = 'scale(1)';
              item.style.transition = 'all 0.4s ease';
            });
          }
        }, 200);
      });
    });
  });
}

/* ============================================================
   LIGHTBOX
   ============================================================ */
function initLightbox() {
  const lightbox  = $('#lightbox');
  const lbImg     = $('#lightbox-img');
  const lbCaption = $('#lightbox-caption');
  const lbClose   = $('#lightbox-close');
  const lbPrev    = $('#lightbox-prev');
  const lbNext    = $('#lightbox-next');

  if (!lightbox || !lbImg) return;

  let currentIndex = 0;
  let galleryItems = [];

  const openLightbox = (index) => {
    currentIndex = index;
    const item = galleryItems[index];
    if (!item) return;

    const img = item.querySelector('img');
    const title = item.querySelector('h4');
    const cat   = item.querySelector('span');

    lbImg.src = img ? img.src : '';
    lbImg.alt = img ? img.alt : '';
    lbCaption.textContent = title ? `${cat?.textContent || ''} — ${title.textContent}` : '';

    lightbox.classList.add('open');
    document.body.classList.add('modal-open');
  };

  const closeLightbox = () => {
    lightbox.classList.remove('open');
    document.body.classList.remove('modal-open');
    setTimeout(() => { lbImg.src = ''; }, 400);
  };

  const navigate = (dir) => {
    currentIndex = (currentIndex + dir + galleryItems.length) % galleryItems.length;
    openLightbox(currentIndex);
  };

  // Open on gallery item click
  document.addEventListener('click', e => {
    const item = e.target.closest('.gallery-item');
    if (!item) return;
    galleryItems = $$('.gallery-item:not([style*="display: none"])');
    const index = galleryItems.indexOf(item);
    if (index !== -1) openLightbox(index);
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev)  lbPrev.addEventListener('click', () => navigate(-1));
  if (lbNext)  lbNext.addEventListener('click', () => navigate(1));

  // Close on overlay click
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) closeLightbox();
  });

  // Keyboard navigation
  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape')      closeLightbox();
    if (e.key === 'ArrowLeft')   navigate(-1);
    if (e.key === 'ArrowRight')  navigate(1);
  });
}

/* ============================================================
   FAQ ACCORDION
   ============================================================ */
function initFAQ() {
  const items = $$('.faq-item');
  if (!items.length) return;

  items.forEach(item => {
    const question = item.querySelector('.faq-question');
    if (!question) return;

    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      // Close all
      items.forEach(i => i.classList.remove('open'));

      // Open this if it was closed
      if (!isOpen) item.classList.add('open');
    });

    // Accessibility
    question.setAttribute('aria-expanded', 'false');
    item.querySelector('.faq-answer')?.setAttribute('aria-hidden', 'true');

    question.addEventListener('click', () => {
      const expanded = item.classList.contains('open');
      question.setAttribute('aria-expanded', String(expanded));
      item.querySelector('.faq-answer')?.setAttribute('aria-hidden', String(!expanded));
    });
  });
}

/* ============================================================
   TESTIMONIALS SLIDER
   ============================================================ */
function initTestimonialsSlider() {
  const slider = $('.testimonials-slider');
  const prevBtn = $('.testimonials-nav.prev');
  const nextBtn = $('.testimonials-nav.next');
  const dotsContainer = $('.testimonials-dots');

  if (!slider) return;

  const cards = $$('.testimonial-card', slider);
  if (!cards.length) return;

  let current  = 0;
  let perView  = getPerView();
  let maxIndex = Math.ceil(cards.length / perView) - 1;
  let autoTimer;

  function getPerView() {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  }

  function getOffset() {
    const cardWidth = cards[0].offsetWidth;
    const gap = 24;
    return current * (cardWidth + gap) * perView;
  }

  function goTo(index) {
    current = Math.max(0, Math.min(index, maxIndex));
    slider.style.transform = `translateX(-${getOffset()}px)`;

    // Update dots
    $$('.testimonials-dot', dotsContainer).forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
    });
  }

  // Build dots
  if (dotsContainer) {
    for (let i = 0; i <= maxIndex; i++) {
      const dot = document.createElement('button');
      dot.className = `testimonials-dot${i === 0 ? ' active' : ''}`;
      dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(dot);
    }
  }

  if (prevBtn) prevBtn.addEventListener('click', () => { goTo(current - 1); resetAuto(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { goTo(current + 1); resetAuto(); });

  // Auto-play
  const startAuto = () => {
    autoTimer = setInterval(() => {
      goTo(current < maxIndex ? current + 1 : 0);
    }, 4500);
  };

  const resetAuto = () => {
    clearInterval(autoTimer);
    startAuto();
  };

  // Swipe support
  let startX = 0;
  slider.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  slider.addEventListener('touchend', e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      goTo(diff > 0 ? current + 1 : current - 1);
      resetAuto();
    }
  });

  // Resize
  window.addEventListener('resize', debounce(() => {
    perView  = getPerView();
    maxIndex = Math.ceil(cards.length / perView) - 1;
    current  = Math.min(current, maxIndex);
    goTo(current);
  }, 250));

  startAuto();
}

/* ============================================================
   BOOKING MODAL
   ============================================================ */
function initBookingModal() {
  const modal       = $('#booking-modal');
  const openBtns    = $$('[data-open-booking]');
  const closeBtn    = $('#booking-modal-close');
  const overlay     = $('.booking-modal-overlay');
  const form        = $('#booking-form');
  const successView = $('.booking-success');
  const formView    = $('.booking-form');

  if (!modal) return;

  const openModal = () => {
    modal.classList.add('open');
    document.body.classList.add('modal-open');
  };

  const closeModal = () => {
    modal.classList.remove('open');
    document.body.classList.remove('modal-open');
  };

  openBtns.forEach(btn => btn.addEventListener('click', openModal));
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (overlay)  overlay.addEventListener('click', closeModal);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  // Form validation & submission
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (validateBookingForm(form)) {
        // Success state
        formView?.classList.add('hidden');
        successView?.classList.add('show');
        showToast('Appointment request sent!', 'success', 'fa-circle-check');

        // Reset form after delay
        setTimeout(() => {
          form.reset();
          formView?.classList.remove('hidden');
          successView?.classList.remove('show');
          closeModal();
        }, 4000);
      }
    });

    // Real-time validation
    $$('.form-control', form).forEach(input => {
      input.addEventListener('blur', () => validateField(input));
      input.addEventListener('input', () => {
        input.classList.remove('error');
      });
    });
  }
}

function validateField(field) {
  const value = field.value.trim();
  let valid = true;

  if (field.hasAttribute('required') && !value) valid = false;

  if (field.type === 'email' && value) {
    valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  if (field.type === 'tel' && value) {
    valid = /^[\d\s\+\-\(\)]{7,15}$/.test(value);
  }

  field.classList.toggle('error', !valid);
  return valid;
}

function validateBookingForm(form) {
  const fields = $$('.form-control[required]', form);
  return fields.map(validateField).every(Boolean);
}

/* ============================================================
   NEWSLETTER FORM
   ============================================================ */
function initNewsletter() {
  const form = $('#newsletter-form');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const input = form.querySelector('input[type="email"]');
    if (!input) return;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) {
      showToast('Please enter a valid email address.', 'error', 'fa-circle-exclamation');
      input.classList.add('error');
      return;
    }

    showToast('You\'ve been subscribed! Welcome to Aishtop.', 'success', 'fa-circle-check');
    input.value = '';
    input.classList.remove('error');
  });
}

/* ============================================================
   TOAST NOTIFICATION SYSTEM
   ============================================================ */
function showToast(message, type = 'default', icon = 'fa-circle-info') {
  const container = $('#toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${message}</span>`;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('removing');
    toast.addEventListener('animationend', () => toast.remove());
  }, 3500);
}

/* ============================================================
   BACK TO TOP
   ============================================================ */
function initBackToTop() {
  const btn = $('#back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', throttle(() => {
    btn.classList.toggle('visible', window.scrollY > 500);
  }, 100), { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ============================================================
   BUTTON RIPPLE EFFECT
   ============================================================ */
function initRipple() {
  document.addEventListener('click', e => {
    const btn = e.target.closest('.btn');
    if (!btn) return;

    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2;
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top  - size / 2;

    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px`;
    btn.appendChild(ripple);

    ripple.addEventListener('animationend', () => ripple.remove());
  });
}

/* ============================================================
   LAZY IMAGE LOADING
   ============================================================ */
function initLazyImages() {
  const imgs = $$('img[data-src]');
  if (!imgs.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        img.classList.add('loaded');
        observer.unobserve(img);
      }
    });
  }, { rootMargin: '200px' });

  imgs.forEach(img => observer.observe(img));
}

/* ============================================================
   CURSOR HOVER EFFECTS
   ============================================================ */
function initCursorEffects() {
  // Subtle scale on interactive elements (desktop only)
  if (window.matchMedia('(pointer: fine)').matches) {
    document.addEventListener('mouseover', e => {
      const target = e.target.closest('a, button, .card, .service-card, .gallery-item');
      if (target) target.style.cursor = 'pointer';
    });
  }
}

/* ============================================================
   HERO PARALLAX (subtle)
   ============================================================ */
function initHeroParallax() {
  const heroSides = $$('.hero-side img');
  if (!heroSides.length) return;

  window.addEventListener('scroll', throttle(() => {
    if (window.scrollY > window.innerHeight) return;
    const offset = window.scrollY * 0.25;
    heroSides.forEach(img => {
      img.style.transform = `translateY(${offset}px)`;
    });
  }, 16), { passive: true });
}

/* ============================================================
   INIT ALL
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initNavbar();
  initScrollProgress();
  initSmoothScroll();
  initScrollReveal();
  initCounters();
  initServicesTabs();
  initGallery();
  initLightbox();
  initFAQ();
  initTestimonialsSlider();
  initBookingModal();
  initNewsletter();
  initBackToTop();
  initRipple();
  initLazyImages();
  initCursorEffects();
  initHeroParallax();

  // Expose toast globally for external use (e.g., PHP form responses)
  window.showToast = showToast;
});