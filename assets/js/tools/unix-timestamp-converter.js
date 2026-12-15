export function init() {
    const valInput = document.getElementById('unix-val');
    const local = document.getElementById('unix-local');
    const utc = document.getElementById('unix-utc');
    const dateInput = document.getElementById('unix-date-input');
    const resSec = document.getElementById('unix-result-seconds');

    if (!valInput) return;

    const workspace = valInput.closest('.tool-workspace');
    let errBox = document.getElementById('unix-error');
    if (!errBox && workspace) {
        errBox = document.createElement('div');
        errBox.id = 'unix-error';
        errBox.className = 'status-msg error';
        errBox.style.display = 'none';
        workspace.prepend(errBox);
    }

    let actionRow = document.getElementById('unix-action-row');
    if (!actionRow && workspace) {
        actionRow = document.createElement('div');
        actionRow.id = 'unix-action-row';
        actionRow.className = 'action-row';
        actionRow.style.marginTop = '1rem';
        actionRow.innerHTML = `
            <button type="button" class="btn btn-secondary" id="unix-clear-btn">Clear</button>
            <button type="button" class="btn btn-secondary" id="unix-reset-btn">Reset</button>
        `;
        workspace.appendChild(actionRow);
    }

    function formatLocalDatetimeValue(d) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const hh = String(d.getHours()).padStart(2, '0');
        const mm = String(d.getMinutes()).padStart(2, '0');
        return `${y}-${m}-${day}T${hh}:${mm}`;
    }

    function clearError() {
        if (errBox) {
            errBox.style.display = 'none';
            errBox.textContent = '';
        }
    }

    function showError(msg) {
        if (errBox) {
            errBox.textContent = msg;
            errBox.style.display = 'block';
        }
    }

    dateInput.value = formatLocalDatetimeValue(new Date());

    function computeTs() {
        clearError();
        const raw = valInput.value.trim();
        if (!raw || !/^-?\d+$/.test(raw)) {
            local.textContent = '-';
            utc.textContent = '-';
            showError('Please enter a valid integer Unix timestamp (seconds or milliseconds).');
            return;
        }

        const val = Number(raw);
        if (!Number.isFinite(val)) {
            local.textContent = '-';
            utc.textContent = '-';
            showError('Timestamp value is out of range.');
            return;
        }

        const ms = Math.abs(val) > 99999999999 ? val : val * 1000;
        const d = new Date(ms);
        if (isNaN(d.getTime())) {
            local.textContent = '-';
            utc.textContent = '-';
            showError('Timestamp is outside the valid JavaScript Date range.');
            return;
        }

        local.textContent = d.toString();
        utc.textContent = d.toUTCString();
    }

    function computeDate() {
        clearError();
        const val = dateInput.value;
        if (!val) {
            resSec.textContent = '-';
            showError('Please select a valid Date & Time.');
            return;
        }
        const d = new Date(val);
        if (isNaN(d.getTime())) {
            resSec.textContent = '-';
            showError('Invalid Date & Time.');
            return;
        }
        resSec.textContent = Math.floor(d.getTime() / 1000);
    }

    valInput.addEventListener('input', computeTs);
    dateInput.addEventListener('input', computeDate);

    const clearBtn = document.getElementById('unix-clear-btn');
    const resetBtn = document.getElementById('unix-reset-btn');

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            valInput.value = '';
            dateInput.value = '';
            local.textContent = '-';
            utc.textContent = '-';
            resSec.textContent = '-';
            clearError();
            valInput.focus();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            const now = new Date();
            valInput.value = String(Math.floor(now.getTime() / 1000));
            dateInput.value = formatLocalDatetimeValue(now);
            computeTs();
            computeDate();
        });
    }

    computeTs();
    computeDate();
}
