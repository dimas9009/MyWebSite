// =============================================================
// main.js - bakun.net personal site
// =============================================================

document.addEventListener('DOMContentLoaded', () => {
    initSeasonalEffects();
    initCertsCarousel();
    initScrollAnimations();
    initToggles();
});

// -------------------------------------------------------------
// Toggle buttons
// Wired up here rather than with inline onclick= so the page can ship
// a Content-Security-Policy without 'unsafe-inline'.
// -------------------------------------------------------------

function initToggles() {
    const certs = document.querySelector('.see-more-btn');
    if (certs) certs.addEventListener('click', () => toggleMoreCerts(certs));

    const jobs = document.querySelector('.history-btn');
    if (jobs) jobs.addEventListener('click', () => toggleMoreJobs(jobs));
}

// -------------------------------------------------------------
// Seasonal effects
// 🎄 December  → Santa hat + snow
// 🎂 September 8 → Party hat + confetti
// -------------------------------------------------------------

function initSeasonalEffects() {
    const now   = new Date();
    const month = now.getMonth(); // 0-indexed: 11 = December, 8 = September
    const day   = now.getDate();

    if (month === 11) {
        showHat('.santa-hat');
        startSnow();
    }

    if (month === 8 && day === 8) {
        showHat('.party-hat');
        startConfetti();
    }
}

// Hats are pinned to a point on the photo, not to the panel. The photo is a
// background with `background-size: cover`, so how it is cropped depends on
// the panel's height (and on the layout on phones). Fixed px offsets drift
// off the cat whenever the content next to it changes.
//
// photo: natural size of assets/Main_photo.webp - update if the photo changes
// spot:  where the brim centre sits on the photo (photo px), brim width
//        (photo px) and tilt (deg, negative = counter-clockwise)
// svg:   brim centre and brim width inside the hat's SVG, as fractions of
//        its viewBox, plus the viewBox aspect (height / width)
const HAT_PHOTO = { w: 600, h: 801 };
const HATS = {
    '.santa-hat': {
        spot: { x: 240, y: 196, width: 138, rotate: -22 },
        svg:  { cx: 100 / 210, cy: 140 / 175, brim: 150 / 210, aspect: 175 / 210 }
    },
    '.party-hat': {
        spot: { x: 240, y: 196, width: 120, rotate: -22 },
        svg:  { cx: 80 / 160, cy: 170 / 200, brim: 120 / 160, aspect: 200 / 160 }
    }
};

function showHat(selector) {
    const wrapper = document.querySelector(selector);
    const img = wrapper.querySelector('img[data-src]');
    if (img) img.src = img.dataset.src;
    wrapper.style.display = 'block';

    const panel = wrapper.closest('.photo-panel');
    const place = () => placeHat(wrapper, panel, HATS[selector]);
    place();
    if ('ResizeObserver' in window) new ResizeObserver(place).observe(panel);
    else window.addEventListener('resize', place);
}

function placeHat(hat, panel, { spot, svg }) {
    const W = panel.clientWidth;
    const H = panel.clientHeight;
    // Same maths the browser uses for `cover` + background-position in %
    const scale = Math.max(W / HAT_PHOTO.w, H / HAT_PHOTO.h);
    const [px, py] = getComputedStyle(panel).backgroundPosition
        .split(' ').map(v => (parseFloat(v) || 0) / 100);
    const offsetX = (W - HAT_PHOTO.w * scale) * px;
    const offsetY = (H - HAT_PHOTO.h * scale) * py;

    const width  = spot.width * scale / svg.brim;
    const height = width * svg.aspect;
    hat.style.width  = `${width}px`;
    hat.style.left   = `${offsetX + spot.x * scale - svg.cx * width}px`;
    hat.style.top    = `${offsetY + spot.y * scale - svg.cy * height}px`;
    hat.style.transformOrigin = `${svg.cx * 100}% ${svg.cy * 100}%`;
    hat.style.transform = `rotate(${spot.rotate}deg)`;
}

