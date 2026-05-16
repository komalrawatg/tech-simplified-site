/* ================================================================
   TECH SIMPLIFIED — script.js
   Premium interactions for the Tech Simplified website
   ================================================================ */

'use strict';

/* ----------------------------------------------------------------
   Utilities
---------------------------------------------------------------- */
const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ----------------------------------------------------------------
   1. SCROLL PROGRESS BAR
---------------------------------------------------------------- */
(function initScrollProgress() {
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-hidden', 'true');
  document.body.prepend(bar);

  const update = () => {
    const scrollTop = window.scrollY;
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = docH > 0 ? `${(scrollTop / docH) * 100}%` : '0%';
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
})();

/* ----------------------------------------------------------------
   2. STICKY HEADER
---------------------------------------------------------------- */
(function initHeader() {
  const header = $('#header');
  if (!header) return;

  let lastY = window.scrollY;
  let ticking = false;

  const onScroll = () => {
    if (ticking) return;

    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;

      header.classList.toggle('scrolled', y > 20);

      // Hide on scroll down after the hero, show on scroll up
      if (y > 220) {
        header.style.transform = y > lastY ? 'translateY(-100%)' : 'translateY(0)';
      } else {
        header.style.transform = 'translateY(0)';
      }

      lastY = y;
      ticking = false;
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ----------------------------------------------------------------
   3. ACTIVE NAV LINK
---------------------------------------------------------------- */
(function initActiveNav() {
  const links = $$('.nav__link');
  const sections = $$('section[id], footer[id]');

  if (!links.length || !sections.length) return;

  const linkMap = new Map(
    links.map((link) => [link.getAttribute('href')?.replace('#', ''), link])
  );

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const id = entry.target.id;
      links.forEach((link) => link.classList.remove('nav__link--active'));

      const activeLink = linkMap.get(id);
      if (activeLink) activeLink.classList.add('nav__link--active');
    });
  }, {
    threshold: 0.4,
    rootMargin: '-10% 0px -55% 0px'
  });

  sections.forEach((section) => observer.observe(section));
})();

/* ----------------------------------------------------------------
   4. MOBILE MENU
---------------------------------------------------------------- */
(function initMobileMenu() {
  const hamburger = $('#hamburger');
  const mobileNav = $('#mobileNav');
  if (!hamburger || !mobileNav) return;

  let isOpen = false;

  const toggle = (force) => {
    isOpen = typeof force === 'boolean' ? force : !isOpen;
    hamburger.classList.toggle('open', isOpen);
    mobileNav.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    mobileNav.setAttribute('aria-hidden', String(!isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  };

  hamburger.addEventListener('click', () => toggle());

  $$('.mobile-nav__link, .mobile-nav__cta', mobileNav).forEach((link) => {
    link.addEventListener('click', () => toggle(false));
  });

  document.addEventListener('click', (e) => {
    if (isOpen && !mobileNav.contains(e.target) && !hamburger.contains(e.target)) {
      toggle(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) toggle(false);
  });
})();

/* ----------------------------------------------------------------
   5. SMOOTH SCROLL
---------------------------------------------------------------- */
(function initSmoothScroll() {
  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;

    const href = anchor.getAttribute('href');
    if (!href || href === '#') return;

    const id = href.slice(1);
    const target = document.getElementById(id);
    if (!target) return;

    e.preventDefault();

    const headerH = $('#header')?.offsetHeight || 66;
    const top = target.getBoundingClientRect().top + window.scrollY - headerH - 10;

    window.scrollTo({
      top,
      behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });
  });
})();

/* ----------------------------------------------------------------
   6. STAT COUNTERS
---------------------------------------------------------------- */
(function initCounters() {
  const counters = $$('[data-count]');
  if (!counters.length) return;

  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  const formatValue = (target, current) => {
    const suffix = String(target >= 1000 ? 'K+' : '');
    if (target >= 1000) {
      return `${Math.max(0, Math.round(current / 1000))}${suffix}`;
    }
    return `${Math.round(current)}`;
  };

  const animateCounter = (el, target, suffix = '', duration = 1600) => {
    const start = performance.now();

    const step = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutCubic(progress);
      const current = target * eased;

      if (target >= 1000) {
        el.textContent = `${Math.max(0, Math.round(current / 1000))}K${suffix}`;
      } else {
        el.textContent = `${Math.round(current)}${suffix}`;
      }

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };

    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const el = entry.target;
      const target = Number.parseInt(el.dataset.count || '0', 10);
      const suffix = el.dataset.suffix || '';
      animateCounter(el, target, suffix);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach((el) => observer.observe(el));
})();

/* ----------------------------------------------------------------
   7. REVEAL ANIMATION
---------------------------------------------------------------- */
(function initScrollReveal() {
  const elements = $$('[data-aos]');
  if (!elements.length) return;

  if (prefersReducedMotion) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const el = entry.target;
      const delay = el.dataset.aosDelay || '0ms';
      el.style.transitionDelay = delay;
      el.classList.add('is-visible');
      observer.unobserve(el);
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  elements.forEach((el) => observer.observe(el));
})();

/* ----------------------------------------------------------------
   8. BACK TO TOP
---------------------------------------------------------------- */
(function initBackToTop() {
  const btn = $('#backToTop');
  if (!btn) return;

  const update = () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  };

  window.addEventListener('scroll', update, { passive: true });
  update();

  btn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });
  });
})();

