export function init() {
    const qty = document.getElementById('dice-qty-select');
    const type = document.getElementById('dice-type-select');
    const output = document.getElementById('dice-rolling-result');
    const rollBtn = document.getElementById('dice-btn-action');
    const resetBtn = document.getElementById('dice-btn-reset');
    const errBox = document.getElementById('dice-error');
    const historyEl = document.getElementById('dice-history');

    if (!rollBtn) return;

    let history = [];

    function showError(msg) {
        if (errBox) {
            errBox.textContent = msg;
            errBox.style.display = 'block';
        }
        output.textContent = 'Roll values: -';
    }

    function clearError() {
        if (errBox) {
            errBox.textContent = '';
            errBox.style.display = 'none';
        }
    }

    function secureRandomDie(faces) {
        const cryptoObj = window.crypto;
        if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
            throw new Error('Secure random generator (crypto.getRandomValues) is unavailable.');
        }
        const range = 0x100000000;
        const limit = range - (range % faces);
        const buf = new Uint32Array(1);
        let val;
        do {
            cryptoObj.getRandomValues(buf);
            val = buf[0];
        } while (val >= limit);
        return (val % faces) + 1;
    }

    function renderHistory() {
        if (!historyEl) return;
        if (history.length === 0) {
            historyEl.style.display = 'none';
            historyEl.textContent = '';
            return;
        }
        historyEl.style.display = 'block';
        historyEl.textContent = 'Recent rolls: ' + history.join(' | ');
    }

    rollBtn.addEventListener('click', () => {
        clearError();
        const rawQty = qty.value.trim();
        if (!rawQty || !/^-?\d+$/.test(rawQty)) {
            showError('Enter a valid integer dice quantity between 1 and 10.');
            return;
        }

        const count = parseInt(rawQty, 10);
        if (count < 1 || count > 10) {
            showError('Dice quantity must be between 1 and 10.');
            return;
        }

        const faces = parseInt(type.value, 10) || 6;
        try {
            const rolls = [];
            let total = 0;
            for (let i = 0; i < count; i++) {
                const roll = secureRandomDie(faces);
                rolls.push(roll);
                total += roll;
            }
            const summary = `Rolls: ${rolls.join(', ')} (Total: ${total})`;
            output.textContent = summary;
            history.unshift(`${count}d${faces}: ${rolls.join('+')} = ${total}`);
            if (history.length > 5) history.pop();
            renderHistory();
        } catch (err) {
            showError(err.message);
        }
    });

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            clearError();
            qty.value = '2';
            type.value = '6';
            output.textContent = 'Roll values: -';
            history = [];
            renderHistory();
        });
    }
}
