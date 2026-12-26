// Canvas effects: ambient floating gold dust + hearts, and firework bursts.
// One rAF loop per canvas, paused when the tab is hidden or nothing is on screen.

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PALETTE = ['#cda45e', '#f0dca7', '#f6ecdf', '#c8324f'];

function fitCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
}

function heartPath(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.3);
    ctx.bezierCurveTo(x, y - s * 0.3, x - s, y - s * 0.3, x - s, y + s * 0.3);
    ctx.bezierCurveTo(x - s, y + s * 0.8, x, y + s * 1.1, x, y + s * 1.4);
    ctx.bezierCurveTo(x, y + s * 1.1, x + s, y + s * 0.8, x + s, y + s * 0.3);
    ctx.bezierCurveTo(x + s, y - s * 0.3, x, y - s * 0.3, x, y + s * 0.3);
    ctx.closePath();
}

/* ---- Ambient ------------------------------------------------------------ */

export function startAmbient(canvas) {
    if (reduceMotion) return;
    let { ctx, w, h } = fitCanvas(canvas);
    const count = w < 700 ? 26 : 50;
    const spawn = (initial) => ({
        x: Math.random() * w,
        y: initial ? Math.random() * h : h + 20,
        r: Math.random() * 1.8 + 0.6,
        heart: Math.random() < 0.22,
        size: Math.random() * 6 + 5,
        vy: Math.random() * 0.45 + 0.15,
        sway: Math.random() * 1.2 + 0.3,
        phase: Math.random() * Math.PI * 2,
        color: PALETTE[(Math.random() * PALETTE.length) | 0],
        alpha: Math.random() * 0.45 + 0.25
    });
    const items = Array.from({ length: count }, () => spawn(true));
    let raf = 0;
    let t = 0;

    const frame = () => {
        t += 0.01;
        ctx.clearRect(0, 0, w, h);
        for (const p of items) {
            p.y -= p.vy;
            const x = p.x + Math.sin(t * p.sway + p.phase) * 18;
            if (p.y < -30) Object.assign(p, spawn(false));
            ctx.globalAlpha = p.alpha * Math.min(1, (h - p.y) / 120, p.y / 120 + 0.2);
            ctx.fillStyle = p.color;
            if (p.heart) {
                heartPath(ctx, x, p.y, p.size);
                ctx.fill();
            } else {
                ctx.beginPath();
                ctx.arc(x, p.y, p.r, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        raf = requestAnimationFrame(frame);
    };

    const run = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : run()));
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => ({ ctx, w, h } = fitCanvas(canvas)), 150);
    });
    run();
}

/* ---- Fireworks ---------------------------------------------------------- */

export function createBurst(canvas) {
    let { ctx, w, h } = fitCanvas(canvas);
    let particles = [];
    let raf = 0;

    window.addEventListener('resize', () => ({ ctx, w, h } = fitCanvas(canvas)));

    const frame = () => {
        ctx.clearRect(0, 0, w, h);
        particles = particles.filter((p) => p.life > 0);
        for (const p of particles) {
            p.vy += 0.045;
            p.vx *= 0.985;
            p.x += p.vx;
            p.y += p.vy;
            p.life -= p.decay;
            ctx.globalAlpha = Math.max(p.life, 0);
            ctx.fillStyle = p.color;
            if (p.heart) {
                heartPath(ctx, p.x, p.y, p.size);
                ctx.fill();
            } else {
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.globalAlpha = 1;
        if (particles.length) {
            raf = requestAnimationFrame(frame);
        } else {
            raf = 0;
            ctx.clearRect(0, 0, w, h);
        }
    };

    function explode(x, y, n) {
        for (let i = 0; i < n; i++) {
            const angle = (Math.PI * 2 * i) / n + Math.random() * 0.3;
            const speed = Math.random() * 4.5 + 1.5;
            particles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 1,
                size: Math.random() * 2 + 1.2,
                life: 1,
                decay: Math.random() * 0.012 + 0.008,
                color: PALETTE[(Math.random() * PALETTE.length) | 0],
                heart: Math.random() < 0.12
            });
        }
        if (!raf) raf = requestAnimationFrame(frame);
    }

    return function fireworks(shots = 5) {
        if (reduceMotion) return;
        const count = w < 700 ? 40 : 70;
        for (let i = 0; i < shots; i++) {
            setTimeout(() => {
                if (document.hidden) return;
                explode(w * (0.15 + Math.random() * 0.7), h * (0.15 + Math.random() * 0.45), count);
            }, i * 320);
        }
    };
}
