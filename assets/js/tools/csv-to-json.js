export function init() {
    const csvInput = document.getElementById('csv-val');
    const jsonOutput = document.getElementById('json-val');
    const errBox = document.getElementById('ctj-error');
    const convertBtn = document.getElementById('csv-btn-convert');
    const clearBtn = document.getElementById('csv-btn-clear');
    const resetBtn = document.getElementById('csv-btn-reset');
    const downloadBtn = document.getElementById('csv-btn-download');
    const copyBtn = document.getElementById('csv-btn-copy');

    if (!convertBtn) return;

    const SAMPLE_CSV = 'name,note,age\n"Alice, Jr.","line1\nline2",30\n"Bob ""The Builder""",ok,25';

    function showError(msg) {
        if (errBox) {
            errBox.textContent = msg;
            errBox.style.display = 'block';
        }
        jsonOutput.value = '';
    }

    function clearError() {
        if (errBox) {
            errBox.style.display = 'none';
            errBox.textContent = '';
        }
    }

    function parseCsvRfc4180(text) {
        const rows = [];
        let row = [];
        let field = '';
        let inQuotes = false;

        for (let i = 0; i < text.length; i++) {
            const ch = text[i];
            const next = text[i + 1];

            if (inQuotes) {
                if (ch === '"' && next === '"') {
                    field += '"';
                    i++;
                } else if (ch === '"') {
                    inQuotes = false;
                } else {
                    field += ch;
                }
            } else {
                if (ch === '"' && field === '') {
                    inQuotes = true;
                } else if (ch === '"') {
                    throw new Error('Unexpected quote character in unquoted field.');
                } else if (ch === ',') {
                    row.push(field);
                    field = '';
                } else if (ch === '\r' && next === '\n') {
                    row.push(field);
                    rows.push(row);
                    row = [];
                    field = '';
                    i++;
                } else if (ch === '\n' || ch === '\r') {
                    row.push(field);
                    rows.push(row);
                    row = [];
                    field = '';
                } else {
                    field += ch;
                }
            }
        }

        if (inQuotes) {
            throw new Error('Malformed CSV: unclosed quoted field.');
        }

        if (field.length > 0 || row.length > 0) {
            row.push(field);
            rows.push(row);
        }

        return rows.filter(r => r.length > 1 || (r.length === 1 && r[0].trim() !== ''));
    }

    function convert() {
        clearError();
        const raw = csvInput.value;
        if (!raw.trim()) {
            showError('Please enter CSV headers and at least one data row.');
            return;
        }

        try {
            const rows = parseCsvRfc4180(raw);
            if (rows.length < 2) {
                showError('Please provide a header row and at least one data row.');
                return;
            }

            const headers = rows[0].map(h => h.trim());
            const result = [];
            for (let i = 1; i < rows.length; i++) {
                const cells = rows[i];
                const obj = {};
                headers.forEach((h, idx) => {
                    obj[h] = cells[idx] !== undefined ? cells[idx] : '';
                });
                result.push(obj);
            }

            jsonOutput.value = JSON.stringify(result, null, 2);
        } catch (err) {
            showError(err.message);
        }
    }

    convertBtn.addEventListener('click', convert);

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            csvInput.value = '';
            jsonOutput.value = '';
            clearError();
            csvInput.focus();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            csvInput.value = SAMPLE_CSV;
            convert();
        });
    }

    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            if (!jsonOutput.value) return;
            const blob = new Blob([jsonOutput.value], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'converted.json';
            a.click();
            URL.revokeObjectURL(url);
        });
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            if (!jsonOutput.value) return;
            navigator.clipboard.writeText(jsonOutput.value).then(() => {
                const orig = copyBtn.textContent;
                copyBtn.textContent = 'Copied!';
                setTimeout(() => { copyBtn.textContent = orig; }, 1500);
            }).catch(() => {
                alert('Failed to copy to clipboard.');
            });
        });
    }
}
