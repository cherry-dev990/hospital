(() => {
  const phone = '919989513630';
  const nav = document.querySelector('#nav');
  const menu = document.querySelector('.menu-toggle');
  const navLinks = [...document.querySelectorAll('.nav-links a')];
  const appointmentDialog = document.querySelector('#appointmentModal');
  const form = document.querySelector('#appointmentForm');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heroModel = document.querySelector('#heroMedicalModel');

  if (heroModel) {
    if (reducedMotion) heroModel.removeAttribute('auto-rotate');
    const revealHeroModel = () => heroModel.classList.add('is-loaded');
    heroModel.addEventListener('load', revealHeroModel, { once: true });
    if (heroModel.loaded) revealHeroModel();
  }

  document.querySelector('#year').textContent = new Date().getFullYear();

  const onScroll = () => {
    const scrollable = document.documentElement.scrollHeight - innerHeight;
    document.querySelector('#progressBar').style.width = `${scrollable > 0 ? (scrollY / scrollable) * 100 : 0}%`;
    nav.classList.toggle('scrolled', scrollY > 35);
    document.querySelector('.back-top').classList.toggle('visible', scrollY > 550);
    if (!reducedMotion && innerWidth > 760 && scrollY < innerHeight * 1.4) {
      document.querySelector('.hero-photo').style.transform = `scale(1) translateY(${scrollY * 0.12}px)`;
    }
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.11, rootMargin: '0px 0px -25px 0px' });
  document.querySelectorAll('.reveal').forEach((item) => observer.observe(item));

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => link.classList.toggle('active', link.hash === `#${entry.target.id}`));
    });
  }, { rootMargin: '-35% 0px -58% 0px' });
  document.querySelectorAll('main section[id]').forEach((section) => sectionObserver.observe(section));

  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('menu-open', open);
    document.body.classList.toggle('menu-active', open);
  });
  const closeMenu = () => {
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Open menu');
    nav.classList.remove('menu-open');
    document.body.classList.remove('menu-active');
  };
  navLinks.forEach((link) => link.addEventListener('click', closeMenu));

  const openDialog = (dialog) => {
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('dialog-active');
  };
  const closeDialog = (dialog) => {
    if (dialog.open) dialog.close();
    if (!document.querySelector('dialog[open]')) document.body.classList.remove('dialog-active');
  };
  document.querySelectorAll('[data-appointment]').forEach((button) => button.addEventListener('click', () => {
    openDialog(appointmentDialog);
  }));
  document.querySelectorAll('.modal-close').forEach((button) => button.addEventListener('click', () => {
    closeDialog(button.closest('dialog'));
  }));
  [appointmentDialog].forEach((dialog) => {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) closeDialog(dialog);
    });
    dialog.addEventListener('close', () => {
      if (!document.querySelector('dialog[open]')) document.body.classList.remove('dialog-active');
    });
  });

  const toggleCardDetails = (card) => {
    const expanded = card.getAttribute('aria-expanded') !== 'true';
    card.setAttribute('aria-expanded', String(expanded));
    card.classList.toggle('is-expanded', expanded);
    const description = card.querySelector('.service-description, p[id^="care-description-"]');
    if (description) description.setAttribute('aria-hidden', String(!expanded));
  };
  document.querySelectorAll('.service-card, .care-item').forEach((card) => {
    card.addEventListener('click', () => toggleCardDetails(card));
    if (card.matches('.care-item')) {
      card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          toggleCardDetails(card);
        }
      });
    }
  });

  document.querySelectorAll('[data-department]').forEach((button) => button.addEventListener('click', () => {
    const requested = button.dataset.department;
    const select = form.elements.department;
    const aliases = { 'laboratory services': 'laboratory & diagnostic services' };
    const wanted = (aliases[requested.toLowerCase()] || requested).toLowerCase();
    const match = [...select.options].find((option) => option.textContent.trim().toLowerCase() === wanted);
    if (match) select.value = match.value;
    document.querySelector('.modal-form-view').hidden = false;
    document.querySelector('.modal-success').hidden = true;
    openDialog(appointmentDialog);
  }));

  const dateInput = form.elements.date;
  const today = new Date();
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  dateInput.min = localDate;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const phoneNumber = String(data.get('phone') || '').trim();
    const department = String(data.get('department') || '');
    const digits = phoneNumber.replace(/\D/g, '');
    const error = form.querySelector('.form-error');
    error.textContent = '';
    if (!name || !phoneNumber || !department) {
      error.textContent = 'Please complete your name, phone number, and department.';
      return;
    }
    if (digits.length < 10 || digits.length > 13) {
      error.textContent = 'Please enter a valid phone number (10–13 digits).';
      return;
    }
    const preferredDate = String(data.get('date') || '');
    if (preferredDate && preferredDate < localDate) {
      error.textContent = 'Please choose today or a future date.';
      return;
    }
    const lines = [
      'Hello Shraddha Hospital, I would like to request an appointment.',
      '', `Name: ${name}`, `Phone: ${phoneNumber}`, `Department: ${department}`,
      ...(preferredDate ? [`Preferred date: ${preferredDate}`] : []),
      ...(String(data.get('message') || '').trim() ? [`Message: ${String(data.get('message')).trim()}`] : []),
      '', 'I understand this is a request pending hospital confirmation.'
    ];
    document.querySelector('.success-whatsapp').href = `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
    document.querySelector('.modal-form-view').hidden = true;
    document.querySelector('.modal-success').hidden = false;
  });
  document.querySelector('.success-back').addEventListener('click', () => {
    document.querySelector('.modal-success').hidden = true;
    document.querySelector('.modal-form-view').hidden = false;
  });
  document.querySelector('.success-whatsapp').addEventListener('click', () => {
    setTimeout(() => closeDialog(appointmentDialog), 150);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
})();
