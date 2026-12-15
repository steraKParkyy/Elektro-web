// ===========================
// NAVIGÁCIA - aktívna sekcia
// ===========================

const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');
const sideLinks = document.querySelectorAll('.side-link');
const desktopNav = document.getElementById('desktopNav');
const sideNav = document.getElementById('sideNav');
let previousActiveNavIndex = -1;

function updateActiveNav() {
    const scrollY = window.scrollY;
    sections.forEach(section => {
        const sectionTop = section.offsetTop - 120;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');
        if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
            const activeNavIndex = Array.from(navLinks).findIndex(
                link => link.getAttribute('href') === `#${sectionId}`
            );
            if (activeNavIndex !== -1 && activeNavIndex !== previousActiveNavIndex) {
                const isReverse = previousActiveNavIndex !== -1 && activeNavIndex < previousActiveNavIndex;
                navLinks.forEach((link, index) => {
                    link.classList.toggle('active', index === activeNavIndex);
                    link.classList.toggle('nav-link--reverse', index === activeNavIndex && isReverse);
                });
                sideLinks.forEach((link, index) => {
                    link.classList.toggle('active', index === activeNavIndex);
                    link.classList.toggle('side-link--reverse', index === activeNavIndex && isReverse);
                });
                previousActiveNavIndex = activeNavIndex;
            }
        }
    });
}

function updateNavStyle() {
    desktopNav.classList.toggle('scrolled', window.scrollY > 50);
}

window.addEventListener('scroll', () => {
    updateActiveNav();
    updateNavStyle();
});

updateActiveNav();

// Mobilná navigácia: prvé ťuknutie rozbalí názvy, druhé otvorí sekciu.
sideLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        if (!window.matchMedia('(max-width: 768px)').matches) return;

        if (!sideNav.classList.contains('expanded')) {
            e.preventDefault();
            sideNav.classList.add('expanded');
            return;
        }

        sideNav.classList.remove('expanded');
    });
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') sideNav.classList.remove('expanded');
});


// ===========================
// FORMULÁR - odoslanie
// ===========================

const form = document.getElementById('kontaktForm');
const formSuccess = document.getElementById('formSuccess');
const workTypeSelect = document.getElementById('typ');

document.querySelectorAll('.sluzba-card a[data-work-type]').forEach(link => {
    link.addEventListener('click', () => {
        workTypeSelect.value = link.dataset.workType;
    });
});

document.querySelectorAll('.sluzba-partnership-toggle').forEach(button => {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    let panelAnimation;

    button.addEventListener('click', () => {
        const isExpanded = button.getAttribute('aria-expanded') === 'true';
        const startHeight = panel.hidden ? 0 : panel.getBoundingClientRect().height;
        const startOpacity = panel.hidden ? 0 : Number.parseFloat(getComputedStyle(panel).opacity);
        const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        panelAnimation?.cancel();
        button.setAttribute('aria-expanded', String(!isExpanded));
        panel.hidden = false;
        panel.style.height = `${startHeight}px`;
        panel.style.opacity = String(startOpacity);

        const finishAnimation = () => {
            if (button.getAttribute('aria-expanded') === 'true') {
                panel.style.height = 'auto';
                panel.style.opacity = '1';
                panel.style.overflow = 'visible';
            } else {
                panel.hidden = true;
                panel.style.height = '0px';
                panel.style.opacity = '0';
                panel.style.overflow = 'hidden';
            }
            panelAnimation = null;
        };

        if (isReducedMotion) {
            finishAnimation();
            return;
        }

        panel.style.overflow = 'hidden';
        panelAnimation = panel.animate(
            [
                { height: `${startHeight}px`, opacity: startOpacity },
                { height: `${isExpanded ? 0 : panel.scrollHeight}px`, opacity: isExpanded ? 0 : 1 }
            ],
            { duration: 1000, easing: 'ease-in-out' }
        );
        panelAnimation.onfinish = finishAnimation;
    });
});

form.addEventListener('submit', function(e) {
    e.preventDefault();

    const meno = document.getElementById('meno').value.trim();
    const telefon = document.getElementById('telefon').value.trim();
    const typ = document.getElementById('typ').value;
    const sprava = document.getElementById('sprava').value.trim();

    if (!meno || !telefon || !typ || !sprava) {
        alert('Prosím vyplňte všetky povinné polia.');
        return;
    }

    // -----------------------------------------------
    // TU NESKÔR PRIDÁŠ FORMSPREE:
    // fetch('https://formspree.io/f/TVOJ_KOD', {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify({ meno, telefon, typ, sprava })
    // });
    // -----------------------------------------------

    form.reset();
    formSuccess.classList.add('visible');
    setTimeout(() => formSuccess.classList.remove('visible'), 5000);
});


// ===========================
// LIGHTBOX
// ===========================

const galleryImgs = document.querySelectorAll('.galeria-img');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxCounter = document.getElementById('lightboxCounter');
const lightboxClose = document.getElementById('lightboxClose');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');

let currentIndex = 0;

const images = Array.from(galleryImgs).map(img => ({
    src: img.src,
    alt: img.alt
}));

function openLightbox(index) {
    currentIndex = index;
    updateLightbox();
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
}

function updateLightbox() {
    const item = images[currentIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxCaption.textContent = item.alt;
    lightboxCounter.textContent = `${currentIndex + 1} / ${images.length}`;
}

function showPrev() {
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    updateLightbox();
}

function showNext() {
    currentIndex = (currentIndex + 1) % images.length;
    updateLightbox();
}

galleryImgs.forEach((img, index) => {
    img.addEventListener('click', () => openLightbox(index));
});

lightboxClose.addEventListener('click', closeLightbox);
lightboxPrev.addEventListener('click', showPrev);
lightboxNext.addEventListener('click', showNext);

lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showPrev();
    if (e.key === 'ArrowRight') showNext();
});

let touchStartX = 0;
lightbox.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; });
lightbox.addEventListener('touchend', (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) diff > 0 ? showNext() : showPrev();
});


// ===========================
// ANIMÁCIE PRI SCROLLOVANÍ
// ===========================

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('.sluzba-card, .eshop-card, .galeria-item, .hodnota, .info-item').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(el);
});