/* ----------------------------------------------------------------
   9. CONTACT FORM
   If no backend endpoint is configured, opens a prefilled email draft.
---------------------------------------------------------------- */
(function initContactForm() {
  const form = $('#contactForm');
  const success = $('#formSuccess');
  if (!form) return;

  const contactEmail = 'sdetacademychannel@gmail.com';

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const setError = (input, message) => {
    input.style.borderColor = 'rgba(239,68,68,.55)';
    input.setAttribute('aria-invalid', 'true');
    input.title = message;
  };

  const clearError = (input) => {
    input.style.borderColor = '';
    input.removeAttribute('aria-invalid');
    input.title = '';
  };

  form.querySelectorAll('.contact-form__input').forEach((input) => {
    input.addEventListener('input', () => clearError(input));
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = $('#cfName', form);
    const email = $('#cfEmail', form);
    const message = $('#cfMsg', form);

    const nameValue = name?.value.trim() || '';
    const emailValue = email?.value.trim() || '';
    const messageValue = message?.value.trim() || '';

    let valid = true;

    if (!nameValue) {
      setError(name, 'Please enter your name');
      valid = false;
    }

    if (!emailValue || !validateEmail(emailValue)) {
      setError(email, 'Please enter a valid email');
      valid = false;
    }

    if (!messageValue) {
      setError(message, 'Please enter a message');
      valid = false;
    }

    if (!valid) return;

    const submitBtn = form.querySelector('[type="submit"]');
    const originalHTML = submitBtn?.innerHTML || '';

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Sending…';
    }

    const endpoint = window.CONTACT_FORM_ENDPOINT || form.dataset.endpoint || '';

    try {
      if (endpoint) {
        await fetch(endpoint, {
  method: 'POST',
  mode: 'no-cors',
  headers: {
    'Content-Type': 'text/plain'
  },
  body: JSON.stringify({
    name: nameValue,
    email: emailValue,
    message: messageValue
  })
});

        form.reset();

        if (success) {
          success.textContent = '✓ Message sent! I’ll get back to you soon.';
          success.classList.add('visible');
          window.setTimeout(() => success.classList.remove('visible'), 5000);
        }
      } else {
        const subject = encodeURIComponent('Tech Simplified Website Enquiry');
        const body = encodeURIComponent(
          `Name: ${nameValue}\nEmail: ${emailValue}\n\nMessage:\n${messageValue}`
        );

        window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;

        if (success) {
          success.textContent = '✓ Your email draft is opening now.';
          success.classList.add('visible');
          window.setTimeout(() => success.classList.remove('visible'), 5000);
        }
      }
    } catch (error) {
      console.error('Contact form submit failed:', error);
      if (success) {
        success.textContent = '⚠️ Could not send right now. Please try again or email directly.';
        success.classList.add('visible');
        window.setTimeout(() => success.classList.remove('visible'), 6000);
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalHTML;
      }
    }
  });
})();

/* ----------------------------------------------------------------
   10. FOOTER YEAR
---------------------------------------------------------------- */
(function updateYear() {
  const el = $('#footerYear');
  if (el) el.textContent = String(new Date().getFullYear());
})();

/* ----------------------------------------------------------------
   11. CONSOLE BRAND SIGNATURE
---------------------------------------------------------------- */
console.log(
  '%c Tech Simplified %c by Komal Rawaat ',
  'background:#F5A623;color:#000;font-weight:900;padding:5px 10px;border-radius:4px 0 0 4px;font-family:sans-serif;font-size:12px',
  'background:#1a1c1f;color:#F5A623;font-weight:600;padding:5px 10px;border-radius:0 4px 4px 0;font-family:sans-serif;font-size:12px'
);
