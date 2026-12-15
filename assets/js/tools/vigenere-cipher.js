export function init() {
    const input = document.getElementById('vig-input');
    const output = document.getElementById('vig-output');
    const mode = document.getElementById('vig-mode');
    const key = document.getElementById('vig-key');
    const clearBtn = document.getElementById('vig-clear');
    const copyBtn = document.getElementById('vig-copy');
    const errBox = document.getElementById('vig-error');

    if (!input) return;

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

    function runCipher() {
        clearError();
        const text = input.value;
        const rawKey = key.value.trim();

        if (!rawKey) {
            output.value = '';
            showError('Secret key cannot be empty. Enter alphabetic letters (A–Z).');
            return;
        }
        if (/[^a-zA-Z]/.test(rawKey)) {
            output.value = '';
            showError('Invalid secret key: use alphabetic letters (A–Z) only.');
            return;
        }

        if (!text) {
            output.value = '';
            return;
        }

        const kStr = rawKey.toLowerCase();
        const op = mode.value;
        let result = '';
        let keyIdx = 0;

        for (let i = 0; i < text.length; i++) {
            const code = text.charCodeAt(i);
            let shift = kStr.charCodeAt(keyIdx % kStr.length) - 97;

            if (op === 'decode') shift = (26 - shift) % 26;

            if (code >= 65 && code <= 90) {
                result += String.fromCharCode(((code - 65 + shift) % 26) + 65);
                keyIdx++;
            } else if (code >= 97 && code <= 122) {
                result += String.fromCharCode(((code - 97 + shift) % 26) + 97);
                keyIdx++;
            } else {
                result += text.charAt(i);
            }
        }
        output.value = result;
    }

    input.addEventListener('input', runCipher);
    key.addEventListener('input', runCipher);
    mode.addEventListener('change', runCipher);

    clearBtn.addEventListener('click', () => {
        clearError();
        input.value = '';
        output.value = '';
    });

    copyBtn.addEventListener('click', () => {
        if (!output.value) return;
        navigator.clipboard.writeText(output.value).then(() => alert('Copied Vigenere result!')).catch(() => {});
    });
}
