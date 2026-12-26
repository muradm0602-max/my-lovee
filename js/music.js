// Music: YouTube embed, loaded only when the user asks for it.
import { $ } from './dom.js';

export function initMusic(videoId) {
    const btn = $('#music');
    const label = $('.music-label', btn);
    const wrap = $('#ytWrap');
    const frame = $('#ytFrame');
    let playing = false;

    btn.addEventListener('click', () => {
        playing = !playing;
        btn.classList.toggle('playing', playing);
        btn.setAttribute('aria-pressed', String(playing));
        label.textContent = playing ? 'Music Playing' : 'Play Music';
        wrap.classList.toggle('show', playing);
        frame.src = playing
            ? 'https://www.youtube-nocookie.com/embed/' + videoId + '?autoplay=1&playsinline=1&loop=1&playlist=' + videoId
            : '';
    });
}
