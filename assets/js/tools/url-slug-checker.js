export function init() {
    const input = document.getElementById('slug-checker-val');
    const badge = document.getElementById('slug-checker-badge');
    const tips = document.getElementById('slug-checker-tips');
    const clearBtn = document.getElementById('slug-checker-clear');
    const resetBtn = document.getElementById('slug-checker-reset');
    const copyBtn = document.getElementById('slug-checker-copy');

    if (!input) return;

    const DEFAULT_SLUG = 'is-this-slug-seo-friendly';

    function verify() {
        const val = input.value.trim();
        if (val.length === 0) {
            badge.textContent = 'No (SEO Issues Found)';
            badge.style.color = 'var(--error-color)';
            tips.textContent = 'Issues: slug cannot be empty.';
            return;
        }

        const containsCaps = /[A-Z]/.test(val);
        const containsSpecial = /[^a-z0-9-]/.test(val);
        const tooLong = val.length > 70;

        if (containsCaps || containsSpecial || tooLong) {
            badge.textContent = 'No (SEO Issues Found)';
            badge.style.color = 'var(--error-color)';
            const issues = [];
            if (containsCaps) issues.push('contains uppercase letters');
            if (containsSpecial) issues.push('contains spaces or special chars');
            if (tooLong) issues.push('exceeds 70 character limit');
            tips.textContent = 'Issues: ' + issues.join(', ') + '.';
        } else {
            badge.textContent = 'Yes (SEO Friendly)';
            badge.style.color = 'var(--success-color)';
            tips.textContent = 'Matches standard lowercase alphanumeric and hyphen criteria.';
        }
    }

    input.addEventListener('input', verify);

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            input.value = '';
            verify();
            input.focus();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            input.value = DEFAULT_SLUG;
            verify();
        });
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            const val = input.value.trim();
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

    verify();
}
