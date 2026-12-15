export function init() {
    const input = document.getElementById('caesar-input');
    const output = document.getElementById('caesar-output');
    const mode = document.getElementById('caesar-mode');
    const shift = document.getElementById('caesar-shift');
    const clearBtn = document.getElementById('caesar-clear');
    const copyBtn = document.getElementById('caesar-copy');
    const errBox = document.getElementById('caesar-error');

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
        const rawShift = shift.value.trim();
        if (!rawShift || !/^-?\d+$/.test(rawShift)) {
            output.value = '';
            showError('Enter a valid integer shift value (e.g. 0, 3, -3, 26).');
            return;
        }

        let sVal = parseInt(rawShift, 10);
        if (mode.value === 'decode') {
            sVal = -sVal;
        }
        const normShift = ((sVal % 26) + 26) % 26;

        let result = '';
        for (let i = 0; i < text.length; i++) {
            const code = text.charCodeAt(i);
            if (code >= 65 && code <= 90) {
                result += String.fromCharCode(((code - 65 + normShift) % 26) + 65);
            } else if (code >= 97 && code <= 122) {
                result += String.fromCharCode(((code - 97 + normShift) % 26) + 97);
            } else {
                result += text.charAt(i);
            }
        }
        output.value = result;
    }

    input.addEventListener('input', runCipher);
    shift.addEventListener('input', runCipher);
    mode.addEventListener('change', runCipher);

    clearBtn.addEventListener('click', () => {
        clearError();
        input.value = '';
        output.value = '';
    });

    copyBtn.addEventListener('click', () => {
        if (!output.value) return;
        navigator.clipboard.writeText(output.value).then(() => alert('Copied Caesar result!')).catch(() => {});
    });
}
