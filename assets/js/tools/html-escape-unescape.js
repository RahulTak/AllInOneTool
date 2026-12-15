export function init() {
    const input = document.getElementById('html-esc-input');
    const output = document.getElementById('html-esc-output');
    const escapeBtn = document.getElementById('html-esc-escape');
    const unescapeBtn = document.getElementById('html-esc-unescape');
    const reset = document.getElementById('html-esc-reset');
    const copyBtn = document.getElementById('html-esc-copy');

    if (!input) return;

    function escapeHtml(str) {
        return str.replace(/&/g, '&amp;')
                  .replace(/</g, '&lt;')
                  .replace(/>/g, '&gt;')
                  .replace(/"/g, '&quot;')
                  .replace(/'/g, '&#39;');
    }

    function unescapeHtml(str) {
        return str.replace(/&lt;/g, '<')
                  .replace(/&gt;/g, '>')
                  .replace(/&quot;/g, '"')
                  .replace(/&#0*39;|&apos;/g, "'")
                  .replace(/&amp;/g, '&');
    }

    escapeBtn.addEventListener('click', () => {
        output.value = escapeHtml(input.value);
    });

    unescapeBtn.addEventListener('click', () => {
        output.value = unescapeHtml(input.value);
    });

    reset.addEventListener('click', () => {
        input.value = '';
        output.value = '';
    });

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            if (!output.value) return;
            navigator.clipboard.writeText(output.value).then(() => {
                const orig = copyBtn.textContent;
                copyBtn.textContent = 'Copied!';
                setTimeout(() => { copyBtn.textContent = orig; }, 1500);
            }).catch(() => {
                alert('Failed to copy to clipboard.');
            });
        });
    }
}
