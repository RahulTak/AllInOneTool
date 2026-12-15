export function init() {
    const lengthRange = document.getElementById('pwd-length');
    const lengthVal = document.getElementById('pwd-len-val');
    const upperCheck = document.getElementById('pwd-upper');
    const lowerCheck = document.getElementById('pwd-lower');
    const numCheck = document.getElementById('pwd-num');
    const symCheck = document.getElementById('pwd-sym');
    const similarCheck = document.getElementById('pwd-exclude-similar');
    const outputInput = document.getElementById('pwd-output');
    const copyBtn = document.getElementById('pwd-btn-copy');
    const regenBtn = document.getElementById('pwd-btn-regenerate');
    const strengthLabel = document.getElementById('pwd-strength-label');
    const entropyVal = document.getElementById('pwd-entropy-val');
    const errBox = document.getElementById('pwd-error');

    if (!lengthRange) return;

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

    // Unbiased CSPRNG integer in [0, max) using rejection sampling
    function secureRandomInt(max) {
        const cryptoObj = window.crypto;
        if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
            throw new Error('Cryptographically secure randomness (crypto.getRandomValues) is unavailable in this browser.');
        }
        const range = 0x100000000;
        const limit = range - (range % max);
        const buf = new Uint32Array(1);
        let val;
        do {
            cryptoObj.getRandomValues(buf);
            val = buf[0];
        } while (val >= limit);
        return val % max;
    }

    lengthRange.addEventListener('input', () => {
        lengthVal.textContent = lengthRange.value;
        generate();
    });

    [upperCheck, lowerCheck, numCheck, symCheck, similarCheck].forEach(el => {
        el.addEventListener('change', generate);
    });

    regenBtn.addEventListener('click', generate);

    function generate() {
        clearError();
        let pool = '';
        if (upperCheck.checked) pool += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        if (lowerCheck.checked) pool += 'abcdefghijklmnopqrstuvwxyz';
        if (numCheck.checked) pool += '0123456789';
        if (symCheck.checked) pool += '!@#$%^&*()_+-=[]{}|;:,.<>?';

        if (similarCheck.checked) {
            pool = pool.replace(/[il1Lo0O|]/g, '');
        }

        if (!pool) {
            outputInput.value = '';
            strengthLabel.textContent = '-';
            entropyVal.textContent = '0 bits';
            showError('Select at least one character set to generate a password.');
            return;
        }

        const len = Math.min(64, Math.max(6, parseInt(lengthRange.value, 10) || 12));
        let password = '';
        try {
            for (let i = 0; i < len; i++) {
                password += pool.charAt(secureRandomInt(pool.length));
            }
        } catch (err) {
            outputInput.value = '';
            strengthLabel.textContent = '-';
            entropyVal.textContent = '0 bits';
            showError(err.message);
            return;
        }

        outputInput.value = password;

        const poolSize = pool.length;
        const entropy = Math.round(len * Math.log2(poolSize));
        entropyVal.textContent = entropy + ' bits';

        let strength = 'Very Weak';
        let color = 'var(--error-color)';
        if (entropy >= 80) { strength = 'Very Strong'; color = 'var(--success-color)'; }
        else if (entropy >= 60) { strength = 'Strong'; color = 'var(--success-color)'; }
        else if (entropy >= 40) { strength = 'Medium'; color = 'var(--primary-color)'; }
        else if (entropy >= 25) { strength = 'Weak'; color = 'var(--accent-color)'; }

        strengthLabel.textContent = strength;
        strengthLabel.style.color = color;
    }

    copyBtn.addEventListener('click', () => {
        if (!outputInput.value) return;
        navigator.clipboard.writeText(outputInput.value).then(() => alert('Password Copied!')).catch(() => {});
    });

    generate();
}
