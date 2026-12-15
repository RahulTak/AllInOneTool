export function init() {
    const input = document.getElementById('html-ed-input');
    const output = document.getElementById('html-ed-output');
    const encodeBtn = document.getElementById('html-ed-encode');
    const decodeBtn = document.getElementById('html-ed-decode');
    const clearBtn = document.getElementById('html-ed-clear');
    const copyBtn = document.getElementById('html-ed-copy');

    if (!input) return;

    encodeBtn.addEventListener('click', () => {
        output.value = input.value
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    });

    decodeBtn.addEventListener('click', () => {
        const parser = new DOMParser();
        const doc = parser.parseFromString(input.value, 'text/html');
        output.value = doc.body.textContent || '';
    });

    clearBtn.addEventListener('click', () => {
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
