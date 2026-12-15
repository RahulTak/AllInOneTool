export function init() {
    const hexInput = document.getElementById('scheme-hex');
    const picker = document.getElementById('scheme-picker');
    const modeSelect = document.getElementById('scheme-mode');
    const swatchesEl = document.getElementById('scheme-swatches');
    const errBox = document.getElementById('scheme-error');
    const resetBtn = document.getElementById('scheme-reset');
    const copyAllBtn = document.getElementById('scheme-copy-all');
    const exportJsonBtn = document.getElementById('scheme-export-json');
    const exportCssBtn = document.getElementById('scheme-export-css');

    if (!hexInput || !swatchesEl) return;

    let currentPalette = [];

    function showError(msg) {
        if (errBox) {
            errBox.textContent = msg;
            errBox.style.display = 'block';
        }
    }

    function clearError() {
        if (errBox) {
            errBox.textContent = '';
            errBox.style.display = 'none';
        }
    }

    function parseHex(raw) {
        const trimmed = raw.trim();
        const m = trimmed.match(/^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
        if (!m) return null;
        let body = m[1];
        if (body.length === 3) body = body[0] + body[0] + body[1] + body[1] + body[2] + body[2];
        return '#' + body.toLowerCase();
    }

    function hexToHsl(hex) {
        const r = parseInt(hex.slice(1, 3), 16) / 255;
        const g = parseInt(hex.slice(3, 5), 16) / 255;
        const b = parseInt(hex.slice(5, 7), 16) / 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h = 0, s = 0;
        const l = (max + min) / 2;
        if (max !== min) {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
            }
            h /= 6;
        }
        return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
    }

    function hslToRgb(h, s, l) {
        h = ((h % 360) + 360) % 360;
        s = Math.min(100, Math.max(0, s)) / 100;
        l = Math.min(100, Math.max(0, l)) / 100;
        const c = (1 - Math.abs(2 * l - 1)) * s;
        const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = l - c / 2;
        let r1 = 0, g1 = 0, b1 = 0;
        if (h < 60) [r1, g1, b1] = [c, x, 0];
        else if (h < 120) [r1, g1, b1] = [x, c, 0];
        else if (h < 180) [r1, g1, b1] = [0, c, x];
        else if (h < 240) [r1, g1, b1] = [0, x, c];
        else if (h < 300) [r1, g1, b1] = [x, 0, c];
        else [r1, g1, b1] = [c, 0, x];
        return [Math.round((r1 + m) * 255), Math.round((g1 + m) * 255), Math.round((b1 + m) * 255)];
    }

    function hslToHex(h, s, l) {
        const [r, g, b] = hslToRgb(h, s, l);
        return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
    }

    function buildPalette(baseHex, mode) {
        const [h, s, l] = hexToHsl(baseHex);
        const make = (label, nh, ns, nl) => {
            const hue = ((nh % 360) + 360) % 360;
            const sat = Math.min(100, Math.max(0, ns));
            const lit = Math.min(100, Math.max(0, nl));
            const hex = hslToHex(hue, sat, lit);
            const [r, g, b] = hslToRgb(hue, sat, lit);
            return { label, hex, rgb: `rgb(${r}, ${g}, ${b})`, hsl: `hsl(${hue}, ${sat}%, ${lit}%)` };
        };

        switch (mode) {
            case 'complementary':
                return [
                    make('Base', h, s, l),
                    make('Complement (+180°)', h + 180, s, l)
                ];
            case 'analogous':
                return [
                    make('Analogous (-30°)', h - 30, s, l),
                    make('Base', h, s, l),
                    make('Analogous (+30°)', h + 30, s, l)
                ];
            case 'triadic':
                return [
                    make('Base', h, s, l),
                    make('Triad (+120°)', h + 120, s, l),
                    make('Triad (+240°)', h + 240, s, l)
                ];
            case 'monochromatic':
                return [
                    make('Darker (-30% L)', h, s, Math.max(12, l - 30)),
                    make('Dark (-15% L)', h, s, Math.max(20, l - 15)),
                    make('Base', h, s, l),
                    make('Light (+15% L)', h, s, Math.min(85, l + 15)),
                    make('Lighter (+30% L)', h, s, Math.min(94, l + 30))
                ];
            case 'split-complementary':
                return [
                    make('Base', h, s, l),
                    make('Split (+150°)', h + 150, s, l),
                    make('Split (+210°)', h + 210, s, l)
                ];
            case 'tetradic':
                return [
                    make('Base', h, s, l),
                    make('Tetrad (+90°)', h + 90, s, l),
                    make('Tetrad (+180°)', h + 180, s, l),
                    make('Tetrad (+270°)', h + 270, s, l)
                ];
            default:
                return [make('Base', h, s, l)];
        }
    }

    function renderPalette() {
        const normalized = parseHex(hexInput.value);
        if (!normalized) {
            showError('Invalid base HEX color. Enter a 3-digit (#3BF) or 6-digit (#3B82F6) hex code.');
            swatchesEl.innerHTML = '';
            currentPalette = [];
            return;
        }
        clearError();
        picker.value = normalized;
        currentPalette = buildPalette(normalized, modeSelect.value);
        swatchesEl.innerHTML = '';

        currentPalette.forEach(item => {
            const card = document.createElement('div');
            card.style.cssText = 'border:1px solid var(--border-color); border-radius:var(--radius-sm); overflow:hidden; background:var(--bg-primary); display:flex; flex-direction:column;';

            const colorBox = document.createElement('div');
            colorBox.style.cssText = `height:90px; background-color:${item.hex}; border-bottom:1px solid var(--border-color);`;

            const info = document.createElement('div');
            info.style.cssText = 'padding:0.75rem; display:flex; flex-direction:column; gap:0.25rem; font-size:0.8rem;';

            const title = document.createElement('strong');
            title.textContent = item.label;

            const hexLine = document.createElement('code');
            hexLine.textContent = item.hex.toUpperCase();
            hexLine.style.fontWeight = '700';

            const rgbLine = document.createElement('span');
            rgbLine.textContent = item.rgb;
            rgbLine.style.color = 'var(--text-secondary)';

            const hslLine = document.createElement('span');
            hslLine.textContent = item.hsl;
            hslLine.style.color = 'var(--text-secondary)';

            const copyBtn = document.createElement('button');
            copyBtn.type = 'button';
            copyBtn.className = 'btn btn-secondary';
            copyBtn.textContent = 'Copy HEX';
            copyBtn.style.cssText = 'margin-top:0.5rem; padding:0.35rem 0.6rem; font-size:0.78rem;';
            copyBtn.addEventListener('click', () => {
                navigator.clipboard.writeText(item.hex.toUpperCase()).then(() => alert(`Copied ${item.hex.toUpperCase()}`)).catch(() => {});
            });

            info.append(title, hexLine, rgbLine, hslLine, copyBtn);
            card.append(colorBox, info);
            swatchesEl.appendChild(card);
        });
    }

    hexInput.addEventListener('input', renderPalette);
    picker.addEventListener('input', () => {
        hexInput.value = picker.value;
        renderPalette();
    });
    modeSelect.addEventListener('change', renderPalette);

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            hexInput.value = '#3b82f6';
            picker.value = '#3b82f6';
            modeSelect.value = 'complementary';
            renderPalette();
        });
    }

    if (copyAllBtn) {
        copyAllBtn.addEventListener('click', () => {
            if (!currentPalette.length) return;
            const list = currentPalette.map(c => c.hex.toUpperCase()).join(', ');
            navigator.clipboard.writeText(list).then(() => alert('Palette HEX codes copied!')).catch(() => {});
        });
    }

    if (exportJsonBtn) {
        exportJsonBtn.addEventListener('click', () => {
            if (!currentPalette.length) return;
            const blob = new Blob([JSON.stringify(currentPalette, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `color-scheme-${modeSelect.value}.json`;
            a.click();
            URL.revokeObjectURL(url);
        });
    }

    if (exportCssBtn) {
        exportCssBtn.addEventListener('click', () => {
            if (!currentPalette.length) return;
            const css = `:root {\n${currentPalette.map((c, i) => `  --color-${i + 1}: ${c.hex};`).join('\n')}\n}`;
            navigator.clipboard.writeText(css).then(() => alert('CSS variables copied!')).catch(() => {});
        });
    }

    renderPalette();
}
