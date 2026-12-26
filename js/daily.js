// Daily love notes: one new note unlocks per day, opened state kept in localStorage.
import { el, $ } from './dom.js';
import { openDialog } from './ui.js';

const STORAGE_KEY = 'loveCalendarOpened';

function readOpened() {
    try {
        return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'));
    } catch {
        return new Set();
    }
}

function writeOpened(set) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...set])); } catch { /* private mode */ }
}

function unlockedCount(startDateStr, total) {
    const [y, m, d] = startDateStr.split('-').map(Number);
    const start = new Date(y, m - 1, d);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffDays = Math.round((today - start) / 86400000);
    return Math.max(1, Math.min(diffDays + 1, total));
}

export function initDaily(notes, startDateStr) {
    const grid = $('#dailyGrid');
    const dialog = $('#dailyDialog');
    const unlocked = unlockedCount(startDateStr, notes.length);
    const opened = readOpened();

    function render() {
        grid.replaceChildren(...notes.map((note, i) => {
            const day = i + 1;
            if (day > unlocked) {
                const left = day - unlocked;
                return el('div', { class: 'daily-card locked', title: 'Unlocks in ' + left + ' day' + (left > 1 ? 's' : ''), 'aria-label': 'Day ' + day + ', locked' },
                    el('span', { class: 'daily-num' }, day),
                    el('span', { class: 'daily-icon', 'aria-hidden': 'true' }, '🔒'));
            }
            const isNew = !opened.has(day);
            return el('button', {
                class: 'daily-card unlocked' + (isNew ? ' new' : ''),
                type: 'button',
                'aria-label': 'Day ' + day + (isNew ? ', new note' : ''),
                onclick: () => open(day, note)
            },
                el('span', { class: 'daily-num' }, day),
                el('span', { class: 'daily-icon', 'aria-hidden': 'true' }, isNew ? '🎁' : '💌'));
        }));
    }

    function open(day, note) {
        $('#dailyDay').textContent = 'Day ' + day;
        $('#dailyText').textContent = note;
        opened.add(day);
        writeOpened(opened);
        openDialog(dialog);
        render();
    }

    render();
}
