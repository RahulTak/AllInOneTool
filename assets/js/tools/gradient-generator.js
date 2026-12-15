export function init() {
    const type = document.getElementById('grad-type');
    const angle = document.getElementById('grad-angle');
    const stopsContainer = document.getElementById('stops-container');
    const addStopBtn = document.getElementById('add-stop-btn');
    const preview = document.getElementById('grad-preview-box');
    const cssCode = document.getElementById('grad-css-code');
    const reset = document.getElementById('grad-btn-reset');
    const copy = document.getElementById('grad-btn-copy');
    const errBox = document.getElementById('grad-error');

    if (!preview) return;

    let stops = [
        { color: '#6366f1', pct: '0', alpha: '1' },
        { color: '#a855f7', pct: '100', alpha: '1' }
    ];

    function showError(msg) {
        if (errBox) {
            errBox.textContent = msg;
            errBox.style.display = 'block';
        }
        cssCode.value = '';
        preview.style.background = 'transparent';
        if (copy) copy.disabled = true;
    }

    function clearError() {
        if (errBox) {
            errBox.textContent = '';
            errBox.style.display = 'none';
        }
        if (copy) copy.disabled = false;
    }

    function formatStopColor(hex, alphaVal) {
        const a = Number(alphaVal);
        if (!Number.isFinite(a) || a >= 1) return hex;
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${Number(a.toFixed(2))})`;
    }

    function renderStops() {
        stopsContainer.innerHTML = '';
        stops.forEach((stop, idx) => {
            const div = document.createElement('div');
            div.style.cssText = 'display:flex; gap:0.5rem; align-items:center; flex-wrap:wrap;';

            const colorEl = document.createElement('input');
            colorEl.type = 'color';
            colorEl.className = 'stop-color';
            colorEl.value = stop.color;
            colorEl.style.cssText = 'width:50px; height:38px; cursor:pointer; border:1px solid var(--border-color); border-radius:var(--radius-xs); padding:0;';
            colorEl.addEventListener('input', (e) => {
                stops[idx].color = e.target.value;
                render();
            });

            const pctEl = document.createElement('input');
            pctEl.type = 'number';
            pctEl.className = 'input-control stop-pct';
            pctEl.value = stop.pct;
            pctEl.min = '0';
            pctEl.max = '100';
            pctEl.style.width = '85px';
            pctEl.setAttribute('aria-label', `Stop ${idx + 1} position percentage`);
            pctEl.addEventListener('input', (e) => {
                stops[idx].pct = e.target.value;
                render();
            });

            const pctLabel = document.createElement('span');
            pctLabel.textContent = '%';

            const alphaEl = document.createElement('input');
            alphaEl.type = 'number';
            alphaEl.className = 'input-control stop-alpha';
            alphaEl.value = stop.alpha;
            alphaEl.min = '0';
            alphaEl.max = '1';
            alphaEl.step = '0.05';
            alphaEl.style.width = '85px';
            alphaEl.setAttribute('aria-label', `Stop ${idx + 1} opacity (0 to 1)`);
            alphaEl.addEventListener('input', (e) => {
                stops[idx].alpha = e.target.value;
                render();
            });

            const alphaLabel = document.createElement('span');
            alphaLabel.textContent = 'α';
            alphaLabel.style.color = 'var(--text-secondary)';

            div.append(colorEl, pctEl, pctLabel, alphaEl, alphaLabel);

            if (stops.length > 2) {
                const delBtn = document.createElement('button');
                delBtn.type = 'button';
                delBtn.className = 'btn btn-secondary delete-stop';
                delBtn.textContent = '×';
                delBtn.style.cssText = 'padding:0.25rem 0.6rem; color:var(--error-color);';
                delBtn.addEventListener('click', () => {
                    stops.splice(idx, 1);
                    renderStops();
                    render();
                });
                div.appendChild(delBtn);
            }

            stopsContainer.appendChild(div);
        });
    }

    addStopBtn.addEventListener('click', () => {
        if (stops.length >= 6) {
            alert('Maximum 6 color stops.');
            return;
        }
        stops.push({ color: '#3b82f6', pct: '50', alpha: '1' });
        stops.sort((a, b) => Number(a.pct) - Number(b.pct));
        renderStops();
        render();
    });

    function render() {
        const t = type.value;
        angle.disabled = (t === 'radial');

        if (t === 'linear') {
            const rawAngle = angle.value.trim();
            const angleNum = Number(rawAngle);
            if (!rawAngle || !Number.isFinite(angleNum) || angleNum < 0 || angleNum > 360) {
                showError('Enter a valid gradient angle between 0 and 360 degrees.');
                return;
            }
        }

        const parsedStops = [];
        for (let i = 0; i < stops.length; i++) {
            const rawPct = String(stops[i].pct).trim();
            const pctNum = Number(rawPct);
            if (!rawPct || !Number.isFinite(pctNum) || pctNum < 0 || pctNum > 100) {
                showError(`Stop ${i + 1} position must be between 0% and 100%.`);
                return;
            }
            const rawAlpha = String(stops[i].alpha).trim();
            const alphaNum = Number(rawAlpha);
            if (!rawAlpha || !Number.isFinite(alphaNum) || alphaNum < 0 || alphaNum > 1) {
                showError(`Stop ${i + 1} opacity must be between 0 and 1.`);
                return;
            }
            parsedStops.push({ color: stops[i].color, pct: pctNum, alpha: alphaNum });
        }

        clearError();
        const sorted = [...parsedStops].sort((a, b) => a.pct - b.pct);
        const stopStrs = sorted.map(s => `${formatStopColor(s.color, s.alpha)} ${s.pct}%`).join(', ');
        const gradStr = t === 'linear'
            ? `linear-gradient(${Number(angle.value)}deg, ${stopStrs})`
            : `radial-gradient(circle, ${stopStrs})`;

        const fallback = formatStopColor(sorted[0].color, sorted[0].alpha);
        const fullCSS = `background: ${fallback};\nbackground: ${gradStr};`;
        preview.style.background = gradStr;
        cssCode.value = fullCSS;
    }

    [type, angle].forEach(el => el.addEventListener('input', render));

    reset.addEventListener('click', () => {
        type.value = 'linear';
        angle.value = '90';
        stops = [
            { color: '#6366f1', pct: '0', alpha: '1' },
            { color: '#a855f7', pct: '100', alpha: '1' }
        ];
        renderStops();
        render();
    });

    copy.addEventListener('click', () => {
        if (!cssCode.value) return;
        navigator.clipboard.writeText(cssCode.value).then(() => alert('CSS Code Copied!')).catch(() => {});
    });

    renderStops();
    render();
}
