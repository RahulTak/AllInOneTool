export function init() {
    const pass = document.getElementById('strength-pass');
    const toggleBtn = document.getElementById('strength-toggle');
    const clearBtn = document.getElementById('strength-clear');
    const resetBtn = document.getElementById('strength-reset');
    const copyBtn = document.getElementById('strength-copy');
    const label = document.getElementById('strength-label');
    const bar = document.getElementById('strength-bar');
    const entropyEl = document.getElementById('strength-entropy');
    const crackEl = document.getElementById('strength-crack-time');
    const suggestions = document.getElementById('strength-suggestions');

    if (!pass) return;

    const COMMON_PASSWORDS = new Set([
        'password', '123456', '12345678', '123456789', 'qwerty', 'abc123',
        'letmein', 'admin', 'welcome', 'monkey', 'dragon', 'baseball', 'football',
        'iloveyou', 'trustno1', 'passw0rd', 'p@ssword', 'qwerty123', 'admin123'
    ]);

    function hasSequence(str) {
        const lower = str.toLowerCase();
        const sequences = [
            'abcdefghijklmnopqrstuvwxyz',
            'zyxwvutsrqponmlkjihgfedcba',
            '0123456789',
            '9876543210',
            'qwertyuiopasdfghjklzxcvbnm'
        ];
        for (let i = 0; i <= lower.length - 3; i++) {
            const sub = lower.slice(i, i + 3);
            if (sequences.some(seq => seq.includes(sub))) return true;
        }
        return false;
    }

    function formatCrackTime(bits) {
        if (bits <= 0) return 'Instant';
        // Offline attack assumption: 10^10 guesses/sec (~33.22 bits/sec)
        const log10Guesses = bits * Math.LOG10E * Math.LN2;
        const log10Seconds = log10Guesses - 10;
        if (log10Seconds < 0) return 'Instant (< 1 second)';
        const seconds = Math.pow(10, Math.min(log10Seconds, 18));
        if (seconds < 60) return `${Math.max(1, Math.round(seconds))} seconds`;
        const minutes = seconds / 60;
        if (minutes < 60) return `${Math.round(minutes)} minutes`;
        const hours = minutes / 60;
        if (hours < 24) return `${Math.round(hours)} hours`;
        const days = hours / 24;
        if (days < 365) return `${Math.round(days)} days`;
        const years = days / 365.25;
        if (years < 1000) return `${Math.round(years)} years`;
        if (years < 1e6) return `${Math.round(years / 1000)}K years`;
        if (years < 1e9) return `${Math.round(years / 1e6)}M years`;
        return 'Centuries+ (1B+ years)';
    }

    function renderTips(tips, isSecure) {
        suggestions.innerHTML = '';
        if (tips.length === 0 && isSecure) {
            suggestions.textContent = '✅ Strong resistance against basic patterns.';
            return;
        }
        const ul = document.createElement('ul');
        ul.style.paddingLeft = '1.25rem';
        ul.style.margin = '0';
        tips.forEach(t => {
            const li = document.createElement('li');
            li.textContent = t;
            ul.appendChild(li);
        });
        suggestions.appendChild(ul);
    }

    function evaluate() {
        const val = pass.value;
        if (!val) {
            label.textContent = 'Very Weak';
            bar.style.width = '0%';
            bar.style.backgroundColor = 'var(--error-color)';
            if (entropyEl) entropyEl.textContent = '0 bits';
            if (crackEl) crackEl.textContent = '-';
            suggestions.textContent = 'Type a password to check suggestions.';
            return;
        }

        const tips = [];
        let pool = 0;
        const hasLower = /[a-z]/.test(val);
        const hasUpper = /[A-Z]/.test(val);
        const hasNum = /[0-9]/.test(val);
        const hasSym = /[^A-Za-z0-9\s]/.test(val);
        const hasUnicode = /[^\x00-\x7F]/.test(val);

        if (hasLower) pool += 26;
        if (hasUpper) pool += 26; else tips.push('Include uppercase letters.');
        if (hasNum) pool += 10; else tips.push('Include numeric digits.');
        if (hasSym) pool += 33; else tips.push('Include symbols (e.g. !@#$).');
        if (hasUnicode) pool += 32;
        if (pool === 0) pool = 10;

        if (val.length < 8) tips.push('Length should be at least 8 characters (12+ recommended).');
        else if (val.length < 12) tips.push('Consider using 12 or more characters for better security.');

        let penaltyBits = 0;
        const lowerVal = val.toLowerCase();
        const isCommon = COMMON_PASSWORDS.has(lowerVal) || Array.from(COMMON_PASSWORDS).some(w => w.length >= 6 && lowerVal.includes(w));
        if (isCommon) {
            penaltyBits += 35;
            tips.push('Avoid common passwords or dictionary words.');
        }

        const hasRepeat = /(.)\1{2,}/.test(val);
        const uniqueRatio = new Set(val).size / val.length;
        if (hasRepeat || (val.length >= 6 && uniqueRatio < 0.5)) {
            penaltyBits += 18;
            tips.push('Avoid repeated characters.');
        }

        const seqFound = hasSequence(val);
        if (seqFound) {
            penaltyBits += 20;
            tips.push('Avoid predictable sequences (e.g. abc, 123, qwerty).');
        }

        const rawBits = val.length * Math.log2(pool);
        const effectiveBits = Math.max(1, Math.round(rawBits - penaltyBits));

        if (entropyEl) entropyEl.textContent = `${effectiveBits} bits`;
        if (crackEl) crackEl.textContent = formatCrackTime(effectiveBits);

        let strClass = 'Very Weak';
        let color = 'var(--error-color)';
        let percent = '15%';

        if (isCommon || val.length < 6 || effectiveBits < 28) {
            strClass = 'Very Weak'; color = 'var(--error-color)'; percent = '15%';
        } else if (effectiveBits < 45) {
            strClass = 'Weak'; color = 'var(--accent-color)'; percent = '35%';
        } else if (effectiveBits < 65) {
            strClass = 'Medium'; color = 'var(--primary-color)'; percent = '60%';
        } else if (effectiveBits < 85) {
            strClass = 'Strong'; color = 'var(--success-color)'; percent = '80%';
        } else {
            strClass = 'Very Strong'; color = 'var(--success-color)'; percent = '100%';
        }

        label.textContent = strClass;
        bar.style.width = percent;
        bar.style.backgroundColor = color;
        renderTips(tips, strClass === 'Very Strong' || strClass === 'Strong');
    }

    pass.addEventListener('input', evaluate);

    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            const isHidden = pass.type === 'password';
            pass.type = isHidden ? 'text' : 'password';
            toggleBtn.textContent = isHidden ? 'Hide' : 'Show';
        });
    }

    function clearAll() {
        pass.value = '';
        pass.type = 'password';
        if (toggleBtn) toggleBtn.textContent = 'Show';
        evaluate();
    }

    if (clearBtn) clearBtn.addEventListener('click', clearAll);
    if (resetBtn) resetBtn.addEventListener('click', clearAll);

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            if (!pass.value) return;
            navigator.clipboard.writeText(pass.value).then(() => alert('Password copied!')).catch(() => {});
        });
    }

    evaluate();
}
