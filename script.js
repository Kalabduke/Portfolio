/* ============================================================
   Kaleab Abduke — Merged Portfolio Interactions
   Original smooth lamp theme crossfade + DeepSeek 3D cutaway,
   timeline draw, live project filter, copy & Formspree.
   ============================================================ */

const FORMSPREE_FORM_ID = 'mwvrprgw';
const FORMSPREE_ENDPOINT = 'https://formspree.io/f/' + FORMSPREE_FORM_ID;
window.FORMSPREE_ENDPOINT = FORMSPREE_ENDPOINT;
const CV_PDF_PATH = 'cv/Kaleab-Abduke-cv.pdf';

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function showToast(message, type = 'info') {
  const el = document.createElement('div');
  el.textContent = message;
  el.setAttribute('role', 'status');
  el.style.cssText = [
    'position:fixed',
    'bottom:24px',
    'right:24px',
    'z-index:1200',
    'padding:11px 16px',
    'border-radius:8px',
    'font-size:13px',
    'font-weight:500',
    'max-width:320px',
    'color:#F2EFE9',
    `background:${type === 'error' ? '#361818' : '#181A1F'}`,
    `border:1px solid ${type === 'error' ? '#FF7B82' : 'rgba(154,219,255,0.45)'}`,
    'box-shadow:0 12px 30px rgba(0,0,0,0.4)',
    'transition:opacity 0.22s ease, transform 0.22s ease',
  ].join(';');
  document.body.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(6px)';
    setTimeout(() => el.remove(), 240);
  }, 3600);
}

/* ── Original Smooth Ceiling Lamp Toggle ───────────────────── */
function initThemeLamp() {
  const lamp = document.getElementById('theme-toggle');
  if (!lamp) return;

  let isOn = document.documentElement.classList.contains('light-mode');
  let isDragging = false;
  let startY = 0;

  const sync = () => {
    lamp.classList.toggle('on', isOn);
    lamp.setAttribute('aria-pressed', String(isOn));
    lamp.setAttribute('aria-label', isOn ? 'Switch to dark mode' : 'Switch to light mode');
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
      if (!m.media) m.setAttribute('content', isOn ? '#F5F2EC' : '#0E0D0B');
    });
  };

  const toggleLight = () => {
    isOn = !isOn;
    document.documentElement.classList.toggle('light-mode', isOn);
    try {
      localStorage.setItem('theme', isOn ? 'light' : 'dark');
    } catch {}
    sync();
  };

  const pullThenToggle = () => {
    lamp.classList.add('pulling');
    setTimeout(() => {
      lamp.classList.remove('pulling');
      toggleLight();
    }, 260);
  };

  lamp.addEventListener('click', () => {
    if (!isDragging) pullThenToggle();
  });

  lamp.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pullThenToggle();
    }
  });

  lamp.addEventListener('mousedown', (e) => {
    isDragging = false;
    startY = e.clientY;
  });
  lamp.addEventListener('mousemove', (e) => {
    if (e.buttons === 1 && Math.abs(e.clientY - startY) > 8) {
      isDragging = true;
      lamp.classList.add('pulling');
    }
  });
  lamp.addEventListener('mouseup', () => {
    if (isDragging) {
      lamp.classList.remove('pulling');
      toggleLight();
      setTimeout(() => { isDragging = false; }, 100);
    }
  });

  lamp.addEventListener('touchstart', (e) => {
    isDragging = false;
    startY = e.touches[0].clientY;
  }, { passive: true });
  lamp.addEventListener('touchmove', (e) => {
    if (Math.abs(e.touches[0].clientY - startY) > 8) {
      isDragging = true;
      lamp.classList.add('pulling');
    }
  }, { passive: true });
  lamp.addEventListener('touchend', () => {
    if (isDragging) {
      lamp.classList.remove('pulling');
      toggleLight();
      setTimeout(() => { isDragging = false; }, 100);
    }
  });

  sync();
}

