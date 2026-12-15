export function init() {
    const qty = document.getElementById('uuid-quantity');
    const output = document.getElementById('uuid-output');
    const genBtn = document.getElementById('uuid-btn-generate');
    const copyBtn = document.getElementById('uuid-btn-copy');
    const download = document.getElementById('uuid-btn-download');

    if (!genBtn) return;

    const workspace = genBtn.closest('.tool-workspace');
    let errBox = document.getElementById('uuid-error');
    if (!errBox && workspace) {
        errBox = document.createElement('div');
        errBox.id = 'uuid-error';
        errBox.className = 'status-msg error';
        errBox.style.display = 'none';
        workspace.prepend(errBox);
    }

    const actionRow = copyBtn ? copyBtn.closest('.action-row') : null;
    if (actionRow && !document.getElementById('uuid-btn-clear')) {
        const clearBtn = document.createElement('button');
        clearBtn.type = 'button';
        clearBtn.id = 'uuid-btn-clear';
        clearBtn.className = 'btn btn-secondary';
        clearBtn.textContent = 'Clear';

        const resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.id = 'uuid-btn-reset';
        resetBtn.className = 'btn btn-secondary';
        resetBtn.textContent = 'Reset';

        actionRow.prepend(resetBtn);
        actionRow.prepend(clearBtn);

        clearBtn.addEventListener('click', () => {
            output.value = '';
            clearError();
        });

        resetBtn.addEventListener('click', () => {
            qty.value = '5';
            render();
        });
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
        output.value = '';
    }

    function generateUUID() {
        if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
            return crypto.randomUUID();
        }
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }

    function render() {
        clearError();
        const raw = qty.value.trim();
        if (!/^\d+$/.test(raw)) {
            showError('Please enter a valid whole number between 1 and 1000.');
            return;
        }
        const count = parseInt(raw, 10);
        if (count < 1 || count > 1000) {
            showError('Quantity must be between 1 and 1000.');
            return;
        }

        const uuids = [];
        for (let i = 0; i < count; i++) {
            uuids.push(generateUUID());
        }
        output.value = uuids.join('\n');
    }

    genBtn.addEventListener('click', render);
    copyBtn.addEventListener('click', () => {
        if (!output.value) return;
        navigator.clipboard.writeText(output.value).then(() => alert('UUIDs Copied!')).catch(() => alert('Failed to copy to clipboard.'));
    });

    download.addEventListener('click', () => {
        if (!output.value) return;
        const blob = new Blob([output.value], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'uuids.txt';
        a.click();
        URL.revokeObjectURL(url);
    });

    render();
}
