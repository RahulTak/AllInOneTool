export function init() {
    const hex = document.getElementById('color-hex');
    const rgb = document.getElementById('color-rgb');
    const hsl = document.getElementById('color-hsl');
    const cmyk = document.getElementById('color-cmyk');
    const picker = document.getElementById('picker-color');
    const preview = document.getElementById('color-preview-block');
    const errBox = document.getElementById('color-conv-error');
    const clearBtn = document.getElementById('color-conv-clear');
    const resetBtn = document.getElementById('color-conv-reset');
    const copyAllBtn = document.getElementById('color-conv-copy-all');

    if (!hex) return;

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

    function clamp(n, min, max) {
        return Math.min(max, Math.max(min, n));
    }

    function rgbToHex(r, g, b) {
        return '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
    }

    function rgbToHsl(r, g, b) {
        const rNorm = r / 255, gNorm = g / 255, bNorm = b / 255;
        const max = Math.max(rNorm, gNorm, bNorm);
        const min = Math.min(rNorm, gNorm, bNorm);
        let h = 0, s = 0;
        const l = (max + min) / 2;

        if (max !== min) {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case rNorm: h = (gNorm - bNorm) / d + (gNorm < bNorm ? 6 : 0); break;
                case gNorm: h = (bNorm - rNorm) / d + 2; break;
                case bNorm: h = (rNorm - gNorm) / d + 4; break;
            }
            h /= 6;
        }
        return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
    }

    function hslToRgb(h, s, l) {
        h = ((h % 360) + 360) % 360;
        s = clamp(s, 0, 100) / 100;
        l = clamp(l, 0, 100) / 100;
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

    function rgbToCmyk(r, g, b) {
        const rNorm = r / 255, gNorm = g / 255, bNorm = b / 255;
        const k = 1 - Math.max(rNorm, gNorm, bNorm);
        if (k >= 1) return [0, 0, 0, 100];
        const c = ((1 - rNorm - k) / (1 - k)) * 100;
        const m = ((1 - gNorm - k) / (1 - k)) * 100;
        const y = ((1 - bNorm - k) / (1 - k)) * 100;
        return [Math.round(c), Math.round(m), Math.round(y), Math.round(k * 100)];
    }

    function cmykToRgb(c, m, y, k) {
        const cn = clamp(c, 0, 100) / 100;
        const mn = clamp(m, 0, 100) / 100;
        const yn = clamp(y, 0, 100) / 100;
        const kn = clamp(k, 0, 100) / 100;
        return [
            Math.round(255 * (1 - cn) * (1 - kn)),
            Math.round(255 * (1 - mn) * (1 - kn)),
            Math.round(255 * (1 - yn) * (1 - kn))
        ];
    }

    function applyRgb(r, g, b, source) {
        clearError();
        const hexVal = rgbToHex(r, g, b);
        const [h, s, l] = rgbToHsl(r, g, b);
        const [c, m, y, k] = rgbToCmyk(r, g, b);

        if (source !== 'hex') hex.value = hexVal;
        if (source !== 'rgb') rgb.value = `rgb(${r}, ${g}, ${b})`;
        if (source !== 'hsl') hsl.value = `hsl(${h}, ${s}%, ${l}%)`;
        if (source !== 'cmyk' && cmyk) cmyk.value = `cmyk(${c}%, ${m}%, ${y}%, ${k}%)`;
        picker.value = hexVal;
        preview.style.backgroundColor = hexVal;
    }

    function parseHexInput(raw) {
        const trimmed = raw.trim();
        if (!trimmed) return { empty: true };
        const m = trimmed.match(/^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
        if (!m) return null;
        let body = m[1];
        if (body.length === 3) {
            body = body[0] + body[0] + body[1] + body[1] + body[2] + body[2];
        }
        return [
            parseInt(body.slice(0, 2), 16),
            parseInt(body.slice(2, 4), 16),
            parseInt(body.slice(4, 6), 16)
        ];
    }

    function parseRgbInput(raw) {
        const trimmed = raw.trim();
        if (!trimmed) return { empty: true };
        const m = trimmed.match(/^(?:rgb\s*\(\s*)?(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)?$/i);
        if (!m) return null;
        const nums = [Number(m[1]), Number(m[2]), Number(m[3])];
        if (nums.some(n => !Number.isInteger(n) || n < 0 || n > 255)) return null;
        return nums;
    }

    function parseHslInput(raw) {
        const trimmed = raw.trim();
        if (!trimmed) return { empty: true };
        const m = trimmed.match(/^(?:hsl\s*\(\s*)?(-?\d+(?:\.\d+)?)\s*(?:deg)?\s*,\s*(\d+(?:\.\d+)?)\s*%?\s*,\s*(\d+(?:\.\d+)?)\s*%?\s*\)?$/i);
        if (!m) return null;
        const h = Number(m[1]), s = Number(m[2]), l = Number(m[3]);
        if (h < 0 || h > 360 || s < 0 || s > 100 || l < 0 || l > 100) return null;
        return [h, s, l];
    }

    function parseCmykInput(raw) {
        const trimmed = raw.trim();
        if (!trimmed) return { empty: true };
        const m = trimmed.match(/^(?:cmyk\s*\(\s*)?(\d+(?:\.\d+)?)\s*%?\s*,\s*(\d+(?:\.\d+)?)\s*%?\s*,\s*(\d+(?:\.\d+)?)\s*%?\s*,\s*(\d+(?:\.\d+)?)\s*%?\s*\)?$/i);
        if (!m) return null;
        const vals = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
        if (vals.some(v => v < 0 || v > 100)) return null;
        return vals;
    }

    hex.addEventListener('input', () => {
        const res = parseHexInput(hex.value);
        if (!res) {
            showError('Invalid HEX color. Use 3-digit (#F00) or 6-digit (#FF0000) hexadecimal.');
            return;
        }
        if (res.empty) {
            showError('Please enter a HEX color value.');
            return;
        }
        const normalized = rgbToHex(res[0], res[1], res[2]);
        applyRgb(res[0], res[1], res[2], 'hex');
        if (hex.value.trim().length === 3 || hex.value.trim().length === 4 || !hex.value.trim().startsWith('#')) {
            if (hex.value.trim().length === 6 && !hex.value.trim().startsWith('#')) hex.value = normalized;
        }
    });

    hex.addEventListener('blur', () => {
        const res = parseHexInput(hex.value);
        if (res && !res.empty) {
            hex.value = rgbToHex(res[0], res[1], res[2]);
        }
    });

    rgb.addEventListener('input', () => {
        const res = parseRgbInput(rgb.value);
        if (!res) {
            showError('Invalid RGB color. Use rgb(0-255, 0-255, 0-255).');
            return;
        }
        if (res.empty) {
            showError('Please enter an RGB color value.');
            return;
        }
        applyRgb(res[0], res[1], res[2], 'rgb');
    });

    hsl.addEventListener('input', () => {
        const res = parseHslInput(hsl.value);
        if (!res) {
            showError('Invalid HSL color. Use hsl(0-360, 0-100%, 0-100%).');
            return;
        }
        if (res.empty) {
            showError('Please enter an HSL color value.');
            return;
        }
        const [r, g, b] = hslToRgb(res[0], res[1], res[2]);
        applyRgb(r, g, b, 'hsl');
    });

    if (cmyk) {
        cmyk.addEventListener('input', () => {
            const res = parseCmykInput(cmyk.value);
            if (!res) {
                showError('Invalid CMYK color. Use cmyk(0-100%, 0-100%, 0-100%, 0-100%).');
                return;
            }
            if (res.empty) {
                showError('Please enter a CMYK color value.');
                return;
            }
            const [r, g, b] = cmykToRgb(res[0], res[1], res[2], res[3]);
            applyRgb(r, g, b, 'cmyk');
        });
    }

    picker.addEventListener('input', () => {
        const res = parseHexInput(picker.value);
        if (res && !res.empty) applyRgb(res[0], res[1], res[2], 'picker');
    });

    document.querySelectorAll('.copy-fmt-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const target = document.getElementById(btn.getAttribute('data-target'));
            if (!target || !target.value.trim()) return;
            navigator.clipboard.writeText(target.value).then(() => alert(`Copied ${target.value}`)).catch(() => {});
        });
    });

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            clearError();
            hex.value = '';
            rgb.value = '';
            hsl.value = '';
            if (cmyk) cmyk.value = '';
            preview.style.backgroundColor = 'transparent';
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            applyRgb(99, 102, 241, 'reset');
        });
    }

    if (copyAllBtn) {
        copyAllBtn.addEventListener('click', () => {
            if (!hex.value.trim()) return;
            const summary = [
                `HEX: ${hex.value}`,
                `RGB: ${rgb.value}`,
                `HSL: ${hsl.value}`,
                cmyk ? `CMYK: ${cmyk.value}` : ''
            ].filter(Boolean).join('\n');
            navigator.clipboard.writeText(summary).then(() => alert('All color formats copied!')).catch(() => {});
        });
    }

    applyRgb(99, 102, 241, 'init');
}
