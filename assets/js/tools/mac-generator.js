export function init() {
    const typeSel = document.getElementById('mac-type');
    const sepSel = document.getElementById('mac-sep');
    const qtyInput = document.getElementById('mac-qty');
    const caseSel = document.getElementById('mac-case');

    const output = document.getElementById('mac-output');
    const genBtn = document.getElementById('mac-btn-gen');
    const copyBtn = document.getElementById('mac-btn-copy');
    const downloadBtn = document.getElementById('mac-btn-download');

    if (!genBtn) return;

    const workspace = genBtn.closest('.tool-workspace');
    let errBox = document.getElementById('mac-error');
    if (!errBox && workspace) {
        errBox = document.createElement('div');
        errBox.id = 'mac-error';
        errBox.className = 'status-msg error';
        errBox.style.display = 'none';
        workspace.prepend(errBox);
    }

    const actionRow = copyBtn ? copyBtn.closest('.action-row') : null;
    if (actionRow && !document.getElementById('mac-btn-clear')) {
        const clearBtn = document.createElement('button');
        clearBtn.type = 'button';
        clearBtn.id = 'mac-btn-clear';
        clearBtn.className = 'btn btn-secondary';
        clearBtn.textContent = 'Clear';

        const resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.id = 'mac-btn-reset';
        resetBtn.className = 'btn btn-secondary';
        resetBtn.textContent = 'Reset';

        actionRow.prepend(resetBtn);
        actionRow.prepend(clearBtn);

        clearBtn.addEventListener('click', () => {
            output.value = '';
            clearError();
        });

        resetBtn.addEventListener('click', () => {
            typeSel.selectedIndex = 0;
            sepSel.selectedIndex = 0;
            caseSel.selectedIndex = 0;
            qtyInput.value = '5';
            generate();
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

    function randByte() {
        return Math.floor(Math.random() * 256);
    }

    function makeMAC() {
        const type = typeSel.value;
        const bytes = new Uint8Array(6);
        for (let i = 0; i < 6; i++) {
            bytes[i] = randByte();
        }

        if (type === 'multicast') {
            bytes[0] |= 0x01;
        } else if (type === 'unicast') {
            bytes[0] &= 0xFE;
        } else if (type === 'local') {
            const localHexChars = [2, 6, 10, 14];
            const firstNibble = Math.floor(Math.random() * 16);
            const secondNibble = localHexChars[Math.floor(Math.random() * 4)];
            bytes[0] = (firstNibble << 4) | secondNibble;
        }

        let macStr = '';
        const sep = sepSel.value;
        const useUpper = caseSel.value === 'upper';

        for (let i = 0; i < 6; i++) {
            let bStr = bytes[i].toString(16).padStart(2, '0');
            if (useUpper) bStr = bStr.toUpperCase();
            macStr += bStr;
            if (i < 5) macStr += sep;
        }

        return macStr;
    }

    function generate() {
        clearError();
        const raw = qtyInput.value.trim();
        if (!/^\d+$/.test(raw)) {
            showError('Please enter a valid whole number between 1 and 1000.');
            return;
        }
        const qty = parseInt(raw, 10);
        if (qty < 1 || qty > 1000) {
            showError('Quantity must be between 1 and 1000.');
            return;
        }

        const list = [];
        for (let i = 0; i < qty; i++) {
            list.push(makeMAC());
        }
        output.value = list.join('\n');
    }

    [typeSel, sepSel, qtyInput, caseSel].forEach(el => {
        el.addEventListener('change', generate);
        el.addEventListener('input', generate);
    });
    genBtn.addEventListener('click', generate);

    copyBtn.addEventListener('click', () => {
        if (!output.value) return;
        navigator.clipboard.writeText(output.value).then(() => alert('Copied MAC Addresses!')).catch(() => alert('Failed to copy to clipboard.'));
    });

    downloadBtn.addEventListener('click', () => {
        if (!output.value) return;
        const blob = new Blob([output.value], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'mac_addresses.txt';
        a.click();
        URL.revokeObjectURL(url);
    });

    generate();
}
