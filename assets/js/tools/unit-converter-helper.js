export function initUnitConverter({
    units,
    defaultFrom,
    defaultTo,
    defaultValue = '1',
    allowZero = true,
    customConvert = null
}) {
    const fromVal = document.getElementById('from-value');
    const toVal = document.getElementById('to-value');
    const fromUnit = document.getElementById('from-unit');
    const toUnit = document.getElementById('to-unit');
    if (!fromVal || !toVal || !fromUnit || !toUnit) return;

    const workspace = fromVal.closest('.tool-workspace');

    let errBox = document.getElementById('unit-error');
    if (!errBox && workspace) {
        errBox = document.createElement('div');
        errBox.id = 'unit-error';
        errBox.className = 'status-msg error';
        errBox.style.display = 'none';
        workspace.prepend(errBox);
    }

    let actionRow = document.getElementById('unit-action-row');
    if (!actionRow && workspace) {
        actionRow = document.createElement('div');
        actionRow.id = 'unit-action-row';
        actionRow.className = 'action-row';
        actionRow.style.marginTop = '1rem';
        actionRow.innerHTML = `
            <button type="button" class="btn btn-secondary" id="unit-swap-btn">⇄ Swap Units</button>
            <button type="button" class="btn btn-secondary" id="unit-clear-btn">Clear</button>
            <button type="button" class="btn btn-secondary" id="unit-reset-btn">Reset</button>
            <button type="button" class="btn btn-primary" id="unit-copy-btn">Copy Result</button>
        `;
        workspace.appendChild(actionRow);
    }

    const keys = Object.keys(units);
    const optionsHtml = keys.map(k => `<option value="${k}">${k}</option>`).join('');
    fromUnit.innerHTML = optionsHtml;
    toUnit.innerHTML = optionsHtml;

    if (defaultFrom && units[defaultFrom] !== undefined) {
        fromUnit.value = defaultFrom;
    }
    if (defaultTo && units[defaultTo] !== undefined) {
        toUnit.value = defaultTo;
    } else if (toUnit.options.length > 1) {
        toUnit.selectedIndex = 1;
    }

    function formatResult(num) {
        if (!Number.isFinite(num)) return '';
        if (num === 0) return '0';
        return String(Number(num.toPrecision(10)));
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
        toVal.value = '';
    }

    function calculate() {
        clearError();
        const raw = fromVal.value.trim();
        if (raw === '') {
            showError('Please enter a value to convert.');
            return;
        }

        const val = Number(raw);
        if (!Number.isFinite(val) || val < 0) {
            showError('Please enter a valid non-negative number (0 or greater).');
            return;
        }
        if (!allowZero && val === 0) {
            showError('Value must be greater than 0 (cannot divide by zero).');
            return;
        }

        const fromKey = fromUnit.value;
        const toKey = toUnit.value;
        const result = customConvert
            ? customConvert(val, fromKey, toKey)
            : (val * units[fromKey]) / units[toKey];

        toVal.value = formatResult(result);
    }

    fromVal.addEventListener('input', calculate);
    fromUnit.addEventListener('change', calculate);
    toUnit.addEventListener('change', calculate);

    const swapBtn = document.getElementById('unit-swap-btn');
    const clearBtn = document.getElementById('unit-clear-btn');
    const resetBtn = document.getElementById('unit-reset-btn');
    const copyBtn = document.getElementById('unit-copy-btn');

    if (swapBtn) {
        swapBtn.addEventListener('click', () => {
            const tmp = fromUnit.value;
            fromUnit.value = toUnit.value;
            toUnit.value = tmp;
            calculate();
        });
    }

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            fromVal.value = '';
            toVal.value = '';
            clearError();
            fromVal.focus();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            fromVal.value = defaultValue;
            fromUnit.value = defaultFrom && units[defaultFrom] !== undefined ? defaultFrom : keys[0];
            toUnit.value = defaultTo && units[defaultTo] !== undefined ? defaultTo : (keys[1] || keys[0]);
            calculate();
        });
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            if (!toVal.value) return;
            navigator.clipboard.writeText(toVal.value).then(() => {
                const orig = copyBtn.textContent;
                copyBtn.textContent = 'Copied!';
                setTimeout(() => { copyBtn.textContent = orig; }, 1500);
            }).catch(() => {
                alert('Failed to copy to clipboard.');
            });
        });
    }

    calculate();
}
