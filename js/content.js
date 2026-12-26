// Renders the JSON-driven sections: reasons, timeline, poems.
import { el, $ } from './dom.js';

export function renderReasons(reasons) {
    const grid = $('#reasonsGrid');
    grid.dataset.stagger = '';
    grid.append(...reasons.map((r) =>
        el('article', { class: 'reason-card glass reveal', dataset: { stagger: '' } },
            el('span', { class: 'icon', 'aria-hidden': 'true' }, r.icon),
            el('h3', {}, r.title),
            el('p', {}, r.text))));
}

export function renderTimeline(items) {
    const list = $('#timelineList');
    list.append(...items.map((item) =>
        el('div', { class: 'tl-item reveal' },
            el('span', { class: 'tl-dot', 'aria-hidden': 'true' }, item.icon),
            el('div', { class: 'tl-card glass' },
                el('span', { class: 'tl-date' }, item.date),
                el('h3', {}, item.title),
                el('p', {}, item.text)))));
}

const COLLAPSE_AFTER_LINES = 9;

export function renderPoems(poems) {
    const list = $('#poemsList');
    list.append(...poems.map((poem) => {
        const lines = poem.text.split('\n').length;
        const collapsible = lines > COLLAPSE_AFTER_LINES;
        const card = el('article', { class: 'poem-card glass reveal' + (collapsible ? ' collapsible' : '') },
            el('span', { class: 'poem-number script-font' }, 'No. ' + poem.id),
            el('div', { class: 'poem-body' }, el('p', { class: 'poem-text', lang: 'az' }, poem.text)));

        if (collapsible) {
            const toggle = el('button', { class: 'poem-toggle', type: 'button', 'aria-expanded': 'false' }, 'Read the poem');
            toggle.addEventListener('click', () => {
                const open = card.classList.toggle('open');
                const body = $('.poem-body', card);
                body.style.maxHeight = open ? body.scrollHeight + 'px' : '';
                toggle.setAttribute('aria-expanded', String(open));
                toggle.textContent = open ? 'Close' : 'Read the poem';
            });
            card.append(toggle);
        }
        return card;
    }));
}
