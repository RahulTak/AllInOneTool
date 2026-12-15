export function init() {
    const title = document.getElementById('serp-title');
    const desc = document.getElementById('serp-desc');
    const url = document.getElementById('serp-url');

    const pTitle = document.getElementById('preview-title');
    const pDesc = document.getElementById('preview-desc');
    const pUrl = document.getElementById('preview-url');
    const previewBox = document.getElementById('serp-preview-box');

    const titleCount = document.getElementById('serp-title-counter');
    const descCount = document.getElementById('serp-desc-counter');

    const desktopBtn = document.getElementById('serp-mode-desktop');
    const mobileBtn = document.getElementById('serp-mode-mobile');
    const resetBtn = document.getElementById('serp-reset');

    if (!title) return;

    const DEFAULT_TITLE = 'My Website Home - Secure Client Tools Platform';
    const DEFAULT_DESC = 'Use our free web utilities to compress photos, merge PDF files, convert base converters, and run ciphers completely offline locally inside your browser memory.';
    const DEFAULT_URL = 'https://example.com/tools';

    const measureCanvas = document.createElement('canvas');
    const measureCtx = measureCanvas.getContext('2d');

    function estimatePixels(text, font) {
        if (!measureCtx || !text) return 0;
        measureCtx.font = font;
        return Math.round(measureCtx.measureText(text).width);
    }

    function setPreviewMode(mode) {
        if (!previewBox || !desktopBtn || !mobileBtn) return;
        if (mode === 'mobile') {
            previewBox.style.maxWidth = '360px';
            mobileBtn.classList.replace('btn-secondary', 'btn-primary');
            desktopBtn.classList.replace('btn-primary', 'btn-secondary');
        } else {
            previewBox.style.maxWidth = '100%';
            desktopBtn.classList.replace('btn-secondary', 'btn-primary');
            mobileBtn.classList.replace('btn-primary', 'btn-secondary');
        }
    }

    function render() {
        const tVal = title.value;
        const dVal = desc.value;
        const uVal = url.value;

        pTitle.textContent = tVal.slice(0, 60) + (tVal.length > 60 ? '...' : '');
        pDesc.textContent = dVal.slice(0, 160) + (dVal.length > 160 ? '...' : '');
        pUrl.textContent = uVal;

        const tPx = estimatePixels(tVal, '20px Arial');
        const dPx = estimatePixels(dVal, '14px Arial');

        titleCount.textContent = `Length: ${tVal.length} / 60 (~${tPx} px / ~600 px est.)`;
        titleCount.style.color = (tVal.length > 60 || tPx > 600) ? 'var(--error-color)' : 'var(--text-secondary)';

        descCount.textContent = `Length: ${dVal.length} / 160 (~${dPx} px / ~920 px est.)`;
        descCount.style.color = (dVal.length > 160 || dPx > 920) ? 'var(--error-color)' : 'var(--text-secondary)';
    }

    [title, desc, url].forEach(el => el.addEventListener('input', render));

    if (desktopBtn) desktopBtn.addEventListener('click', () => setPreviewMode('desktop'));
    if (mobileBtn) mobileBtn.addEventListener('click', () => setPreviewMode('mobile'));
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            title.value = DEFAULT_TITLE;
            desc.value = DEFAULT_DESC;
            url.value = DEFAULT_URL;
            setPreviewMode('desktop');
            render();
        });
    }

    render();
}
