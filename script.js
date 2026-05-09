/* ============================================================
   TØMRERMESTER BRUNCKE ApS — script.js
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

    /* ========== HEADER: STICKY SCROLL ========== */
    const header = document.getElementById('header');

    const handleScroll = () => {
        if (window.scrollY > 60) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    /* ========== MOBILE MENU ========== */
    const burger      = document.getElementById('burger');
    const mobileMenu  = document.getElementById('mobile-menu');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link, .mobile-cta');

    burger.addEventListener('click', () => {
        const isOpen = burger.classList.toggle('open');
        burger.setAttribute('aria-expanded', isOpen);
        mobileMenu.setAttribute('aria-hidden', !isOpen);
        mobileMenu.classList.toggle('open', isOpen);
    });

    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            burger.classList.remove('open');
            burger.setAttribute('aria-expanded', 'false');
            mobileMenu.classList.remove('open');
            mobileMenu.setAttribute('aria-hidden', 'true');
        });
    });

    /* ========== SMOOTH SCROLL FOR NAV LINKS ========== */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const target = document.querySelector(anchor.getAttribute('href'));
            if (!target) return;
            e.preventDefault();
            const headerHeight = header.offsetHeight;
            const targetTop = target.getBoundingClientRect().top + window.scrollY - headerHeight;
            window.scrollTo({ top: targetTop, behavior: 'smooth' });
        });
    });

    /* ========== SERVICES PANEL ========== */
    const serviceTabs    = document.querySelectorAll('.service-tab');
    const servicePanels  = document.querySelectorAll('.service-panel');
    const servicesSelect = document.getElementById('services-select');

    const switchService = (value) => {
        serviceTabs.forEach(t => {
            t.classList.remove('active');
            t.setAttribute('aria-selected', 'false');
        });
        servicePanels.forEach(p => p.classList.remove('active'));

        const activeTab = document.querySelector(`.service-tab[data-service="${value}"]`);
        if (activeTab) { activeTab.classList.add('active'); activeTab.setAttribute('aria-selected', 'true'); }

        const activePanel = document.getElementById('panel-' + value);
        if (activePanel) activePanel.classList.add('active');

        if (servicesSelect && servicesSelect.value !== value) servicesSelect.value = value;
    };

    serviceTabs.forEach(tab => {
        tab.addEventListener('click', () => switchService(tab.dataset.service));
    });

    if (servicesSelect) {
        servicesSelect.addEventListener('change', () => switchService(servicesSelect.value));
    }

    /* ========== CLIENT TYPE TABS (with auto-cycling) ========== */
    const clientTabs   = document.querySelectorAll('.client-tab');
    const clientPanels = document.querySelectorAll('.client-panel');
    let clientAutoInterval = null;
    let clientIndex = 0;

    const goToClient = (index) => {
        clientIndex = index % clientTabs.length;
        clientTabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
        clientPanels.forEach(p => p.classList.remove('active'));
        clientTabs[clientIndex].classList.add('active');
        clientTabs[clientIndex].setAttribute('aria-selected', 'true');
        const id = 'client-' + clientTabs[clientIndex].dataset.client;
        const panel = document.getElementById(id);
        if (panel) panel.classList.add('active');
    };

    const startClientCycle = () => {
        stopClientCycle();
        clientAutoInterval = setInterval(() => { goToClient(clientIndex + 1); }, 3500);
    };

    const stopClientCycle = () => {
        if (clientAutoInterval) clearInterval(clientAutoInterval);
        clientAutoInterval = null;
    };

    clientTabs.forEach((tab, i) => {
        tab.addEventListener('click', () => {
            stopClientCycle();
            goToClient(i);
        });
    });

    startClientCycle();

    /* ========== REVIEWS CAROUSEL (peek) ========== */
    const track    = document.getElementById('reviews-track');
    const dotsWrap = document.getElementById('review-dots');
    const prevBtn  = document.getElementById('review-prev');
    const nextBtn  = document.getElementById('review-next');

    if (track) {
        const slides     = track.querySelectorAll('.review-slide');
        const dots       = dotsWrap ? dotsWrap.querySelectorAll('.review-dot') : [];
        let current      = 0;
        let autoInterval = null;

        const GAP = 20; // must match CSS gap: 20px

        const getOffset = () => {
            const slideW     = slides[0].offsetWidth;
            const containerW = track.parentElement.offsetWidth;
            const centerX    = (containerW - slideW) / 2;
            return centerX - current * (slideW + GAP);
        };

        const goTo = (index) => {
            const count = slides.length;
            current = (index + count) % count;

            track.style.transform = `translateX(${getOffset()}px)`;

            slides.forEach((slide, i) => slide.classList.toggle('is-active', i === current));

            dots.forEach((dot, i) => {
                dot.classList.toggle('active', i === current);
                dot.setAttribute('aria-selected', i === current);
            });
        };

        const startAuto = () => {
            stopAuto();
            autoInterval = setInterval(() => goTo(current + 1), 6000);
        };

        const stopAuto = () => {
            if (autoInterval) clearInterval(autoInterval);
        };

        if (prevBtn) prevBtn.addEventListener('click', () => { goTo(current - 1); startAuto(); });
        if (nextBtn) nextBtn.addEventListener('click', () => { goTo(current + 1); startAuto(); });

        dots.forEach((dot, i) => {
            dot.addEventListener('click', () => { goTo(i); startAuto(); });
        });

        /* Recalculate on resize */
        window.addEventListener('resize', () => goTo(current), { passive: true });

        /* Touch/swipe */
        let touchStartX = 0;
        track.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
        track.addEventListener('touchend', (e) => {
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (Math.abs(diff) > 40) { goTo(diff > 0 ? current + 1 : current - 1); startAuto(); }
        }, { passive: true });

        /* Pause on hover */
        const carousel = document.getElementById('reviews-carousel');
        if (carousel) {
            carousel.addEventListener('mouseenter', stopAuto);
            carousel.addEventListener('mouseleave', startAuto);
        }

        goTo(0);
        startAuto();
    }

    /* ========== SCROLL REVEAL ========== */
    const revealElements = document.querySelectorAll('.reveal');

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: '0px 0px -40px 0px'
        });

        revealElements.forEach(el => observer.observe(el));
    } else {
        revealElements.forEach(el => el.classList.add('revealed'));
    }

    /* ========== CONTACT FORM — PROJECT BUTTONS ========== */
    const projectBtns  = document.querySelectorAll('.project-btn');
    const projectInput = document.getElementById('project-type');

    projectBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            projectBtns.forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            if (projectInput) projectInput.value = btn.dataset.value;
        });
    });

    /* ========== CONTACT FORM — SUBMIT ========== */
    const form        = document.getElementById('contact-form');
    const formSuccess = document.getElementById('form-success');

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            let valid = true;

            const requiredFields = form.querySelectorAll('[required]');
            requiredFields.forEach(field => {
                field.classList.remove('error');
                const val = field.value.trim();
                if (!val) {
                    field.classList.add('error');
                    valid = false;
                } else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
                    field.classList.add('error');
                    valid = false;
                }
            });

            if (!valid) return;

            const submitBtn = form.querySelector('[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Sender…';

            /* Replace with real fetch() / form service when backend is ready */
            setTimeout(() => {
                form.querySelectorAll('.form-group, .form-row-3, .project-btns, .form-label-main, [type="submit"]').forEach(el => {
                    el.style.display = 'none';
                });
                if (formSuccess) formSuccess.classList.add('visible');
            }, 700);
        });

        form.querySelectorAll('input, textarea').forEach(field => {
            field.addEventListener('input', () => field.classList.remove('error'));
        });
    }

    /* ========== PROJECT MODAL ========== */
    const modal        = document.getElementById('project-modal');
    const modalBackdrop= document.getElementById('modal-backdrop');
    const modalClose   = document.getElementById('modal-close');
    const modalImg     = document.getElementById('modal-img');
    const modalCat     = document.getElementById('modal-cat');
    const modalTitle   = document.getElementById('modal-title');
    const modalDesc    = document.getElementById('modal-desc');
    const modalMeta    = document.getElementById('modal-meta');
    const projectCards = document.querySelectorAll('.project-card');
    const modalCtaLink = document.getElementById('modal-cta-link');

    const openModal = (card) => {
        const img      = card.dataset.img      || '';
        const title    = card.dataset.title    || '';
        const cat      = card.dataset.cat      || '';
        const desc     = card.dataset.desc     || '';
        const areal    = card.dataset.areal    || '';
        const varighed = card.dataset.varighed || '';
        const kunde    = card.dataset.kundetype|| '';

        if (modalImg)   { modalImg.src = img; modalImg.alt = title; }
        if (modalCat)     modalCat.textContent   = cat;
        if (modalTitle)   modalTitle.textContent = title;
        if (modalDesc)    modalDesc.textContent  = desc;
        if (modalMeta) {
            modalMeta.innerHTML = `
                ${areal    ? `<div class="modal-meta-row"><span class="modal-meta-label">Omfang</span><span class="modal-meta-value">${areal}</span></div>` : ''}
                ${varighed ? `<div class="modal-meta-row"><span class="modal-meta-label">Varighed</span><span class="modal-meta-value">${varighed}</span></div>` : ''}
                ${kunde    ? `<div class="modal-meta-row"><span class="modal-meta-label">Kundetype</span><span class="modal-meta-value">${kunde}</span></div>` : ''}
            `;
        }

        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
    };

    const closeModal = () => {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
    };

    projectCards.forEach(card => {
        card.addEventListener('click', () => openModal(card));
        card.style.cursor = 'pointer';
    });

    if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
    if (modalClose)    modalClose.addEventListener('click', closeModal);
    if (modalCtaLink)  modalCtaLink.addEventListener('click', closeModal);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
    });

    /* ========== ACTIVE NAV HIGHLIGHT ON SCROLL ========== */
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');

    const updateActiveNav = () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - header.offsetHeight - 80;
            if (window.scrollY >= sectionTop) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + current) {
                link.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', updateActiveNav, { passive: true });
    updateActiveNav();

    /* ========== COUNTER ANIMATION FOR STATS ========== */
    const statNumbers = document.querySelectorAll('.stat-number');

    const animateCounter = (el) => {
        const target = parseInt(el.textContent, 10);
        const suffix = el.textContent.replace(/[0-9]/g, '');
        const duration = 1200;
        const step = 16;
        const increment = target / (duration / step);
        let current = 0;

        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            el.textContent = Math.floor(current) + suffix;
        }, step);
    };

    if ('IntersectionObserver' in window) {
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    counterObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        statNumbers.forEach(el => counterObserver.observe(el));
    }

});
