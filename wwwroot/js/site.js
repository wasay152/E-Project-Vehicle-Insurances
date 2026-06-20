/* ============================================================
   ANTIGRAVITY INSURANCE — SHARED JAVASCRIPT
   ============================================================ */

/* ── DOM Ready ── */
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initScrollAnimations();
  initCounters();
  setActiveNavLink();
  initSmoothScroll();
});

/* ================================================================
   NAVBAR — Hamburger + Mobile Drawer
   ================================================================ */
function initNavbar() {
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');

  if (!hamburger || !mobileNav) return;

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    if (isOpen) {
      mobileNav.classList.add('open');
      mobileNav.style.display = 'flex';
      document.body.style.overflow = 'hidden';
    } else {
      mobileNav.classList.remove('open');
      document.body.style.overflow = '';
    }
  });

  // Close mobile nav when a link is clicked
  mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mobileNav.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !mobileNav.contains(e.target)) {
      hamburger.classList.remove('open');
      mobileNav.classList.remove('open');
      document.body.style.overflow = '';
    }
  });

  // Navbar scroll effect
  const navbar = document.querySelector('.navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      navbar.style.boxShadow = '0 4px 30px rgba(0,0,0,0.6)';
    } else {
      navbar.style.boxShadow = 'none';
    }
  });
}

/* ================================================================
   ACTIVE NAV LINK
   ================================================================ */
function setActiveNavLink() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const allLinks = document.querySelectorAll('.nav-links a, .mobile-nav a');
  allLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage ||
        (currentPage === '' && href === 'index.html') ||
        (currentPage === 'index.html' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

/* ================================================================
   SCROLL ANIMATIONS — IntersectionObserver
   ================================================================ */
function initScrollAnimations() {
  const targets = document.querySelectorAll('.fade-in');
  if (!targets.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(el => observer.observe(el));
}

/* ================================================================
   ANIMATED COUNTERS
   ================================================================ */
function initCounters() {
  const counters = document.querySelectorAll('.stat-number[data-target]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
}

function animateCounter(el) {
  const target = el.getAttribute('data-target');
  const suffix = el.getAttribute('data-suffix') || '';
  const prefix = el.getAttribute('data-prefix') || '';
  const isFloat = target.includes('.');
  const end = parseFloat(target);
  const duration = 2000;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // cubic ease-out
    const current = end * eased;

    if (isFloat) {
      el.textContent = prefix + current.toFixed(1) + suffix;
    } else {
      el.textContent = prefix + Math.floor(current).toLocaleString() + suffix;
    }

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.textContent = prefix + (isFloat ? end.toFixed(1) : end.toLocaleString()) + suffix;
    }
  }

  requestAnimationFrame(update);
}

/* ================================================================
   SMOOTH SCROLL FOR ANCHOR LINKS
   ================================================================ */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

/* ================================================================
   CONTACT FORM VALIDATION
   ================================================================ */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    const formMessage = document.getElementById('formMessage');

    const fields = form.querySelectorAll('[required]');
    fields.forEach(field => {
      field.classList.remove('error', 'success');
      if (!field.value.trim()) {
        field.classList.add('error');
        valid = false;
      } else if (field.type === 'email') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(field.value)) {
          field.classList.add('error');
          valid = false;
        } else {
          field.classList.add('success');
        }
      } else {
        field.classList.add('success');
      }
    });

    if (formMessage) {
      formMessage.className = 'form-message';
      if (valid) {
        formMessage.classList.add('success');
        formMessage.textContent = '✓ Your message has been sent successfully! Our team will contact you within 24 hours.';
        form.reset();
        form.querySelectorAll('input, textarea').forEach(f => f.classList.remove('success', 'error'));
        setTimeout(() => { formMessage.className = 'form-message'; }, 6000);
      } else {
        formMessage.classList.add('error-msg');
        formMessage.textContent = '✕ Please fill in all required fields correctly.';
        setTimeout(() => { formMessage.className = 'form-message'; }, 4000);
      }
    }
  });

  // Real-time validation feedback
  form.querySelectorAll('[required]').forEach(field => {
    field.addEventListener('input', () => {
      field.classList.remove('error', 'success');
      if (field.value.trim()) field.classList.add('success');
    });
  });
}

// Run contact form init if on contact page
if (document.getElementById('contactForm')) {
  document.addEventListener('DOMContentLoaded', initContactForm);
}

/* ================================================================
   UTILITY — Navbar & Footer HTML generators
   ================================================================ */
function buildNavbar(activePage) {
  return `
  <nav class="navbar">
    <div class="nav-inner">
      <a href="index.html" class="nav-logo">
        <div class="nav-logo-icon">P</div>
        Prime Vehicle
      </a>
      <div class="nav-links">
        <a href="index.html" ${activePage==='home'?'class="active"':''}>Home</a>
        <a href="about.html" ${activePage==='about'?'class="active"':''}>About Us</a>
        <a href="insurance.html" ${activePage==='insurance'?'class="active"':''}>Types of Insurance</a>
        <a href="testimonials.html" ${activePage==='testimonials'?'class="active"':''}>Testimonials</a>
        <a href="contact.html" ${activePage==='contact'?'class="active"':''}>Contact Us</a>
      </div>
      <div class="nav-actions">
        <a href="#" class="btn btn-outline">Login</a>
        <a href="#" class="btn btn-primary">Register</a>
      </div>
      <button class="hamburger" id="hamburger" aria-label="Toggle menu">
        <span></span><span></span><span></span>
      </button>
    </div>
  </nav>
  <div class="mobile-nav" id="mobileNav">
    <a href="index.html" ${activePage==='home'?'class="active"':''}>Home</a>
    <a href="about.html" ${activePage==='about'?'class="active"':''}>About Us</a>
    <a href="insurance.html" ${activePage==='insurance'?'class="active"':''}>Types of Insurance</a>
    <a href="testimonials.html" ${activePage==='testimonials'?'class="active"':''}>Testimonials</a>
    <a href="contact.html" ${activePage==='contact'?'class="active"':''}>Contact Us</a>
    <div class="mobile-nav-actions">
      <a href="#" class="btn btn-outline">Login</a>
      <a href="#" class="btn btn-primary">Register</a>
    </div>
  </div>`;
}
