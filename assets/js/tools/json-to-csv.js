export function init() {
    const jsonInput = document.getElementById('json-val-input');
    const csvOutput = document.getElementById('csv-val-output');
    const errBox = document.getElementById('jtc-error');
    const convertBtn = document.getElementById('json-btn-convert');
    const clearBtn = document.getElementById('json-btn-clear');
    const resetBtn = document.getElementById('json-btn-reset');
    const downloadBtn = document.getElementById('json-btn-download');
    const copyBtn = document.getElementById('json-btn-copy');

    if (!convertBtn) return;

    const SAMPLE_JSON = JSON.stringify([
        { name: 'Alice, Jr.', age: 30, meta: { role: 'admin', active: true }, tags: ['dev', 'js'] },
        { name: 'Bob', age: 25, meta: { role: 'user', active: false }, tags: ['ops'] }
    ], null, 2);

    function showError(msg) {
        if (errBox) {
            errBox.textContent = msg;
            errBox.style.display = 'block';
        }
        csvOutput.value = '';
    }

    function clearError() {
        if (errBox) {
            errBox.style.display = 'none';
            errBox.textContent = '';
        }
    }

    function flattenObject(obj, prefix = '', out = {}) {
        if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) {
            out[prefix || 'value'] = obj;
            return out;
        }
        const keys = Object.keys(obj);
        if (keys.length === 0 && prefix) {
            out[prefix] = '';
            return out;
        }
        for (const k of keys) {
            const path = prefix ? `${prefix}.${k}` : k;
            const val = obj[k];
            if (val !== null && typeof val === 'object' && !Array.isArray(val)) {
                flattenObject(val, path, out);
            } else if (Array.isArray(val)) {
                out[path] = JSON.stringify(val);
            } else {
                out[path] = val;
            }
        }
        return out;
    }

    function escapeCsvCell(val) {
        if (val === null || val === undefined) return '';
        const str = String(val);
        if (/[",\r\n]/.test(str)) {
            return '"' + str.replace(/"/g, '""') + '"';
        }
        return str;
    }

    function convert() {
        clearError();
        const raw = jsonInput.value.trim();
        if (!raw) {
            showError('Please enter a non-empty JSON array.');
            return;
        }

        try {
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed) || parsed.length === 0) {
                showError('Input must be a non-empty JSON array of objects or values.');
                return;
            }

            const flatRows = parsed.map(item => flattenObject(item));
            const headerSet = new Set();
            flatRows.forEach(r => Object.keys(r).forEach(k => headerSet.add(k)));
            const headers = Array.from(headerSet);

            const lines = [headers.map(escapeCsvCell).join(',')];
            for (const row of flatRows) {
                lines.push(headers.map(h => escapeCsvCell(row[h])).join(','));
            }

            csvOutput.value = lines.join('\n');
        } catch (e) {
            showError('Invalid JSON: ' + e.message);
        }
    }

    convertBtn.addEventListener('click', convert);

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            jsonInput.value = '';
            csvOutput.value = '';
            clearError();
            jsonInput.focus();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            jsonInput.value = SAMPLE_JSON;
            convert();
        });
    }

    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            if (!csvOutput.value) return;
            const blob = new Blob([csvOutput.value], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'converted.csv';
            a.click();
            URL.revokeObjectURL(url);
        });
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            if (!csvOutput.value) return;
            navigator.clipboard.writeText(csvOutput.value).then(() => {
                const orig = copyBtn.textContent;
                copyBtn.textContent = 'Copied!';
                setTimeout(() => { copyBtn.textContent = orig; }, 1500);
            }).catch(() => {
                alert('Failed to copy to clipboard.');
            });
        });
    }
}
