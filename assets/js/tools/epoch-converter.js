export function init() {
    const input = document.getElementById('text-input');
    const unitSelect = document.getElementById('epoch-unit');
    const output = document.getElementById('text-output');
    const errBox = document.getElementById('epoch-error');
    const nowBtn = document.getElementById('epoch-now');
    const processBtn = document.getElementById('process-text');
    const clearBtn = document.getElementById('clear-text');
    const resetBtn = document.getElementById('reset-text');
    const copyBtn = document.getElementById('copy-text');

    if (!input || !output) return;

    function showError(msg) {
        if (errBox) {
            errBox.textContent = msg;
            errBox.style.display = 'block';
        }
        output.textContent = '';
    }

    function clearError() {
        if (errBox) {
            errBox.style.display = 'none';
            errBox.textContent = '';
        }
    }

    function formatUtcOutput(ms) {
        const d = new Date(ms);
        if (isNaN(d.getTime())) return null;
        const sec = Math.floor(ms / 1000);
        return [
            `ISO 8601 (UTC): ${d.toISOString()}`,
            `UTC String:     ${d.toUTCString()}`,
            `Unix Seconds:   ${sec}`,
            `Unix Millis:    ${Math.trunc(ms)}`
        ].join('\n');
    }

    function parseUtcDateString(str) {
        let normalized = str.trim();
        if (/^\d{4}-\d{2}-\d{2}$/.test(normalized)) {
            normalized += 'T00:00:00Z';
        } else if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(normalized)) {
            normalized = normalized.replace(' ', 'T') + 'Z';
        }
        const parsed = Date.parse(normalized);
        return Number.isNaN(parsed) ? null : parsed;
    }

    function convert() {
        clearError();
        const raw = input.value.trim();
        if (!raw) {
            showError('Please enter a Unix timestamp (seconds or milliseconds) or a UTC date string.');
            return;
        }

        if (/^-?\d+(\.\d+)?$/.test(raw)) {
            const num = Number(raw);
            if (!Number.isFinite(num)) {
                showError('Timestamp value is out of valid range.');
                return;
            }
            const mode = unitSelect ? unitSelect.value : 'auto';
            let ms;
            if (mode === 'ms') ms = num;
            else if (mode === 's') ms = num * 1000;
            else ms = Math.abs(num) >= 1e11 ? num : num * 1000;

            const formatted = formatUtcOutput(ms);
            if (!formatted) {
                showError('Timestamp is outside the valid JavaScript Date range.');
                return;
            }
            output.textContent = formatted;
            return;
        }

        const ms = parseUtcDateString(raw);
        if (ms === null) {
            showError('Invalid date or timestamp. Try e.g. 1700000000 or 2023-11-14 22:13:20.');
            return;
        }
        output.textContent = formatUtcOutput(ms);
    }

    input.addEventListener('input', convert);
    if (unitSelect) unitSelect.addEventListener('change', convert);
    if (processBtn) processBtn.addEventListener('click', convert);

    if (nowBtn) {
        nowBtn.addEventListener('click', () => {
            input.value = String(Math.floor(Date.now() / 1000));
            if (unitSelect) unitSelect.value = 'auto';
            convert();
        });
    }

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            input.value = '';
            output.textContent = '';
            clearError();
            input.focus();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            input.value = '1700000000';
            if (unitSelect) unitSelect.value = 'auto';
            convert();
        });
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            const val = output.textContent || '';
            if (!val) return;
            navigator.clipboard.writeText(val).then(() => {
                const orig = copyBtn.textContent;
                copyBtn.textContent = 'Copied!';
                setTimeout(() => { copyBtn.textContent = orig; }, 1500);
            }).catch(() => {
                alert('Failed to copy to clipboard.');
            });
        });
    }

    convert();
}
