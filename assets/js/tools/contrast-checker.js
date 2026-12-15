export function init() {
    const fg = document.getElementById('color-fg');
    const bg = document.getElementById('color-bg');
    const pfg = document.getElementById('picker-fg');
    const pbg = document.getElementById('picker-bg');
    const preview = document.getElementById('contrast-preview');
    const ratioEl = document.getElementById('contrast-ratio');
    const aaNorm = document.getElementById('wcag-aa-normal');
    const aaaNorm = document.getElementById('wcag-aaa-normal');
    const aaLarge = document.getElementById('wcag-aa-large');
    const aaaLarge = document.getElementById('wcag-aaa-large');
    const errBox = document.getElementById('contrast-error');
    const swapBtn = document.getElementById('contrast-swap');
    const resetBtn = document.getElementById('contrast-reset');
    const copyBtn = document.getElementById('contrast-copy');

    if (!fg) return;

    function normalizeHex(raw) {
        const trimmed = raw.trim();
        const m = trimmed.match(/^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
        if (!m) return null;
        let body = m[1];
        if (body.length === 3) body = body[0] + body[0] + body[1] + body[1] + body[2] + body[2];
        return '#' + body.toLowerCase();
    }

    function setStatus(el, pass, unknown = false) {
        if (!el) return;
        if (unknown) {
            el.textContent = '--';
            el.style.backgroundColor = 'var(--bg-tertiary)';
            el.style.color = 'var(--text-secondary)';
            return;
        }
        el.textContent = pass ? 'PASS' : 'FAIL';
        el.style.backgroundColor = pass ? 'var(--success-bg)' : 'var(--error-bg)';
        el.style.color = pass ? 'var(--success-color)' : 'var(--error-color)';
    }

    function showError(msg) {
        if (errBox) {
            errBox.textContent = msg;
            errBox.style.display = 'block';
        }
        ratioEl.textContent = '--';
        [aaNorm, aaaNorm, aaLarge, aaaLarge].forEach(el => setStatus(el, false, true));
    }

    function clearError() {
        if (errBox) {
            errBox.textContent = '';
            errBox.style.display = 'none';
        }
    }

    function getLuminance(hex) {
        const r = parseInt(hex.slice(1, 3), 16) / 255;
        const g = parseInt(hex.slice(3, 5), 16) / 255;
        const b = parseInt(hex.slice(5, 7), 16) / 255;
        const a = [r, g, b].map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
        return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
    }

    function update() {
        const fgHex = normalizeHex(fg.value);
        const bgHex = normalizeHex(bg.value);
        if (!fgHex || !bgHex) {
            showError('Enter valid 3-digit or 6-digit HEX colors for both Foreground and Background (e.g. #6366f1, #ffffff).');
            return;
        }

        clearError();
        pfg.value = fgHex;
        pbg.value = bgHex;
        preview.style.color = fgHex;
        preview.style.backgroundColor = bgHex;

        const l1 = getLuminance(fgHex);
        const l2 = getLuminance(bgHex);
        const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

        ratioEl.textContent = ratio.toFixed(2) + ':1';

        setStatus(aaNorm, ratio >= 4.5);
        setStatus(aaaNorm, ratio >= 7.0);
        setStatus(aaLarge, ratio >= 3.0);
        setStatus(aaaLarge, ratio >= 4.5);
    }

    [fg, bg].forEach(input => input.addEventListener('input', update));

    [pfg, pbg].forEach(picker => picker.addEventListener('input', () => {
        if (picker === pfg) fg.value = pfg.value;
        if (picker === pbg) bg.value = pbg.value;
        update();
    }));

    if (swapBtn) {
        swapBtn.addEventListener('click', () => {
            const tmp = fg.value;
            fg.value = bg.value;
            bg.value = tmp;
            update();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            fg.value = '#6366f1';
            bg.value = '#ffffff';
            update();
        });
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            const fgHex = normalizeHex(fg.value);
            const bgHex = normalizeHex(bg.value);
            if (!fgHex || !bgHex) return;
            const report = [
                `Foreground: ${fgHex.toUpperCase()}`,
                `Background: ${bgHex.toUpperCase()}`,
                `Contrast Ratio: ${ratioEl.textContent}`,
                `AA Normal (4.5:1): ${aaNorm.textContent}`,
                `AAA Normal (7.0:1): ${aaaNorm.textContent}`,
                `AA Large (3.0:1): ${aaLarge.textContent}`,
                `AAA Large (4.5:1): ${aaaLarge ? aaaLarge.textContent : '--'}`
            ].join('\n');
            navigator.clipboard.writeText(report).then(() => alert('Contrast report copied!')).catch(() => {});
        });
    }

    update();
}
