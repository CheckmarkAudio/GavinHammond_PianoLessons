/* ============================================================
   GAVIN HAMMOND PIANO LESSONS — script.js
   Vanilla JS: scroll-reveal, nav, FAQ accordion, smooth scroll,
   mobile menu, form validation, footer year.
   ============================================================ */

(function () {
  'use strict';

  /* ---- Footer year ---- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---- Smooth scroll for anchor links ---- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const navHeight = document.getElementById('nav').offsetHeight;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 8;
      window.scrollTo({ top: top, behavior: 'smooth' });
      // Close mobile menu if open
      closeMobileMenu();
    });
  });

  /* ---- Sticky nav ---- */
  const nav = document.getElementById('nav');
  function onScroll() {
    if (window.scrollY > 50) {
      nav.classList.add('nav--scrolled');
    } else {
      nav.classList.remove('nav--scrolled');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // init

  /* ---- Mobile menu ---- */
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');

  function openMobileMenu() {
    navLinks.classList.add('nav__links--open');
    navToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function closeMobileMenu() {
    navLinks.classList.remove('nav__links--open');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (navToggle) {
    navToggle.addEventListener('click', function () {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });
  }

  // Close on Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMobileMenu();
  });

  /* ---- Scroll Reveal (Intersection Observer) ---- */
  const revealEls = document.querySelectorAll('[data-reveal]');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    // Fallback: show all immediately
    revealEls.forEach(function (el) { el.classList.add('revealed'); });
  }

  /* ---- FAQ Accordion ---- */
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(function (item) {
    const btn    = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    if (!btn || !answer) return;

    btn.addEventListener('click', function () {
      const isOpen = btn.getAttribute('aria-expanded') === 'true';

      // Close all other items
      faqItems.forEach(function (other) {
        const otherBtn    = other.querySelector('.faq-question');
        const otherAnswer = other.querySelector('.faq-answer');
        if (otherBtn && otherAnswer && other !== item) {
          otherBtn.setAttribute('aria-expanded', 'false');
          otherAnswer.hidden = true;
        }
      });

      // Toggle this item
      if (isOpen) {
        btn.setAttribute('aria-expanded', 'false');
        answer.hidden = true;
      } else {
        btn.setAttribute('aria-expanded', 'true');
        answer.hidden = false;
      }
    });
  });

  /* ---- Contact Form ---- */
  // Check before sending any email, including automatic confirmations.
  // A single unusual name, handle or short message is never enough to block.
  function createInquiryGuard(form) {
    const key = 'inquiry:lastSentAt';
    let lastSent = 0;

    function looksGenerated(value) {
      const word = value.trim();
      if (!/^[a-zA-Z0-9]{12,}$/.test(word)) return false;
      const changes = word.match(/[a-z](?=[A-Z])|[A-Z](?=[a-z])/g);
      return changes !== null && changes.length >= 5;
    }

    function check() {
      const field = name => form.elements.namedItem(name);
      const trap = field('company');
      if (trap && trap.value.trim()) {
        // Give a person using aggressive autofill a chance to retry.
        trap.value = '';
        return 'We could not verify this message. Try again or call or text (505) 267-0558.';
      }

      const unusual = ['name', 'message', 'preferred']
        .map(field)
        .filter(input => input && looksGenerated(input.value));
      if (unusual.length >= 2) {
        return 'Please check your name and describe your request in a few words. You can also call or text (505) 267-0558.';
      }

      // Keep just a timestamp. Storage can be unavailable in private browsing.
      try {
        lastSent = Math.max(lastSent, Number(localStorage.getItem(key)) || 0);
      } catch { /* Use this page's timestamp instead. */ }
      const elapsed = Date.now() - lastSent;
      if (elapsed >= 0 && elapsed < 30000) {
        return 'Your last message was sent. Please wait ' + Math.ceil((30000 - elapsed) / 1000) + ' seconds before sending another.';
      }
      return '';
    }

    function markSent() {
      lastSent = Date.now();
      try {
        localStorage.setItem(key, String(lastSent));
      } catch { /* The in-memory timestamp is enough for this page. */ }
    }

    return { check, markSent };
  }

  const form     = document.getElementById('contactForm');
  const feedback = document.getElementById('formFeedback');

  if (form && feedback) {
    const guard = createInquiryGuard(form);
    const submitBtn = form.querySelector('[type="submit"]');
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (submitBtn.disabled) return;

      // Basic validation
      const nameField    = form.querySelector('#name');
      const emailField   = form.querySelector('#email');
      const messageField = form.querySelector('#message');
      let valid = true;

      [nameField, emailField, messageField].forEach(function (field) {
        field.classList.remove('form-input--error');
        if (!field.value.trim()) {
          field.classList.add('form-input--error');
          valid = false;
        }
      });

      if (emailField.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value.trim())) {
        emailField.classList.add('form-input--error');
        valid = false;
      }

      if (!valid) {
        feedback.hidden = false;
        feedback.className = 'form-feedback form-feedback--error';
        feedback.textContent = 'Please fill in all required fields with a valid email.';
        return;
      }

      const problem = guard.check();
      if (problem) {
        feedback.hidden = false;
        feedback.className = 'form-feedback form-feedback--error';
        feedback.textContent = problem;
        return;
      }

      feedback.hidden = true;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';
      try {
        await emailjs.sendForm('service_jdvioa3', 'template_rgbtbud', form, { blockHeadless: true });
        guard.markSent();
        feedback.hidden = false;
        feedback.className = 'form-feedback form-feedback--success';
        feedback.textContent = 'Thanks! Gavin will be in touch within 24 hours. You can also call or text (505) 267-0558.';
        form.reset();
        feedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } catch (error) {
        feedback.hidden = false;
        feedback.className = 'form-feedback form-feedback--error';
        feedback.textContent = 'Something went wrong — please call or text (505) 267-0558 directly.';
        console.error('EmailJS error:', error);
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Message';
      }
    });

    // Clear error on input
    form.querySelectorAll('.form-input').forEach(function (field) {
      field.addEventListener('input', function () {
        field.classList.remove('form-input--error');
      });
    });
  }

})();