/* ── Navigation, Mobile Drawer, Scroll Progress & Scrollspy ── */
function initNavigation() {
  const progressBar = document.getElementById('scroll-progress');
  const menuBtn = document.getElementById('mobile-menu');
  const mobileNav = document.getElementById('mobile-nav');

  const onScroll = () => {
    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, p)).toFixed(4)})`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (menuBtn && mobileNav) {
    const setOpen = (open) => {
      menuBtn.setAttribute('aria-expanded', String(open));
      mobileNav.hidden = !open;
    };
    menuBtn.addEventListener('click', () => {
      setOpen(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
    mobileNav.addEventListener('click', (e) => {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setOpen(false);
    });
  }

  const spyIds = ['about', 'skills', 'system', 'projects', 'cv', 'contact'];
  const navLinks = [...document.querySelectorAll('.nav a[href^="#"]')];
  const mockLinks = [...document.querySelectorAll('.mock-list a[href^="#"]')];
  const targets = spyIds.map((id) => document.getElementById(id)).filter(Boolean);

  if (targets.length && (navLinks.length || mockLinks.length)) {
    let queued = false;
    const syncSpy = () => {
      const line = window.scrollY + 180;
      let activeId = '';
      for (const el of targets) {
        if (el.offsetTop <= line) activeId = '#' + el.id;
      }
      navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === activeId));
      const mockTarget = activeId || '#top';
      mockLinks.forEach((a) => {
        if (a.getAttribute('href') === mockTarget) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
      queued = false;
    };
    window.addEventListener('scroll', () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(syncSpy);
      }
    }, { passive: true });
    syncSpy();
  }
}

/* ── System CSS-3D Interactive Cutaway ─────────────────────── */
function initSystemCutaway() {
  const CAPS = [
    'Packetbeat and Filebeat pick up network traffic and system logs from the hosts they run on.',
    'Everything lands on the net.flow Kafka topic, so the pipeline keeps its place when traffic spikes.',
    'A Spark MLlib model scores each record for quality, so cleaning follows the traffic instead of a fixed rule list.',
    'A detection layer flags port scans, host sweeps, brute-force bursts and data exfiltration.',
    'Records land in typed, ordered indices, ready to visualise in Kibana.',
  ];

  const plates = [...document.querySelectorAll('.plate')];
  const buttons = [...document.querySelectorAll('.layers button')];
  const capNum = document.querySelector('.cap-num');
  const capText = document.querySelector('.cap-text');
  if (!plates.length || !buttons.length || !capNum || !capText) return;

  const activate = (idx) => {
    plates.forEach((el, k) => el.classList.toggle('is-active', k === idx));
    buttons.forEach((el, k) => {
      el.classList.toggle('is-active', k === idx);
      el.setAttribute('aria-pressed', String(k === idx));
    });
    capNum.textContent = String(idx + 1).padStart(2, '0');
    capText.textContent = CAPS[idx] || '';
  };

  buttons.forEach((btn, idx) => {
    btn.addEventListener('mouseenter', () => activate(idx));
    btn.addEventListener('focus', () => activate(idx));
    btn.addEventListener('click', () => activate(idx));
  });
  plates.forEach((plate, idx) => {
    plate.addEventListener('mouseenter', () => activate(idx));
    plate.addEventListener('click', () => activate(idx));
  });
  activate(0);

  const scene = document.getElementById('scene');
  const stack = document.getElementById('stack');
  if (scene && stack && !prefersReducedMotion()) {
    scene.addEventListener('pointermove', (e) => {
      const r = scene.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - 0.5;
      const dy = (e.clientY - r.top) / r.height - 0.5;
      stack.style.setProperty('--rx', `${(58 - dy * 14).toFixed(1)}deg`);
      stack.style.setProperty('--rz', `${(-38 + dx * 16).toFixed(1)}deg`);
    }, { passive: true });
    scene.addEventListener('pointerleave', () => {
      stack.style.removeProperty('--rx');
      stack.style.removeProperty('--rz');
    });
  }
}

/* ── Live Projects Filter & Instant Search ─────────────────── */
function initProjectFilter() {
  const input = document.getElementById('projectSearch');
  const filterBtns = [...document.querySelectorAll('.filter-btn')];
  const cards = [...document.querySelectorAll('.project[data-tags]')];
  const countEl = document.getElementById('projCount');
  const emptyEl = document.getElementById('projEmpty');
  const resetBtn = document.getElementById('resetProjFilter');
  const soonCard = document.querySelector('.project--soon');

  if (!cards.length) return;

  let activeCat = 'all';

  const applyFilter = () => {
    const q = (input ? input.value : '').trim().toLowerCase();
    let visible = 0;

    cards.forEach((card) => {
      const tags = (card.dataset.tags || '').toLowerCase();
      const cat = (card.dataset.cat || '').toLowerCase();
      const text = card.textContent.toLowerCase();
      const catMatch = activeCat === 'all' || cat.includes(activeCat);
      const qMatch = !q || tags.includes(q) || text.includes(q);
      const show = catMatch && qMatch;
      card.hidden = !show;
      if (show) visible++;
    });

    if (soonCard) soonCard.hidden = activeCat !== 'all' || Boolean(q);
    if (emptyEl) emptyEl.hidden = visible > 0;
    if (countEl) {
      countEl.textContent =
        activeCat === 'all' && !q
          ? `Showing all ${cards.length} builds`
          : `Showing ${visible} matching build${visible === 1 ? '' : 's'}`;
    }
  };

  if (input) input.addEventListener('input', applyFilter);

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.cat || 'all';
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      applyFilter();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      activeCat = 'all';
      if (input) input.value = '';
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === 'all')));
      applyFilter();
    });
  }

  applyFilter();
}

/* ── Micro-interactions: Timeline, Ambient Code, Tilt, Reveal ─ */
function initMotionAndPolish() {
  const reduced = prefersReducedMotion();

  const timeline = document.querySelector('.timeline');
  if (timeline) {
    let queued = false;
    const draw = () => {
      const r = timeline.getBoundingClientRect();
      const span = r.height + window.innerHeight * 0.45;
      const seen = window.innerHeight * 0.78 - r.top;
      const p = Math.max(0, Math.min(1, seen / span));
      timeline.style.setProperty('--draw', p.toFixed(3));
      queued = false;
    };
    window.addEventListener('scroll', () => {
      if (!queued) { queued = true; requestAnimationFrame(draw); }
    }, { passive: true });
    draw();
  }

  const layers = [
    [document.querySelector('.snippet--a'), 0.03],
    [document.querySelector('.snippet--b'), 0.055],
    [document.querySelector('.snippet--c'), 0.075],
  ].filter(([el]) => el);

  if (layers.length && !reduced) {
    let queued = false;
    const drift = () => {
      const y = Math.min(window.scrollY, 900);
      for (const [el, speed] of layers) {
        el.style.transform = `translate3d(0, ${(y * speed).toFixed(1)}px, 0)`;
      }
      queued = false;
    };
    window.addEventListener('scroll', () => {
      if (!queued) { queued = true; requestAnimationFrame(drift); }
    }, { passive: true });
  }

  const card = document.querySelector('.app-mock');
  if (card && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(0)}px`);
      card.style.setProperty('--my', `${(e.clientY - r.top).toFixed(0)}px`);
    }, { passive: true });
  }

  if (!reduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('[data-tilt]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${(-py * 3).toFixed(2)}deg) rotateY(${(px * 3).toFixed(2)}deg)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  const targets = [
    ...document.querySelectorAll('.skill-group, .timeline > li, .cv-card, .facts-card'),
  ];
  if (!reduced && 'IntersectionObserver' in window && targets.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '120px 0px 80px 0px', threshold: 0.01 }
    );
    targets.forEach((el) => {
      const parent = el.parentElement;
      const idx = parent ? [...parent.children].indexOf(el) : 0;
      el.style.setProperty('--i', String(Math.max(0, idx)));
      el.classList.add('reveal-item');
      if (el.getBoundingClientRect().top <= window.innerHeight + 80) el.classList.add('in');
      else io.observe(el);
    });
  }

  const nums = [...document.querySelectorAll('[data-count]')];
  if (nums.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        io.unobserve(el);
        if (reduced || Number.isNaN(target)) return;
        const pad = el.dataset.pad ? Number(el.dataset.pad) : 0;
        const start = performance.now();
        const step = (now) => {
          const t = Math.min(1, (now - start) / 700);
          const eased = 1 - Math.pow(1 - t, 3);
          const val = Math.round(target * eased);
          el.textContent = pad ? String(val).padStart(pad, '0') : String(val);
          if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.4 });
    nums.forEach((n) => io.observe(n));
  }
}

