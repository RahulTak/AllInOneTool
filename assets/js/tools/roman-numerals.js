export function init() {
    const input = document.getElementById('text-input');
    const output = document.getElementById('text-output');
    const errBox = document.getElementById('rn-error');
    const processBtn = document.getElementById('process-text');
    const clearBtn = document.getElementById('clear-text');
    const resetBtn = document.getElementById('reset-text');
    const copyBtn = document.getElementById('copy-text');

    if (!input || !output) return;

    const ROMAN_PAIRS = [
        [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
        [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
        [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
    ];
    const ROMAN_VALUES = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
    const CANONICAL_ROMAN_RE = /^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/;

    function intToRoman(num) {
        let n = num;
        let out = '';
        for (const [val, sym] of ROMAN_PAIRS) {
            while (n >= val) {
                out += sym;
                n -= val;
            }
        }
        return out;
    }

    function romanToInt(str) {
        let total = 0;
        for (let i = 0; i < str.length; i++) {
            const curr = ROMAN_VALUES[str[i]];
            const next = ROMAN_VALUES[str[i + 1]] || 0;
            total += curr < next ? -curr : curr;
        }
        return total;
    }

    function showError(msg) {
        if (errBox) {
            errBox.textContent = msg;
            errBox.style.display = 'block';
        }
        output.textContent = '';
    }

    function clearError() {
        if (errBox) {
            errBox.style.display = 'none';
            errBox.textContent = '';
        }
    }

    function convert() {
        clearError();
        const raw = input.value.trim();
        if (!raw) {
            showError('Please enter an integer (1–3999) or a valid Roman numeral.');
            return;
        }

        if (/^-?\d+(\.\d+)?$/.test(raw)) {
            if (!/^-?\d+$/.test(raw)) {
                showError('Roman numerals only support whole integers between 1 and 3999.');
                return;
            }
            const num = Number(raw);
            if (!Number.isInteger(num) || num < 1 || num > 3999) {
                showError('Integer must be between 1 and 3999.');
                return;
            }
            output.textContent = intToRoman(num);
            return;
        }

        const upper = raw.toUpperCase();
        if (!/^[IVXLCDM]+$/.test(upper) || !CANONICAL_ROMAN_RE.test(upper)) {
            showError('Invalid Roman numeral. Use canonical notation between I (1) and MMMCMXCIX (3999).');
            return;
        }

        output.textContent = String(romanToInt(upper));
    }

    input.addEventListener('input', convert);
    if (processBtn) processBtn.addEventListener('click', convert);

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            input.value = '';
            output.textContent = '';
            clearError();
            input.focus();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            input.value = '2026';
            convert();
        });
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            const val = output.textContent || '';
            if (!val) return;
            navigator.clipboard.writeText(val).then(() => {
                const orig = copyBtn.textContent;
                copyBtn.textContent = 'Copied!';
                setTimeout(() => { copyBtn.textContent = orig; }, 1500);
            }).catch(() => {
                alert('Failed to copy to clipboard.');
            });
        });
    }

    convert();
}
