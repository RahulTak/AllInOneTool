export function init() {
    const coin = document.getElementById('coin-visual-flip');
    const stats = document.getElementById('coin-totals');
    const qtyInput = document.getElementById('coin-flips-qty');
    const flipBtn = document.getElementById('coin-btn-flip-action');
    const resetBtn = document.getElementById('coin-btn-reset');
    const errBox = document.getElementById('coin-error');

    let heads = 0, tails = 0;

    if (!flipBtn) return;

    function showError(msg) {
        if (errBox) {
            errBox.textContent = msg;
            errBox.style.display = 'block';
        }
    }

    function clearError() {
        if (errBox) {
            errBox.textContent = '';
            errBox.style.display = 'none';
        }
    }

    function updateStats() {
        const total = heads + tails;
        const hPct = total > 0 ? ((heads / total) * 100).toFixed(1) : '0.0';
        const tPct = total > 0 ? ((tails / total) * 100).toFixed(1) : '0.0';
        stats.textContent = `Heads: ${heads} (${hPct}%) | Tails: ${tails} (${tPct}%) | Total: ${total}`;
    }

    function secureCoinBit() {
        const cryptoObj = window.crypto;
        if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
            throw new Error('Secure random generator (crypto.getRandomValues) is unavailable.');
        }
        const buf = new Uint32Array(1);
        cryptoObj.getRandomValues(buf);
        return buf[0] & 1;
    }

    flipBtn.addEventListener('click', () => {
        clearError();
        const rawQty = qtyInput ? qtyInput.value.trim() : '1';
        if (!rawQty || !/^-?\d+$/.test(rawQty)) {
            showError('Enter a valid integer number of flips between 1 and 1000.');
            return;
        }
        const count = parseInt(rawQty, 10);
        if (count < 1 || count > 1000) {
            showError('Flips per click must be between 1 and 1000.');
            return;
        }

        let batchHeads = 0;
        let batchTails = 0;
        let lastResult = 'Heads';
        try {
            for (let i = 0; i < count; i++) {
                if (secureCoinBit() === 1) {
                    batchHeads++;
                    lastResult = 'Heads';
                } else {
                    batchTails++;
                    lastResult = 'Tails';
                }
            }
        } catch (err) {
            showError(err.message);
            return;
        }

        coin.style.transform = 'rotateY(1800deg)';
        setTimeout(() => {
            heads += batchHeads;
            tails += batchTails;
            coin.textContent = lastResult;
            coin.style.transform = 'none';
            if (lastResult === 'Heads') {
                coin.style.background = '#f59e0b';
                coin.style.borderColor = '#d97706';
                coin.style.color = '#ffffff';
            } else {
                coin.style.background = '#94a3b8';
                coin.style.borderColor = '#475569';
                coin.style.color = '#ffffff';
            }
            updateStats();
        }, 300);
    });

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            clearError();
            heads = 0;
            tails = 0;
            if (qtyInput) qtyInput.value = '1';
            coin.textContent = 'Flip';
            coin.style.background = '#e2e8f0';
            coin.style.borderColor = '#94a3b8';
            coin.style.color = '#475569';
            coin.style.transform = 'none';
            updateStats();
        });
    }

    updateStats();
}
