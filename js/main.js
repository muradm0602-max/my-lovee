// Entry point: loads the JSON content, renders sections, wires everything up.
import { $ } from './dom.js';
import { setupDialogs, openDialog, observeReveals, glassSpotlight, scrollEffects } from './ui.js';
import { startAmbient, createBurst } from './effects.js';
import { renderReasons, renderTimeline, renderPoems } from './content.js';
import { startCountdown } from './countdown.js';
import { initDaily } from './daily.js';
import { initGallery } from './gallery.js';
import { initMusic } from './music.js';

const loadJSON = (name) => fetch('data/' + name + '.json').then((r) => {
    if (!r.ok) throw new Error('Could not load ' + name);
    return r.json();
});

async function boot() {
    const fireworks = createBurst($('#fxBurst'));

    // Entrance envelope
    const envelope = $('#envelope');
    envelope.addEventListener('click', () => {
        if (envelope.classList.contains('open')) return;
        envelope.classList.add('open');
        setTimeout(() => {
            $('#entrance').classList.add('hidden');
            $('#main').classList.add('visible');
            document.body.classList.remove('is-locked');
            startAmbient($('#fxAmbient'));
            fireworks(4);
        }, 1800);
    }, { once: true });

    setupDialogs();
    glassSpotlight();
    scrollEffects();

    $('#openHeart').addEventListener('click', () => {
        openDialog($('#messageDialog'));
        fireworks(6);
    });

    try {
        const [config, reasons, timeline, poems, notes] = await Promise.all(
            ['config', 'reasons', 'timeline', 'poems', 'daily-notes'].map(loadJSON));

        renderReasons(reasons);
        renderTimeline(timeline);
        renderPoems(poems);
        initGallery(config);
        initDaily(notes, config.dailyNotesStartDate);
        startCountdown(new Date(config.startDate));
        initMusic(config.youtubeVideoId);
    } catch (err) {
        console.error(err);
        $('#main').insertAdjacentHTML('afterbegin',
            '<p style="padding:20px;text-align:center;color:#f0dca7">Content failed to load. Open the site through a web server, not by double-clicking the file.</p>');
    }

    observeReveals();
}

boot();
