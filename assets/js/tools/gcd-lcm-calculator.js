export function init() {
    const num1Input = document.getElementById('gcd-num1');
    const num2Input = document.getElementById('gcd-num2');
    const calcBtn = document.getElementById('gcd-calc');
    const resetBtn = document.getElementById('gcd-reset');
    const errBox = document.getElementById('gcd-error');
    const resGcd = document.getElementById('gcd-res-gcd');
    const resLcm = document.getElementById('gcd-res-lcm');
    const stepsDiv = document.getElementById('gcd-steps');

    if (!num1Input || !calcBtn) return;

    function clearResults() {
        resGcd.textContent = '-';
        resLcm.textContent = '-';
        stepsDiv.innerHTML = '';
    }

    function calculate() {
        errBox.style.display = 'none';
        errBox.textContent = '';

        const v1 = num1Input.value.trim();
        const v2 = num2Input.value.trim();
        if (!/^-?\d+$/.test(v1) || !/^-?\d+$/.test(v2)) {
            errBox.textContent = 'Please enter two valid whole integer values.';
            errBox.style.display = 'block';
            clearResults();
            return;
        }

        const aRaw = parseInt(v1, 10);
        const bRaw = parseInt(v2, 10);

        let a = Math.abs(aRaw);
        let b = Math.abs(bRaw);

        if (a === 0 && b === 0) {
            errBox.textContent = 'Both numbers cannot be zero.';
            errBox.style.display = 'block';
            clearResults();
            return;
        }

        let stepLines = [];
        let numA = Math.max(a, b);
        let numB = Math.min(a, b);

        while (numB > 0) {
            const quotient = Math.floor(numA / numB);
            const rem = numA % numB;
            stepLines.push(numA + ' = (' + numB + ' × ' + quotient + ') + ' + rem);
            numA = numB;
            numB = rem;
        }

        const gcd = numA;
        const lcm = (a === 0 || b === 0) ? 0 : (a / gcd) * b;

        resGcd.textContent = gcd.toLocaleString();
        resLcm.textContent = lcm.toLocaleString();

        stepLines.push('Result: GCD(' + aRaw + ', ' + bRaw + ') = ' + gcd);
        stepLines.push('LCM Formula: LCM(a, b) = |a × b| / GCD = (' + a + ' × ' + b + ') / ' + gcd + ' = ' + lcm);
        stepsDiv.innerHTML = stepLines.map(s => '<div>' + s + '</div>').join('');
    }

    [num1Input, num2Input].forEach(el => el.addEventListener('input', calculate));
    calcBtn.addEventListener('click', calculate);
    resetBtn.addEventListener('click', () => {
        num1Input.value = '48';
        num2Input.value = '180';
        calculate();
    });

    calculate();
}
