export function init() {
    const minInput = document.getElementById('rand-min');
    const maxInput = document.getElementById('rand-max');
    const qtyInput = document.getElementById('rand-quantity');
    const uniqueCheck = document.getElementById('rand-unique');
    const output = document.getElementById('rand-result');
    const generateBtn = document.getElementById('rand-btn-generate');
    const resetBtn = document.getElementById('rand-btn-reset');
    const copyBtn = document.getElementById('rand-btn-copy');
    const errBox = document.getElementById('rand-error');

    if (!generateBtn) return;

    function showError(msg) {
        if (errBox) {
            errBox.textContent = msg;
            errBox.style.display = 'block';
        }
        output.textContent = '-';
    }

    function clearError() {
        if (errBox) {
            errBox.textContent = '';
            errBox.style.display = 'none';
        }
    }

    function secureRandomInt(maxExclusive) {
        const cryptoObj = window.crypto;
        if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
            throw new Error('Secure random generator (crypto.getRandomValues) is unavailable.');
        }
        const range = 0x100000000;
        const limit = range - (range % maxExclusive);
        const buf = new Uint32Array(1);
        let val;
        do {
            cryptoObj.getRandomValues(buf);
            val = buf[0];
        } while (val >= limit);
        return val % maxExclusive;
    }

    generateBtn.addEventListener('click', () => {
        clearError();
        const rawMin = minInput.value.trim();
        const rawMax = maxInput.value.trim();
        const rawQty = qtyInput.value.trim();

        if (!rawMin || !/^-?\d+$/.test(rawMin) || !rawMax || !/^-?\d+$/.test(rawMax)) {
            showError('Enter valid integer values for Minimum and Maximum limits.');
            return;
        }
        if (!rawQty || !/^-?\d+$/.test(rawQty)) {
            showError('Enter a valid integer Quantity between 1 and 1000.');
            return;
        }

        const min = parseInt(rawMin, 10);
        const max = parseInt(rawMax, 10);
        const qty = parseInt(rawQty, 10);
        const unique = uniqueCheck ? uniqueCheck.checked : false;

        if (min > max) {
            showError('Minimum limit must be less than or equal to Maximum limit.');
            return;
        }
        if (qty < 1 || qty > 1000) {
            showError('Quantity must be between 1 and 1000.');
            return;
        }

        const span = max - min + 1;
        if (unique && qty > span) {
            showError(`Cannot generate ${qty} unique numbers from a range of ${span} values (${min} to ${max}).`);
            return;
        }

        try {
            const results = [];
            if (unique) {
                const seen = new Set();
                while (results.length < qty) {
                    const num = min + secureRandomInt(span);
                    if (!seen.has(num)) {
                        seen.add(num);
                        results.push(num);
                    }
                }
            } else {
                for (let i = 0; i < qty; i++) {
                    results.push(min + secureRandomInt(span));
                }
            }
            output.textContent = results.join(', ');
        } catch (err) {
            showError(err.message);
        }
    });

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            clearError();
            minInput.value = '1';
            maxInput.value = '100';
            qtyInput.value = '5';
            if (uniqueCheck) uniqueCheck.checked = false;
            output.textContent = '-';
        });
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            if (!output.textContent || output.textContent === '-') return;
            navigator.clipboard.writeText(output.textContent).then(() => alert('Copied random numbers!')).catch(() => {});
        });
    }
}
