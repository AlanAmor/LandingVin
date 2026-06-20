(function () {
  const body = document.body;
  const nav = document.querySelector('.vin-navbar');
  const progress = document.querySelector('.scroll-progress');
  const revealNodes = document.querySelectorAll('[data-reveal]');
  const navLinks = document.querySelectorAll('.nav-link');
  const tiltCards = document.querySelectorAll('.tilt-card');
  const rippleButtons = document.querySelectorAll('.ripple-btn');

  const updateNavbar = () => {
    if (!nav) return;
    nav.classList.toggle('is-scrolled', window.scrollY > 24);
  };

  const updateProgress = () => {
    if (!progress) return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scroll = Math.max(window.scrollY, 0);
    const ratio = docHeight > 0 ? (scroll / docHeight) * 100 : 0;
    progress.style.width = `${Math.min(ratio, 100)}%`;
  };

  const setActiveNav = () => {
    const sections = [...navLinks]
      .map((link) => {
        const id = link.getAttribute('href') || '';
        if (!id.startsWith('#')) return null;
        return document.querySelector(id);
      })
      .filter(Boolean);

    const current = sections.reduce(
      (acc, section) => {
        const rect = section.getBoundingClientRect();
        const distance = Math.abs(rect.top - 120);
        if (distance < acc.distance) {
          return { distance, id: section.id };
        }
        return acc;
      },
      { distance: Infinity, id: '' }
    );

    navLinks.forEach((link) => {
      const id = (link.getAttribute('href') || '').replace('#', '');
      link.classList.toggle('active', current.id === id);
    });
  };

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.2, rootMargin: '0px 0px -10% 0px' }
    );

    revealNodes.forEach((node) => {
      const delay = Number(node.getAttribute('data-reveal-delay') || 0);
      node.style.setProperty('--reveal-delay', `${delay}ms`);
      observer.observe(node);
    });
  } else {
    revealNodes.forEach((node) => node.classList.add('is-visible'));
  }

  tiltCards.forEach((card) => {
    let frame = null;

    const onMove = (event) => {
      if (window.matchMedia('(pointer: coarse)').matches) return;
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      const rx = (py - 0.5) * -6;
      const ry = (px - 0.5) * 8;

      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      });
    };

    const reset = () => {
      cancelAnimationFrame(frame);
      card.style.transform = '';
    };

    card.addEventListener('mousemove', onMove, { passive: true });
    card.addEventListener('mouseleave', reset);
    card.addEventListener('blur', reset);
  });

  rippleButtons.forEach((button) => {
    button.addEventListener('click', (event) => {
      const existing = button.querySelector('.ripple');
      if (existing) existing.remove();

      const circle = document.createElement('span');
      circle.className = 'ripple';
      const size = Math.max(button.clientWidth, button.clientHeight);
      const left = event.clientX - button.getBoundingClientRect().left - size / 2;
      const top = event.clientY - button.getBoundingClientRect().top - size / 2;

      circle.style.width = `${size}px`;
      circle.style.height = `${size}px`;
      circle.style.left = `${left}px`;
      circle.style.top = `${top}px`;
      button.appendChild(circle);
    });
  });

  const onScroll = () => {
    updateNavbar();
    updateProgress();
    setActiveNav();
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', setActiveNav, { passive: true });

  body.classList.add('js-ready');
  onScroll();
})();
