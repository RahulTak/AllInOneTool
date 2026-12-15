export function init() {
    const dist = document.getElementById('fuel-distance');
    const cons = document.getElementById('fuel-consumption');
    const price = document.getElementById('fuel-price');
    const round = document.getElementById('fuel-round-trip');
    const resetBtn = document.getElementById('fuel-reset');
    const errBox = document.getElementById('fuel-error');

    const fuelVal = document.getElementById('total-fuel-needed');
    const costVal = document.getElementById('total-fuel-cost');

    if (!dist) return;

    function showError(msg) {
        if (errBox) {
            errBox.textContent = msg;
            errBox.style.display = 'block';
        }
        fuelVal.textContent = '-';
        costVal.textContent = '-';
    }

    function calculate() {
        if (errBox) {
            errBox.style.display = 'none';
            errBox.textContent = '';
        }

        const d = parseFloat(dist.value);
        const c = parseFloat(cons.value);
        const p = parseFloat(price.value);

        if (isNaN(d) || d < 0) {
            showError('Please enter a valid non-negative distance (0 or greater).');
            return;
        }
        if (isNaN(c) || c < 0) {
            showError('Please enter a valid non-negative fuel mileage (0 or greater).');
            return;
        }
        if (isNaN(p) || p < 0) {
            showError('Please enter a valid non-negative fuel price (0 or greater).');
            return;
        }

        const multiplier = round.checked ? 2 : 1;

        const totalDist = d * multiplier;
        const fuelNeeded = (totalDist / 100) * c;
        const cost = fuelNeeded * p;

        fuelVal.textContent = fuelNeeded.toFixed(2) + ' L';
        costVal.textContent = '$' + cost.toFixed(2);
    }

    [dist, cons, price].forEach(el => el.addEventListener('input', calculate));
    round.addEventListener('change', calculate);

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            dist.value = '100';
            cons.value = '8';
            price.value = '1.5';
            round.checked = true;
            calculate();
        });
    }

    calculate();
}
