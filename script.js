/* ============================================================
   SHRI BHANUPRAKASH P.V. COLLEGE OF EDUCATION — SCRIPTS
   Vanilla JS (ES6+) — no frameworks
   ============================================================ */
(function () {
  'use strict';

  /* ---------- DOM HELPERS ---------- */
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ============================================================
     1. STICKY HEADER SHADOW ON SCROLL
     ============================================================ */
  const header = $('#siteHeader');
  const onScrollHeader = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* ============================================================
     2. MOBILE NAVIGATION (hamburger + drawer + overlay)
     ============================================================ */
  const navToggle  = $('#navToggle');
  const mainNav    = $('#mainNav');
  const navOverlay = $('#navOverlay');

  const setNav = (open) => {
    mainNav.classList.toggle('is-open', open);
    navToggle.classList.toggle('is-active', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    if (open) {
      navOverlay.hidden = false;
      requestAnimationFrame(() => navOverlay.classList.add('is-visible'));
      document.body.style.overflow = 'hidden';
    } else {
      navOverlay.classList.remove('is-visible');
      setTimeout(() => { navOverlay.hidden = true; }, 300);
      document.body.style.overflow = '';
    }
  };

  navToggle.addEventListener('click', () => {
    setNav(!mainNav.classList.contains('is-open'));
  });
  navOverlay.addEventListener('click', () => setNav(false));

  // Close nav when a link is clicked
  $$('.nav__list a').forEach(link => {
    link.addEventListener('click', () => {
      if (mainNav.classList.contains('is-open')) setNav(false);
    });
  });

  /* ============================================================
     3. MOBILE DROPDOWN TOGGLE
     ============================================================ */
  $$('.has-dropdown > .nav__toggle').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const parent = btn.closest('.has-dropdown');
      const isOpen = parent.classList.contains('is-open');
      // close others
      $$('.has-dropdown.is-open').forEach(p => {
        if (p !== parent) {
          p.classList.remove('is-open');
          $('.nav__toggle', p)?.setAttribute('aria-expanded', 'false');
        }
      });
      parent.classList.toggle('is-open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  /* ============================================================
     4. SMOOTH SCROLL FOR ANCHOR LINKS (with header offset)
     ============================================================ */
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = header.offsetHeight + 18;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ============================================================
     5. REVEAL-ON-SCROLL (IntersectionObserver)
     ============================================================ */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ============================================================
     6. TOAST
     ============================================================ */
  const toastEl = $('#toast');
  let toastTimer;
  const showToast = (message, icon = 'fa-circle-check') => {
    toastEl.innerHTML = `<i class="fa-solid ${icon}"></i> ${message}`;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2600);
  };

  /* ============================================================
     7. COPY EMAIL
     ============================================================ */
  const copyBtn = $('#copyEmailBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.email || 'bhanupv2013@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        showToast('Email copied to clipboard!', 'fa-copy');
      } catch {
        // fallback
        const ta = document.createElement('textarea');
        ta.value = email; document.body.appendChild(ta);
        ta.select(); document.execCommand('copy');
        ta.remove();
        showToast('Email copied to clipboard!', 'fa-copy');
      }
    });
  }

  /* ============================================================
     8. MODAL SYSTEM
     ============================================================ */
  const openModal = (modal) => {
    if (!modal) return;
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('is-open'));
    document.body.style.overflow = 'hidden';
  };
  const closeModal = (modal) => {
    if (!modal) return;
    modal.classList.remove('is-open');
    setTimeout(() => {
      modal.hidden = true;
      // only restore scroll if no other modal/lightbox open
      const anyOpen = $$('.modal.is-open, .lightbox.is-open').length > 0;
      if (!anyOpen) document.body.style.overflow = '';
    }, 280);
  };
  const closeAllModals = () => {
    $$('.modal.is-open').forEach(closeModal);
    closeLightbox();
  };

  // Global click: close on backdrop or [data-close-modal]
  $$('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target.matches('.modal__backdrop, [data-close-modal]')) {
        closeModal(modal);
      }
    });
  });

  // Escape closes everything
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllModals();
  });

  /* ============================================================
     9. ADMISSION ENQUIRY MODAL
     ============================================================ */
  const admissionModal = $('#admissionModal');
  $$('[data-open-admission]').forEach(btn => {
    btn.addEventListener('click', () => openModal(admissionModal));
  });

  /* ============================================================
     10. FACILITY DETAIL MODAL
     ============================================================ */
  const facilityModal = $('#facilityModal');
  const facilityBody  = $('#facilityModalBody');

  // Demo data — replace image URLs & copy with real content
  const FACILITIES = {
    library: {
      icon: 'fa-book-open-reader',
      title: 'Library',
      badge: 'Academic Resource',
      images: [
        { src: 'Assets/Library.jpeg', caption: 'Library — Reading & Reference Area' },
        { src: 'Assets/Library 2.jpeg', caption: 'Library — Study Section' }
      ],
      description: 'Our college library provides a learning environment for student teachers, supporting academic study, reading and educational reference.',
      extra: 'The library serves as a quiet academic space where B.Ed. students prepare for coursework, consult reference material and develop the reading habits essential to professional teaching.'
    },
    classrooms: {
      icon: 'fa-chalkboard',
      title: 'Classrooms',
      badge: 'Learning Space',
      images: [
        { src: 'Assets/ClassRoom.jpeg', caption: 'Classroom — Instructional Space' },
        { src: 'Assets/classroom2.jpeg', caption: 'Classroom — Instructional Space' },
        { src: 'Assets/classroom3.jpeg', caption: 'Classroom — Instructional Space' },
        { src: 'Assets/classroom4.jpeg', caption: 'Classroom — Instructional Space' }
      ],
      description: 'Instructional spaces designed for lectures, discussions, seminars and pedagogy sessions for B.Ed. student teachers.',
      extra: 'Classrooms are used for theory lectures, group discussions, micro-teaching sessions and academic seminars throughout the programme.'
    },
    principal: {
      icon: 'fa-user-tie',
      title: "Principal's Chamber",
      badge: 'Administration',
      images: [
        { src: 'Assets/principal.jpeg', caption: "Principal's Chamber — Administrative Office" }
      ],
      description: 'The Principal\'s Chamber is the administrative office overseeing academic planning, faculty coordination, student welfare and institutional administration.',
      extra: 'It serves as the point of contact for admissions guidance, programme queries and parent–teacher communication.'
    },
    campus: {
      icon: 'fa-building-columns',
      title: 'College Campus',
      badge: 'Campus',
      images: [
        { src: 'Assets/College front image.jpeg', caption: 'College Building — Front View' },
        { src: 'Assets/College front image 2.jpeg', caption: 'College Campus — Exterior View' }
      ],
      description: 'Shri Bhanuprakash P.V. College of Education is located on S.H. Road, Honnali, in Davanagere District, Karnataka.',
      extra: 'The campus provides an accessible and focused learning environment, affiliated to Davangere University.'
    },
    activities: {
      icon: 'fa-users-rectangle',
      title: 'Student Activities',
      badge: 'Student Life',
      images: [
        { src: 'Assets/Student Activities 1.jpeg', caption: 'Student Teachers — Group Activity' },
        { src: 'Assets/Student Activities 2.jpeg', caption: 'Student Teachers — Group Activity' },
        { src: 'Assets/Student Activities 3.jpeg', caption: 'Student Teachers — Group Activity' }

      ],
      description: 'Seminars, group discussions, workshops and co-curricular engagement that strengthen professional growth for student teachers.',
      extra: 'Academic activities complement classroom learning and help student teachers develop communication, collaboration and leadership skills.'
    }
  };

  const buildFacilityHTML = (data) => {
    const [main, ...rest] = data.images;
    const thumbs = data.images.map((img, i) => `
      <img src="${img.src}" alt="${img.caption}" data-idx="${i}" class="${i === 0 ? 'is-active' : ''}" loading="lazy" />
    `).join('');

    return `
      <div class="facility-detail">
        <div class="facility-detail__head">
          <span class="facility-detail__icon"><i class="fa-solid ${data.icon}"></i></span>
          <div>
            <span class="pill pill--soft">${data.badge}</span>
            <h2>${data.title}</h2>
          </div>
        </div>

        <div class="facility-detail__gallery">
          <figure class="facility-detail__main" data-lightbox-trigger
                  data-full="${main.src}" data-caption="${main.caption}">
            <img src="${main.src}" alt="${main.caption}" loading="lazy" />
            <span class="media-badge"><i class="fa-solid fa-expand"></i> Click to Enlarge</span>
          </figure>
          ${data.images.length > 1 ? `<div class="facility-detail__thumbs">${thumbs}</div>` : ''}
        </div>

        <div class="facility-detail__content">
          <p>${data.description}</p>
          <p>${data.extra}</p>
          <div class="facility-detail__actions">
            <button class="btn btn--navy" data-close-modal><i class="fa-solid fa-arrow-left"></i> Back to Facilities</button>
          </div>
        </div>
      </div>
    `;
  };

  const bindFacilityThumbs = () => {
    const mainImg = $('.facility-detail__main img', facilityBody);
    const mainWrap = $('.facility-detail__main', facilityBody);
    $$('.facility-detail__thumbs img', facilityBody).forEach(thumb => {
      thumb.addEventListener('click', () => {
        const idx = Number(thumb.dataset.idx);
        const data = facilityBody._facilityData;
        if (!data) return;
        const img = data.images[idx];
        mainImg.src = img.src;
        mainImg.alt = img.caption;
        mainWrap.dataset.full = img.src;
        mainWrap.dataset.caption = img.caption;
        $$('.facility-detail__thumbs img', facilityBody).forEach(t => t.classList.remove('is-active'));
        thumb.classList.add('is-active');
      });
    });
  };

  const openFacility = (key) => {
    const data = FACILITIES[key];
    if (!data) return;
    facilityBody.innerHTML = buildFacilityHTML(data);
    facilityBody._facilityData = data;
    bindFacilityThumbs();
    openModal(facilityModal);
  };

  $$('[data-facility]').forEach(card => {
    const key = card.dataset.facility;
    const trigger = () => openFacility(key);
    card.addEventListener('click', trigger);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); trigger(); }
    });
  });

  /* ============================================================
     11. ACADEMIC DETAIL MODAL
     ============================================================ */
  const academicModal = $('#academicModal');
  const academicBody  = $('#academicModalBody');

  const ACADEMICS = {
    bed: {
      title: 'Bachelor of Education (B.Ed.)',
      badge: 'Programme',
      icon: 'fa-graduation-cap',
      body: 'The Bachelor of Education (B.Ed.) is the core teacher education programme offered by the college, affiliated to Davangere University. It prepares graduates for professional teaching careers in schools.',
      points: [
        'Affiliated to Davangere University',
        'Theory coursework in education and pedagogy',
        'Supervised school teaching practice',
        'Preparation for teacher eligibility examinations'
      ]
    },
    pedagogy: {
      title: 'Teacher Education & Pedagogy',
      badge: 'Foundations',
      icon: 'fa-book-open-reader',
      body: 'Foundational study of learning theories, curriculum design, instructional methods and assessment approaches.',
      points: [
        'Theories of learning and child development',
        'Curriculum planning and instructional design',
        'Assessment and evaluation methods',
        'Inclusive education and differentiated instruction'
      ]
    },
    activities: {
      title: 'Academic Activities & Seminars',
      badge: 'Enrichment',
      icon: 'fa-users-rectangle',
      body: 'Workshops, seminars, group discussions and peer-learning sessions that strengthen professional growth beyond the classroom.',
      points: [
        'Seminars and paper presentations',
        'Workshops on teaching methodologies',
        'Group discussions and peer review',
        'Co-curricular academic engagement'
      ]
    },
    practice: {
      title: 'School Teaching Practice',
      badge: 'Internship',
      icon: 'fa-chalkboard-user',
      body: 'Supervised internship in schools where student teachers plan lessons, teach classes and receive structured feedback.',
      points: [
        'Structured lesson planning and delivery',
        'Classroom management experience',
        'Observation and feedback cycles',
        'Reflective practice journals'
      ]
    },
    development: {
      title: 'Student-Teacher Development',
      badge: 'Holistic Growth',
      icon: 'fa-seedling',
      body: 'Development of communication skills, ethics, reflection and overall professional readiness for a teaching career.',
      points: [
        'Communication and presentation skills',
        'Professional ethics and values',
        'Reflective practice and self-assessment',
        'Career readiness for teaching roles'
      ]
    }
  };

  const openAcademic = (key) => {
    const data = ACADEMICS[key];
    if (!data) return;
    academicBody.innerHTML = `
      <div class="academic-detail">
        <span class="pill pill--soft academic-detail__pill"><i class="fa-solid ${data.icon}"></i> ${data.badge}</span>
        <h2>${data.title}</h2>
        <p>${data.body}</p>
        <ul>
          ${data.points.map(p => `<li><i class="fa-solid fa-circle-check"></i> ${p}</li>`).join('')}
        </ul>
        <p class="placeholder-note">
          <i class="fa-solid fa-pen-to-square"></i>
          <span><strong>Editable placeholder:</strong> Add official syllabus, eligibility and programme structure details here.</span>
        </p>
        <div class="facility-detail__actions">
          <button class="btn btn--navy" data-close-modal><i class="fa-solid fa-arrow-left"></i> Close</button>
        </div>
      </div>
    `;
    openModal(academicModal);
  };

  $$('[data-open-academic]').forEach(btn => {
    btn.addEventListener('click', () => openAcademic(btn.dataset.openAcademic));
  });

  /* ============================================================
     12. GALLERY FILTER
     ============================================================ */
  const filterPills = $$('.filter-pill');
  const galleryItems = $$('.gallery-item');

  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      const filter = pill.dataset.filter;
      filterPills.forEach(p => {
        p.classList.toggle('is-active', p === pill);
        p.setAttribute('aria-selected', String(p === pill));
      });
      galleryItems.forEach(item => {
        const match = filter === 'all' || item.dataset.category === filter;
        item.classList.toggle('is-hidden', !match);
      });
    });
  });

  /* ============================================================
     13. FULL-SCREEN LIGHTBOX
     ============================================================ */
  const lightbox        = $('#lightbox');
  const lightboxImage   = $('#lightboxImage');
  const lightboxCaption = $('#lightboxCaption');
  const lightboxCounter = $('#lightboxCounter');
  const lightboxPrev    = $('#lightboxPrev');
  const lightboxNext    = $('#lightboxNext');
  const lightboxClose   = $('#lightboxClose');

  let lightboxGallery = []; // array of { full, caption }
  let lightboxIndex = 0;

  const showLightboxImage = () => {
    const item = lightboxGallery[lightboxIndex];
    if (!item) return;
    lightboxImage.src = item.full;
    lightboxImage.alt = item.caption || '';
    lightboxCaption.textContent = item.caption || '';
    lightboxCounter.textContent = `${lightboxIndex + 1} / ${lightboxGallery.length}`;
    const multiple = lightboxGallery.length > 1;
    lightboxPrev.style.display = multiple ? '' : 'none';
    lightboxNext.style.display = multiple ? '' : 'none';
  };

  const openLightbox = (gallery, startIndex = 0) => {
    lightboxGallery = gallery;
    lightboxIndex = startIndex;
    lightbox.hidden = false;
    requestAnimationFrame(() => lightbox.classList.add('is-open'));
    document.body.style.overflow = 'hidden';
    showLightboxImage();
  };

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.classList.remove('is-open');
    setTimeout(() => {
      lightbox.hidden = true;
      const anyOpen = $$('.modal.is-open, .lightbox.is-open').length > 0;
      if (!anyOpen) document.body.style.overflow = '';
    }, 280);
  }

  const nextLightbox = () => {
    if (lightboxGallery.length < 2) return;
    lightboxIndex = (lightboxIndex + 1) % lightboxGallery.length;
    showLightboxImage();
  };
  const prevLightbox = () => {
    if (lightboxGallery.length < 2) return;
    lightboxIndex = (lightboxIndex - 1 + lightboxGallery.length) % lightboxGallery.length;
    showLightboxImage();
  };

  lightboxNext.addEventListener('click', nextLightbox);
  lightboxPrev.addEventListener('click', prevLightbox);
  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'ArrowRight') nextLightbox();
    if (e.key === 'ArrowLeft') prevLightbox();
  });

  /* ---- Individual lightbox triggers (hero, principal, library, banner) ---- */
  const bindLightboxTriggers = (root = document) => {
    $$('[data-lightbox-trigger]', root).forEach(el => {
      if (el._lightboxBound) return;
      el._lightboxBound = true;
      el.addEventListener('click', (e) => {
        // If inside facility modal, only trigger when main figure clicked
        const full = el.dataset.full;
        const caption = el.dataset.caption || '';
        if (!full) return;
        // Build gallery from all triggers on the page sharing the same context
        const siblings = $$('[data-lightbox-trigger]', el.closest('.library__gallery, .gallery__grid, .facility-detail__gallery, .principal, .admissions-banner, .about') || document);
        const gallery = siblings.map(s => ({
          full: s.dataset.full,
          caption: s.dataset.caption || ''
        })).filter(g => g.full);
        const startIdx = Math.max(0, siblings.indexOf(el));
        openLightbox(gallery.length ? gallery : [{ full, caption }], startIdx);
      });
    });
  };
  bindLightboxTriggers();

  /* ---- Gallery items → open lightbox with full filtered set ---- */
  $$('.gallery-item').forEach(item => {
    item.addEventListener('click', () => {
      const visibleItems = galleryItems.filter(i => !i.classList.contains('is-hidden'));
      const gallery = visibleItems.map(i => ({
        full: i.dataset.full,
        caption: i.dataset.caption || ''
      }));
      const idx = Math.max(0, visibleItems.indexOf(item));
      openLightbox(gallery, idx);
    });
  });

  /* ---- "Explore Library Gallery" button ---- */
  const exploreLibraryBtn = $('#exploreLibraryBtn');
  if (exploreLibraryBtn) {
    exploreLibraryBtn.addEventListener('click', () => {
      const libItems = galleryItems.filter(i => i.dataset.category === 'library');
      const gallery = libItems.map(i => ({
        full: i.dataset.full,
        caption: i.dataset.caption || ''
      }));
      if (gallery.length) openLightbox(gallery, 0);
    });
  }

  /* ============================================================
     14. CONTACT FORM VALIDATION + MAILTO FALLBACK
     ============================================================ */
  const contactForm  = $('#contactForm');
  const formNotice   = $('#formNotice');
  const mailtoFallback = $('#mailtoFallback');

  const validators = {
    fullName: (v) => {
      if (!v.trim()) return 'Please enter your full name.';
      if (v.trim().length < 2) return 'Name must be at least 2 characters.';
      return '';
    },
    mobile: (v) => {
      const clean = v.replace(/\D/g, '');
      if (!clean) return 'Please enter your mobile number.';
      if (!/^[6-9]\d{9}$/.test(clean)) return 'Enter a valid 10-digit Indian mobile number.';
      return '';
    },
    email: (v) => {
      if (!v.trim()) return 'Please enter your email address.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())) return 'Enter a valid email address.';
      return '';
    },
    subject: (v) => {
      if (!v.trim()) return 'Please enter a subject.';
      if (v.trim().length < 3) return 'Subject must be at least 3 characters.';
      return '';
    },
    message: (v) => {
      if (!v.trim()) return 'Please write your message.';
      if (v.trim().length < 10) return 'Message must be at least 10 characters.';
      return '';
    }
  };

  const showFieldError = (name, message) => {
    const input = contactForm.elements[name];
    const errorEl = $(`[data-error-for="${name}"]`, contactForm);
    const field = input.closest('.field');
    if (errorEl) errorEl.textContent = message;
    field.classList.toggle('has-error', Boolean(message));
  };

  const validateField = (name) => {
    const input = contactForm.elements[name];
    if (!input) return true;
    const msg = validators[name](input.value);
    showFieldError(name, msg);
    return !msg;
  };

  // Live validation on blur & input
  Object.keys(validators).forEach(name => {
    const input = contactForm.elements[name];
    if (!input) return;
    input.addEventListener('blur', () => validateField(name));
    input.addEventListener('input', () => {
      if (input.closest('.field').classList.contains('has-error')) {
        validateField(name);
      }
    });
  });

  // Restrict mobile field to digits only
  const mobileInput = contactForm.elements.mobile;
  if (mobileInput) {
    mobileInput.addEventListener('input', () => {
      mobileInput.value = mobileInput.value.replace(/\D/g, '').slice(0, 10);
    });
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      let allValid = true;
      Object.keys(validators).forEach(name => {
        const ok = validateField(name);
        if (!ok) allValid = false;
      });

      if (!allValid) {
        formNotice.hidden = true;
        // focus first invalid field
        const firstError = $('.field.has-error input, .field.has-error textarea', contactForm);
        firstError?.focus();
        return;
      }

      // Build mailto fallback link with pre-filled content
      const data = {
        name: contactForm.elements.fullName.value.trim(),
        mobile: contactForm.elements.mobile.value.trim(),
        email: contactForm.elements.email.value.trim(),
        subject: contactForm.elements.subject.value.trim(),
        message: contactForm.elements.message.value.trim()
      };

      const body = [
        `Name: ${data.name}`,
        `Mobile: ${data.mobile}`,
        `Email: ${data.email}`,
        '',
        data.message
      ].join('\n');

      const subject = `[Website Enquiry] ${data.subject}`;
      const mailto = `mailto:bhanupv2013@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      if (mailtoFallback) mailtoFallback.href = mailto;

      // Show honest notice
      formNotice.hidden = false;
      formNotice.scrollIntoView({ behavior: 'smooth', block: 'center' });
      showToast('Please review the notice below to send your enquiry.', 'fa-circle-info');
    });
  }

  /* ============================================================
     15. BACK TO TOP
     ============================================================ */
  const backToTop = $('#backToTop');
  const footerTop = $('#footerTop');

  const toggleBackToTop = () => {
    backToTop.classList.toggle('is-visible', window.scrollY > 500);
  };
  window.addEventListener('scroll', toggleBackToTop, { passive: true });
  toggleBackToTop();

  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  backToTop.addEventListener('click', scrollTop);
  footerTop?.addEventListener('click', scrollTop);

  /* ============================================================
     16. RE-BIND LIGHTBOX FOR DYNAMICALLY INJECTED MODAL CONTENT
     ============================================================ */
  // Observe facility modal body for new [data-lightbox-trigger] elements
  if ('MutationObserver' in window && facilityBody) {
    const mo = new MutationObserver(() => bindLightboxTriggers(facilityBody));
    mo.observe(facilityBody, { childList: true, subtree: true });
  }

})();