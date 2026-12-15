export function init() {
    const input = document.getElementById('slug-val-input');
    const preview = document.getElementById('slug-result-preview');
    const clearBtn = document.getElementById('slug-btn-clear');
    const resetBtn = document.getElementById('slug-btn-reset');
    const copyBtn = document.getElementById('slug-btn-copy');

    if (!input || !preview) return;

    const DEFAULT_TITLE = 'Convert Title To Friendly URL Slug';

    function compute() {
        const val = input.value;
        const normalized = val.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const slug = normalized.toLowerCase()
                               .replace(/[^a-z0-9]+/g, '-')
                               .replace(/^-+|-+$/g, '');
        preview.textContent = slug;
    }

    input.addEventListener('input', compute);

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            input.value = '';
            compute();
            input.focus();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            input.value = DEFAULT_TITLE;
            compute();
        });
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            const slugText = preview.textContent || '';
            if (!slugText) return;
            navigator.clipboard.writeText(slugText).then(() => {
                const orig = copyBtn.textContent;
                copyBtn.textContent = 'Copied!';
                setTimeout(() => { copyBtn.textContent = orig; }, 1500);
            }).catch(() => {
                alert('Failed to copy to clipboard.');
            });
        });
    }

    compute();
}
