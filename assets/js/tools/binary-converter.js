export function init() {
    const dec = document.getElementById('num-dec');
    const bin = document.getElementById('num-bin');
    const oct = document.getElementById('num-oct');
    const hex = document.getElementById('num-hex');
    const errorMsg = document.getElementById('num-error-msg');

    if (!dec) return;

    const workspace = dec.closest('.tool-workspace');
    let actionRow = document.getElementById('num-action-row');
    if (!actionRow && workspace) {
        actionRow = document.createElement('div');
        actionRow.id = 'num-action-row';
        actionRow.className = 'action-row';
        actionRow.style.marginTop = '1rem';
        actionRow.innerHTML = `
            <button type="button" class="btn btn-secondary" id="num-clear-btn">Clear</button>
            <button type="button" class="btn btn-secondary" id="num-reset-btn">Reset</button>
        `;
        workspace.appendChild(actionRow);
    }

    function clearOthers(triggerEl) {
        if (triggerEl !== dec) dec.value = '';
        if (triggerEl !== bin) bin.value = '';
        if (triggerEl !== oct) oct.value = '';
        if (triggerEl !== hex) hex.value = '';
    }

    function convert(rawVal, base, triggerEl) {
        errorMsg.textContent = '';
        const val = rawVal.trim();
        if (val === '') {
            dec.value = ''; bin.value = ''; oct.value = ''; hex.value = '';
            return;
        }

        try {
            let validator = /^[0-9]+$/;
            let baseName = 'Decimal (0-9)';
            if (base === 2) { validator = /^[01]+$/; baseName = 'Binary (0-1)'; }
            else if (base === 8) { validator = /^[0-7]+$/; baseName = 'Octal (0-7)'; }
            else if (base === 16) { validator = /^[0-9a-fA-F]+$/; baseName = 'Hexadecimal (0-9, A-F)'; }

            if (!validator.test(val)) {
                throw new Error('Invalid characters for ' + baseName + '.');
            }

            const intVal = parseInt(val, base);
            if (isNaN(intVal) || !Number.isSafeInteger(intVal)) {
                throw new Error('Number is invalid or exceeds safe integer range.');
            }

            if (triggerEl !== dec) dec.value = intVal.toString(10);
            if (triggerEl !== bin) bin.value = intVal.toString(2);
            if (triggerEl !== oct) oct.value = intVal.toString(8);
            if (triggerEl !== hex) hex.value = intVal.toString(16).toUpperCase();
        } catch (e) {
            errorMsg.textContent = e.message;
            clearOthers(triggerEl);
        }
    }

    dec.addEventListener('input', () => convert(dec.value, 10, dec));
    bin.addEventListener('input', () => convert(bin.value, 2, bin));
    oct.addEventListener('input', () => convert(oct.value, 8, oct));
    hex.addEventListener('input', () => convert(hex.value, 16, hex));

    const clearBtn = document.getElementById('num-clear-btn');
    const resetBtn = document.getElementById('num-reset-btn');

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            errorMsg.textContent = '';
            dec.value = ''; bin.value = ''; oct.value = ''; hex.value = '';
            dec.focus();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            dec.value = '255';
            convert('255', 10, dec);
        });
    }
}
