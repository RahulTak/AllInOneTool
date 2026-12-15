export function init() {
    const input = document.getElementById('text-input');
    const output = document.getElementById('text-output');
    const errBox = document.getElementById('ntw-error');
    const processBtn = document.getElementById('process-text');
    const clearBtn = document.getElementById('clear-text');
    const resetBtn = document.getElementById('reset-text');
    const copyBtn = document.getElementById('copy-text');

    if (!input || !output) return;

    const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
        'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
    const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    const SCALES = ['', 'thousand', 'million', 'billion', 'trillion'];
    const MAX_INT_DIGITS = 15; // Up to 999,999,999,999,999

    function chunkToWords(num) {
        const parts = [];
        const hundreds = Math.floor(num / 100);
        const rem = num % 100;
        if (hundreds > 0) {
            parts.push(ONES[hundreds] + ' hundred');
        }
        if (rem >= 20) {
            const t = Math.floor(rem / 10);
            const o = rem % 10;
            parts.push(o > 0 ? TENS[t] + '-' + ONES[o] : TENS[t]);
        } else if (rem > 0) {
            parts.push(ONES[rem]);
        }
        return parts.join(' ');
    }

    function integerStringToWords(intStr) {
        const trimmed = intStr.replace(/^0+/, '') || '0';
        if (trimmed === '0') return 'zero';

        const groups = [];
        for (let i = trimmed.length; i > 0; i -= 3) {
            const start = Math.max(0, i - 3);
            groups.push(parseInt(trimmed.slice(start, i), 10));
        }

        const words = [];
        for (let idx = groups.length - 1; idx >= 0; idx--) {
            const val = groups[idx];
            if (val === 0) continue;
            const chunkWord = chunkToWords(val);
            words.push(SCALES[idx] ? chunkWord + ' ' + SCALES[idx] : chunkWord);
        }
        return words.join(' ');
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
        const raw = input.value.trim().replace(/,/g, '');
        if (!raw) {
            showError('Please enter a valid number.');
            return;
        }

        if (!/^-?(\d+(\.\d+)?|\.\d+)$/.test(raw)) {
            showError('Invalid numeric format. Enter digits with optional leading "-" and decimal point.');
            return;
        }

        const isNegative = raw.startsWith('-');
        const unsigned = isNegative ? raw.slice(1) : raw;
        const [rawInt, rawDec] = unsigned.split('.');
        const intPart = rawInt || '0';
        const cleanInt = intPart.replace(/^0+/, '') || '0';

        if (cleanInt.length > MAX_INT_DIGITS) {
            showError('Number exceeds maximum supported range (±999,999,999,999,999).');
            return;
        }

        const parts = [];
        if (isNegative && (cleanInt !== '0' || (rawDec && /[1-9]/.test(rawDec)))) {
            parts.push('negative');
        }
        parts.push(integerStringToWords(cleanInt));

        if (rawDec !== undefined && rawDec.length > 0) {
            const digitWords = Array.from(rawDec).map(d => d === '0' ? 'zero' : ONES[parseInt(d, 10)]);
            parts.push('point');
            parts.push(digitWords.join(' '));
        }

        output.textContent = parts.join(' ');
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
            input.value = '1234567';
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
