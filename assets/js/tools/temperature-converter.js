export function init() {
    const c = document.getElementById('temp-celsius');
    const f = document.getElementById('temp-fahrenheit');
    const k = document.getElementById('temp-kelvin');

    if (!c || !f || !k) return;

    const workspace = c.closest('.tool-workspace');
    let errBox = document.getElementById('temp-error');
    if (!errBox && workspace) {
        errBox = document.createElement('div');
        errBox.id = 'temp-error';
        errBox.className = 'status-msg error';
        errBox.style.display = 'none';
        workspace.prepend(errBox);
    }

    let actionRow = document.getElementById('temp-action-row');
    if (!actionRow && workspace) {
        actionRow = document.createElement('div');
        actionRow.id = 'temp-action-row';
        actionRow.className = 'action-row';
        actionRow.style.marginTop = '1rem';
        actionRow.innerHTML = `
            <button type="button" class="btn btn-secondary" id="temp-clear-btn">Clear</button>
            <button type="button" class="btn btn-secondary" id="temp-reset-btn">Reset</button>
        `;
        workspace.appendChild(actionRow);
    }

    function clearError() {
        if (errBox) {
            errBox.style.display = 'none';
            errBox.textContent = '';
        }
    }

    function showError(msg, keepEl) {
        if (errBox) {
            errBox.textContent = msg;
            errBox.style.display = 'block';
        }
        if (keepEl !== c) c.value = '';
        if (keepEl !== f) f.value = '';
        if (keepEl !== k) k.value = '';
    }

    function fmt(n) {
        return String(Number(n.toFixed(4)));
    }

    c.addEventListener('input', () => {
        clearError();
        if (c.value.trim() === '') { f.value = ''; k.value = ''; return; }
        const val = Number(c.value);
        if (!Number.isFinite(val)) { showError('Please enter a valid number.', c); return; }
        if (val < -273.15) {
            showError('Temperature cannot be below absolute zero (-273.15 °C / 0 K).', c);
            return;
        }
        f.value = fmt((val * 9 / 5) + 32);
        k.value = fmt(val + 273.15);
    });

    f.addEventListener('input', () => {
        clearError();
        if (f.value.trim() === '') { c.value = ''; k.value = ''; return; }
        const val = Number(f.value);
        if (!Number.isFinite(val)) { showError('Please enter a valid number.', f); return; }
        const cel = (val - 32) * 5 / 9;
        if (cel < -273.15 - 1e-9) {
            showError('Temperature cannot be below absolute zero (-459.67 °F / 0 K).', f);
            return;
        }
        c.value = fmt(cel);
        k.value = fmt(Math.max(0, cel + 273.15));
    });

    k.addEventListener('input', () => {
        clearError();
        if (k.value.trim() === '') { c.value = ''; f.value = ''; return; }
        const val = Number(k.value);
        if (!Number.isFinite(val)) { showError('Please enter a valid number.', k); return; }
        if (val < 0) {
            showError('Kelvin temperature cannot be negative (minimum 0 K).', k);
            return;
        }
        const cel = val - 273.15;
        c.value = fmt(cel);
        f.value = fmt((cel * 9 / 5) + 32);
    });

    const clearBtn = document.getElementById('temp-clear-btn');
    const resetBtn = document.getElementById('temp-reset-btn');

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            c.value = ''; f.value = ''; k.value = '';
            clearError();
            c.focus();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            clearError();
            c.value = '0';
            f.value = '32';
            k.value = '273.15';
        });
    }
}
