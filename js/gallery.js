// Photo gallery: 4 slots stored in Cloudinary so both of you see the same photos.
//
// One-time setup (~2 minutes), then fill in data/config.json -> "cloudinary":
//  1. Free account: https://cloudinary.com/users/register/free
//  2. Dashboard: copy "Cloud name" -> cloudName
//  3. Settings > Upload > Upload presets > Add: Signing mode = Unsigned,
//     Unique filename = OFF, Overwrite = ON. Copy the preset name -> uploadPreset
import { el, $ } from './dom.js';
import { toast, openDialog } from './ui.js';

// 1x1 transparent PNG: "deleting" a photo overwrites the cloud image with this.
const BLANK_PIXEL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const PAGE_LOAD = Date.now();

export function initGallery(config) {
    const { cloudName, uploadPreset, folder } = config.cloudinary;
    const configured = cloudName !== 'YOUR_CLOUD_NAME' && uploadPreset !== 'YOUR_UPLOAD_PRESET';
    const grid = $('#galleryGrid');
    const input = $('#photoInput');
    const lightbox = $('#lightbox');
    const slots = config.photoSlots;
    let activeSlot = 0;

    if (!configured) {
        $('#gallerySubtitle').textContent = 'Photo uploads are not set up yet. See js/gallery.js for the 2-minute Cloudinary setup.';
    }

    const publicId = (i) => folder + '/lovephoto-' + i;
    const plainUrl = (i, bust) => 'https://res.cloudinary.com/' + cloudName + '/image/upload/' + publicId(i) + '.jpg?t=' + bust;
    const thumbUrl = (i, bust) => 'https://res.cloudinary.com/' + cloudName + '/image/upload/c_limit,w_900,q_auto,f_auto/' + publicId(i) + '.jpg?t=' + bust;

    const slotEl = (i) => grid.children[i];

    function placeholder(i, text) {
        const slot = slotEl(i);
        slot.classList.remove('has-photo');
        slot.replaceChildren(el('div', { class: 'photo-placeholder' },
            text ? null : slots[i].emoji,
            el('small', {}, text || slots[i].label)));
    }

    function showPhoto(i, fullSrc, thumbSrc) {
        const slot = slotEl(i);
        slot.classList.add('has-photo');
        const img = el('img', { src: thumbSrc || fullSrc, alt: slots[i].label, loading: 'lazy', decoding: 'async' });
        img.addEventListener('error', () => { if (img.src !== fullSrc) img.src = fullSrc; }, { once: true });
        slot.replaceChildren(
            img,
            el('button', { class: 'photo-delete', type: 'button', 'aria-label': 'Remove photo', onclick: (e) => { e.stopPropagation(); removePhoto(i); } }, '×'));
        slot.dataset.full = fullSrc;
    }

    function onSlotActivate(i) {
        const slot = slotEl(i);
        if (slot.classList.contains('has-photo')) {
            $('#lightboxImg').src = slot.dataset.full;
            openDialog(lightbox);
            return;
        }
        if (!configured) { toast('Photo storage is not set up yet.'); return; }
        activeSlot = i;
        input.click();
    }

    grid.append(...slots.map((s, i) => {
        const slot = el('div', {
            class: 'photo-slot glass reveal', role: 'button', tabindex: '0', 'aria-label': s.label,
            dataset: { stagger: '' },
            onclick: () => onSlotActivate(i),
            onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSlotActivate(i); } }
        });
        return slot;
    }));
    slots.forEach((_, i) => placeholder(i));

    /* ---- upload / remove ---- */

    function resizeImage(file, maxDim, quality) {
        return new Promise((resolve, reject) => {
            const url = URL.createObjectURL(file);
            const img = new Image();
            img.onload = () => {
                URL.revokeObjectURL(url);
                const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
                const canvas = document.createElement('canvas');
                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);
                canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not process image'))), 'image/jpeg', quality);
            };
            img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read image')); };
            img.src = url;
        });
    }

    async function upload(i, blob) {
        const form = new FormData();
        form.append('file', blob, 'lovephoto-' + i + '.jpg');
        form.append('upload_preset', uploadPreset);
        form.append('public_id', publicId(i));
        const res = await fetch('https://api.cloudinary.com/v1_1/' + cloudName + '/image/upload', { method: 'POST', body: form });
        if (!res.ok) throw new Error('Upload failed');
        return res.json();
    }

    input.addEventListener('change', async () => {
        const file = input.files[0];
        input.value = '';
        if (!file) return;
        const i = activeSlot;
        placeholder(i, 'Uploading…');
        try {
            const blob = await resizeImage(file, 1600, 0.85);
            const result = await upload(i, blob);
            const bust = Date.now();
            showPhoto(i, result.secure_url + '?t=' + bust, thumbUrl(i, bust));
            toast('Photo saved ❤️');
        } catch (err) {
            console.error(err);
            toast('Could not upload the photo. Check your connection and try again.');
            placeholder(i);
        }
    });

    async function removePhoto(i) {
        if (!configured) { placeholder(i); return; }
        placeholder(i, 'Removing…');
        try {
            const blank = await (await fetch(BLANK_PIXEL)).blob();
            await upload(i, blank);
            toast('Photo removed');
        } catch (err) {
            console.error(err);
            toast('Could not remove the photo. Please try again.');
        }
        placeholder(i);
    }

    /* ---- load existing photos ---- */

    if (!configured) return;
    slots.forEach((_, i) => {
        const probe = new Image();
        probe.onload = () => {
            if (probe.naturalWidth <= 2 && probe.naturalHeight <= 2) placeholder(i);
            else showPhoto(i, plainUrl(i, PAGE_LOAD), probe.src);
        };
        probe.onerror = () => placeholder(i);
        probe.src = thumbUrl(i, PAGE_LOAD);
    });
}
