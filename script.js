const menuButton = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('#main-nav');
const servicesMenu = document.querySelector('.nav-services');
const servicesLink = servicesMenu.querySelector(':scope > a');
const mobileNavigation = window.matchMedia('(max-width: 760px)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const syncServicesDisclosure = () => {
  if (mobileNavigation.matches) {
    servicesLink.setAttribute('aria-expanded', String(servicesMenu.classList.contains('expanded')));
  } else {
    servicesLink.removeAttribute('aria-expanded');
  }
};

syncServicesDisclosure();
mobileNavigation.addEventListener('change', syncServicesDisclosure);

if ('IntersectionObserver' in window && !reducedMotion) {
  document.documentElement.classList.add('js');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });

  document.querySelectorAll('.service-row, .purpose-items article, .intro-image, .service-visual, .contact-form, .detail-hero-copy, .detail-hero-image, .detail-intro > div, .capability, .detail-reference > div, .related-link, .detail-cta h2').forEach((element) => {
    element.classList.add('reveal');
    revealObserver.observe(element);
  });
}

if ('IntersectionObserver' in window) {
  const sectionLinks = [...document.querySelectorAll('.main-nav a[href^="#"]')];
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      sectionLinks.forEach((link) => link.removeAttribute('aria-current'));
      const active = sectionLinks.find((link) => link.hash === `#${entry.target.id}`);
      active?.setAttribute('aria-current', 'location');
    });
  }, { rootMargin: '-25% 0px -65% 0px' });
  ['inicio', 'nosotros', 'servicios', 'contacto'].forEach((id) => {
    const section = document.getElementById(id);
    if (section) sectionObserver.observe(section);
  });

  const serviceLinks = [...document.querySelectorAll('.service-quicknav a')];
  const visibleServices = new Map();
  const serviceObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) visibleServices.set(entry.target, entry);
      else visibleServices.delete(entry.target);
    });
    const visible = [...visibleServices.values()].sort((a, b) => a.boundingClientRect.left - b.boundingClientRect.left)[0];
    if (!visible) return;
    serviceLinks.forEach((link) => {
      if (link.hash === `#${visible.target.id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }, { rootMargin: '-25% 0px -65% 0px' });
  document.querySelectorAll('.service-row').forEach((section) => serviceObserver.observe(section));
}

const serviceCarousel = document.querySelector('.service-carousel');
if (serviceCarousel) {
  const serviceTrack = serviceCarousel.querySelector('.service-list');
  const previousButton = serviceCarousel.querySelector('[data-carousel-prev]');
  const nextButton = serviceCarousel.querySelector('[data-carousel-next]');
  const updateCarouselControls = () => {
    const maxScroll = serviceTrack.scrollWidth - serviceTrack.clientWidth;
    previousButton.disabled = serviceTrack.scrollLeft <= 1;
    nextButton.disabled = serviceTrack.scrollLeft >= maxScroll - 1;
  };
  const moveCarousel = (direction) => {
    serviceTrack.scrollBy({
      left: direction * serviceTrack.clientWidth,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  previousButton.addEventListener('click', () => moveCarousel(-1));
  nextButton.addEventListener('click', () => moveCarousel(1));
  serviceTrack.addEventListener('scroll', updateCarouselControls, { passive: true });
  window.addEventListener('resize', updateCarouselControls);
  updateCarouselControls();
}

menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  mainNav.classList.toggle('open', open);
  if (!open) {
    servicesMenu.classList.remove('expanded');
    servicesLink.setAttribute('aria-expanded', 'false');
  }
});

mainNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    if (link === servicesLink && mobileNavigation.matches) return;
    servicesMenu.classList.remove('expanded');
    servicesLink.setAttribute('aria-expanded', 'false');
    mainNav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Abrir menú');
  });
});

servicesLink.addEventListener('click', (event) => {
  if (mobileNavigation.matches) {
    event.preventDefault();
    const expanded = !servicesMenu.classList.contains('expanded');
    servicesMenu.classList.toggle('expanded', expanded);
    servicesLink.setAttribute('aria-expanded', String(expanded));
  }
});

const contactForm = document.querySelector('#contact-form');
if (contactForm) {
  const contactDialog = document.querySelector('#contact-dialog');
  const dialogContent = contactDialog.querySelector('#contact-dialog-content');
  const formPlaceholder = document.querySelector('#contact-form-placeholder');
  const serviceField = contactForm.elements.servicio;
  const restoreContactForm = () => {
    formPlaceholder.before(contactForm);
  };
  const closeContactDialog = () => {
    restoreContactForm();
    contactDialog.close();
  };

  const openContactDialog = () => {
    dialogContent.append(contactForm);
    contactForm.classList.add('is-visible');
    contactDialog.showModal();
    serviceField.focus();
  };

  contactDialog.querySelector('[data-close-contact]').addEventListener('click', () => {
    closeContactDialog();
  });
  contactDialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeContactDialog();
  });
  contactDialog.addEventListener('close', restoreContactForm);

  const requestedService = new URLSearchParams(window.location.search).get('servicio');
  if (requestedService) {
    const option = [...serviceField.options].find((item) => item.dataset.service === requestedService);
    if (option) {
      serviceField.value = option.value;
      contactForm.elements.asunto.value = `Información sobre ${option.textContent.trim()}`;
    } else {
      console.error(`No se reconoce el servicio solicitado: ${requestedService}`);
      contactForm.querySelector('.form-note').textContent = 'No reconocimos el servicio. Selecciónalo en la lista para continuar.';
    }
    openContactDialog();
    const url = new URL(window.location.href);
    url.searchParams.delete('servicio');
    window.history.replaceState(null, '', url);
  }

  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const selectedService = serviceField.selectedOptions[0].textContent.trim();
    const message = [
      `Hola, soy ${data.get('nombre')}.`,
      `Correo: ${data.get('correo')}.`,
      data.get('telefono') ? `Teléfono: ${data.get('telefono')}.` : '',
      `Servicio de interés: ${selectedService}.`,
      `Asunto: ${data.get('asunto')}.`,
      `Mensaje: ${data.get('mensaje')}`,
    ].filter(Boolean).join('\n');
    window.open(`https://wa.me/573182657969?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  });
}

document.querySelectorAll('#year, .year-now').forEach((year) => {
  year.textContent = new Date().getFullYear();
});