function startSnow() {
    const container = document.querySelector('.main-container');
    const flakes    = ['❄', '❅', '❆', '·', '*'];

    setInterval(() => {
        const el = document.createElement('span');
        el.className = 'snowflake';
        el.textContent = flakes[Math.floor(Math.random() * flakes.length)];
        el.style.left            = `${Math.random() * 100}%`;
        el.style.animationDuration = `${Math.random() * 3 + 2}s`;
        el.style.fontSize        = `${Math.random() * 10 + 8}px`;
        el.style.opacity         = Math.random() * 0.6 + 0.3;
        container.appendChild(el);
        setTimeout(() => el.remove(), 5000);
    }, 300);
}

function startConfetti() {
    const container = document.querySelector('.main-container');
    const colors    = ['#ff69b4', '#FFD700', '#00c853', '#00aaff', '#ff4444', '#aa44ff'];

    setInterval(() => {
        const el = document.createElement('span');
        el.className = 'confetti';
        el.style.left            = `${Math.random() * 100}%`;
        el.style.background      = colors[Math.floor(Math.random() * colors.length)];
        el.style.animationDuration = `${Math.random() * 3 + 2}s`;
        el.style.width           = `${Math.random() * 8 + 5}px`;
        el.style.height          = `${Math.random() * 5 + 4}px`;
        el.style.borderRadius    = Math.random() > 0.5 ? '50%' : '0';
        container.appendChild(el);
        setTimeout(() => el.remove(), 5000);
    }, 150);
}

// -------------------------------------------------------------
// Certifications carousel - drag to scroll
// Click navigates to Credly; drag scrolls without navigating
// -------------------------------------------------------------

function initCertsCarousel() {
    const row = document.querySelector('.certs-row');
    let isDown = false, startPageX, startScrollLeft, wasDrag = false;

    row.addEventListener('mousedown', e => {
        e.preventDefault();
        isDown = true;
        wasDrag = false;
        startPageX = e.pageX;
        startScrollLeft = row.scrollLeft;
        row.classList.add('dragging');
    });

    row.addEventListener('mouseleave', () => {
        isDown = false;
        row.classList.remove('dragging');
    });

    row.addEventListener('mouseup', () => {
        isDown = false;
        row.classList.remove('dragging');
    });

    row.addEventListener('mousemove', e => {
        if (!isDown) return;
        e.preventDefault();
        const dx = e.pageX - startPageX;
        if (Math.abs(dx) > 8) wasDrag = true;
        row.scrollLeft = startScrollLeft - dx;
    });

    // Intercept every click: open link only if no drag happened
    row.addEventListener('click', e => {
        e.preventDefault();
        if (!wasDrag) {
            const link = e.target.closest('a');
            if (link) window.open(link.href, '_blank');
        }
        wasDrag = false;
    });

    // Prevent browser's native image drag ghost
    row.querySelectorAll('img').forEach(img => {
        img.setAttribute('draggable', 'false');
        img.addEventListener('dragstart', e => e.preventDefault());
    });
}

// -------------------------------------------------------------
// Scroll animations — fade-in + slide-up on section enter
// -------------------------------------------------------------

function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.about, .skills-section, .badges-section, .experience-section')
        .forEach(el => observer.observe(el));
}

// -------------------------------------------------------------
// Experience section - show/hide extra jobs
// -------------------------------------------------------------

function toggleMoreCerts(btn) {
    const extras = document.querySelectorAll('.extra-cert');
    const opening = getComputedStyle(extras[0]).display === 'none';
    extras.forEach(el => el.style.display = opening ? 'block' : 'none');
    btn.textContent = opening ? '← Hide' : 'See More →';
}

function toggleMoreJobs(btn) {
    const extras = document.querySelectorAll('.extra-job');
    const hint   = document.querySelector('.linkedin-hint');
    const opening = getComputedStyle(extras[0]).display === 'none';

    extras.forEach(el => el.style.display = opening ? 'block' : 'none');
    hint.style.display = opening ? 'block' : 'none';
    btn.closest('.timeline').classList.toggle('expanded', opening);

    btn.querySelector('.history-btn-text').textContent = opening
        ? 'collapse'
        : `Details & ${extras.length} more positions`;
    btn.querySelector('.history-btn-arrow').textContent = opening ? '↑' : '↓';
    btn.classList.toggle('open', opening);
}
