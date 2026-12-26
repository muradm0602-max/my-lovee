// Small shared UI helpers: toast, dialogs, scroll reveal, glass spotlight, progress bar.

const $ = (sel, root = document) => root.querySelector(sel);

let toastTimer;
export function toast(message) {
    const el = $('#toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
}

export function setupDialogs() {
    document.querySelectorAll('dialog').forEach((dlg) => {
        dlg.addEventListener('click', (e) => {
            // Click on the backdrop (the dialog element itself) or any [data-close] button.
            if (e.target === dlg || e.target.closest('[data-close]')) dlg.close();
        });
        dlg.addEventListener('close', () => {
            if (!document.querySelector('dialog[open]')) document.body.classList.remove('is-locked');
        });
    });
}

export function openDialog(dlg) {
    document.body.classList.add('is-locked');
    dlg.showModal();
}

// Fade-in on scroll for any .reveal element not yet revealed (safe to call again after rendering).
let io;
export function observeReveals(root = document) {
    const els = root.querySelectorAll('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) {
        els.forEach((el) => el.classList.add('in'));
        return;
    }
    io = io || new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                entry.target.classList.add('in');
                io.unobserve(entry.target);
            }
        }
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach((el) => {
        if (el.dataset.stagger !== undefined) {
            const siblings = el.parentElement.children;
            el.style.setProperty('--d', (Array.prototype.indexOf.call(siblings, el) % 6) * 90 + 'ms');
        }
        io.observe(el);
    });
}

// Pointer-following spotlight on .glass elements (event delegation, one listener).
export function glassSpotlight() {
    if (!matchMedia('(hover: hover)').matches) return;
    document.addEventListener('pointermove', (e) => {
        const card = e.target.closest && e.target.closest('.glass');
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', e.clientX - r.left + 'px');
        card.style.setProperty('--my', e.clientY - r.top + 'px');
    }, { passive: true });
}

// Scroll progress bar + timeline fill, one rAF-throttled scroll handler.
export function scrollEffects() {
    const bar = $('#progress');
    const tl = $('#timelineList');
    const fill = $('#timelineFill');
    let ticking = false;

    const update = () => {
        ticking = false;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = 'scaleX(' + (max > 0 ? window.scrollY / max : 0) + ')';
        if (tl && fill) {
            const r = tl.getBoundingClientRect();
            const progress = (window.innerHeight * 0.6 - r.top) / r.height;
            fill.style.setProperty('--fill', Math.min(1, Math.max(0, progress)));
        }
    };
    window.addEventListener('scroll', () => {
        if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
}