/* ── Copy Email, Contact Form (Formspree) & Real PDF CV ─────── */
function initContactAndCv() {
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const label = btn.querySelector('.copy-label');
      const email = btn.dataset.copy || 'kalabduke@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        if (label) label.textContent = 'Copied';
        btn.classList.add('is-copied');
        showToast('Email copied to clipboard');
      } catch {
        showToast('Copy failed — use mailto link directly', 'error');
      }
      setTimeout(() => {
        if (label) label.textContent = 'Copy';
        btn.classList.remove('is-copied');
      }, 2000);
    });
  });

  const downloadBtn = document.getElementById('download-cv-btn');
  if (downloadBtn) {
    downloadBtn.addEventListener('click', (e) => {
      e.preventDefault();
      fetch(CV_PDF_PATH, { method: 'HEAD' })
        .then((res) => {
          if (!res.ok) throw new Error('Missing PDF');
          const link = document.createElement('a');
          link.href = CV_PDF_PATH;
          link.download = 'Kaleab-Abduke-CV.pdf';
          link.click();
          showToast('CV download started');
        })
        .catch(() => showToast('CV PDF could not be located', 'error'));
    });
  }

  const headerEmailBtn = document.getElementById('header-email-btn');
  if (headerEmailBtn) {
    headerEmailBtn.addEventListener('click', (e) => {
      const targetSection = document.getElementById('contact') || document.getElementById('contactForm');
      const nameInput = document.getElementById('cf-name');
      if (targetSection) {
        e.preventDefault();
        targetSection.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText('kalabduke@gmail.com').catch(() => {});
        }
        showToast('Ready to message — kalabduke@gmail.com copied');
        if (nameInput) {
          setTimeout(() => nameInput.focus({ preventScroll: true }), 260);
        }
      }
    });
  }

  const form = document.getElementById('contactForm');
  const doneEl = document.getElementById('formDone');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const formData = new FormData(this);
      const name = String(formData.get('name') || '').trim();
      const email = String(formData.get('email') || '').trim();
      const subject = String(formData.get('subject') || '').trim();
      const message = String(formData.get('message') || '').trim();

      if (!name || !email || !subject || !message) {
        showToast('Please fill in all fields', 'error');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showToast('Please enter a valid email address', 'error');
        return;
      }

      const submitBtn = this.querySelector('button[type="submit"]');
      const original = submitBtn ? submitBtn.textContent : 'Send Message';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }
      if (doneEl) doneEl.hidden = true;

      fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      })
        .then((r) => r.json().catch(() => ({ ok: r.ok })).then((data) => ({ ok: r.ok || Boolean(data && data.ok) })))
        .then(({ ok }) => {
          if (ok) {
            showToast("Message sent! I'll get back to you soon.");
            form.reset();
            if (doneEl) doneEl.hidden = false;
          } else {
            showToast('Something went wrong. Try again or email me directly.', 'error');
          }
        })
        .catch(() => {
          showToast('Could not send. Check your connection or email me directly.', 'error');
        })
        .finally(() => {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = original;
          }
        });
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initThemeLamp();
  initNavigation();
  initSystemCutaway();
  initProjectFilter();
  initMotionAndPolish();
  initContactAndCv();

  const year = document.getElementById('current-year');
  if (year) year.textContent = String(new Date().getFullYear());
});
