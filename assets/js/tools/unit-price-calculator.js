export function init() {
    const priceA = document.getElementById('p-price-a');
    const qtyA = document.getElementById('p-qty-a');
    const priceB = document.getElementById('p-price-b');
    const qtyB = document.getElementById('p-qty-b');
    const resetBtn = document.getElementById('unit-price-reset');
    const errBox = document.getElementById('unit-price-error');

    const costA = document.getElementById('unit-cost-a');
    const costB = document.getElementById('unit-cost-b');
    const rec = document.getElementById('cheaper-recommendation');

    if (!priceA) return;

    function showError(msg) {
        if (errBox) {
            errBox.textContent = msg;
            errBox.style.display = 'block';
        }
        costA.textContent = '-';
        costB.textContent = '-';
        rec.textContent = '-';
        rec.style.color = 'var(--text-secondary)';
    }

    function calculate() {
        if (errBox) {
            errBox.style.display = 'none';
            errBox.textContent = '';
        }

        const pA = parseFloat(priceA.value);
        const qA = parseFloat(qtyA.value);
        const pB = parseFloat(priceB.value);
        const qB = parseFloat(qtyB.value);

        if (isNaN(pA) || pA < 0 || isNaN(pB) || pB < 0) {
            showError('Please enter valid non-negative prices for both packages.');
            return;
        }
        if (isNaN(qA) || qA <= 0 || isNaN(qB) || qB <= 0) {
            showError('Quantity / Weight must be greater than 0 for both packages.');
            return;
        }

        const uA = pA / qA;
        const uB = pB / qB;

        costA.textContent = '$' + uA.toFixed(2);
        costB.textContent = '$' + uB.toFixed(2);

        if (uA === uB) {
            rec.textContent = 'Both packages have identical unit pricing.';
            rec.style.color = 'var(--text-secondary)';
        } else if (uA < uB) {
            const diff = ((uB - uA) / uB * 100).toFixed(1);
            rec.textContent = 'Package A is ' + diff + '% cheaper!';
            rec.style.color = 'var(--success-color)';
        } else {
            const diff = ((uA - uB) / uA * 100).toFixed(1);
            rec.textContent = 'Package B is ' + diff + '% cheaper!';
            rec.style.color = 'var(--success-color)';
        }
    }

    [priceA, qtyA, priceB, qtyB].forEach(el => el.addEventListener('input', calculate));

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            priceA.value = '10';
            qtyA.value = '2';
            priceB.value = '18';
            qtyB.value = '4';
            calculate();
        });
    }

    calculate();
}
