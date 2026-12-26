// "Time together" counter. Ticks once a second, only while the tab is visible.
import { $ } from './dom.js';

export function startCountdown(startDate) {
    const refs = {
        days: $('#tDays'), hours: $('#tHours'), minutes: $('#tMinutes'),
        seconds: $('#tSeconds'), years: $('#tYears')
    };

    const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');

    function update() {
        const now = new Date();
        const diff = Math.max(0, now - startDate);
        const totalSeconds = Math.floor(diff / 1000);

        refs.days.textContent = Math.floor(totalSeconds / 86400).toLocaleString('en');
        refs.hours.textContent = Math.floor((totalSeconds % 86400) / 3600);
        refs.minutes.textContent = Math.floor((totalSeconds % 3600) / 60);
        refs.seconds.textContent = totalSeconds % 60;

        // Calendar-accurate years / months / days
        let years = now.getFullYear() - startDate.getFullYear();
        let months = now.getMonth() - startDate.getMonth();
        let days = now.getDate() - startDate.getDate();
        if (days < 0) {
            months -= 1;
            days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
        }
        if (months < 0) { years -= 1; months += 12; }
        refs.years.textContent = "That's " + plural(years, 'year') + ', ' + plural(months, 'month') + ' and ' + plural(days, 'day') + ' of us.';
    }

    let timer = 0;
    const run = () => { if (!timer) { update(); timer = setInterval(update, 1000); } };
    const stop = () => { clearInterval(timer); timer = 0; };
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : run()));
    run();
}
