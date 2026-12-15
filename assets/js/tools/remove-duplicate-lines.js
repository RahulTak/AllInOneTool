export function init() {
    const input = document.getElementById('dup-input-text');
    const output = document.getElementById('dup-output-text');
    const preserve = document.getElementById('dup-preserve-order');
    const processBtn = document.getElementById('dup-process-btn');
    const reset = document.getElementById('dup-reset-btn');
    const copyBtn = document.getElementById('dup-copy-btn');

    if (!processBtn) return;

    processBtn.addEventListener('click', () => {
        if (!input.value) {
            output.value = '';
            return;
        }
        const lines = input.value.split(/\r?\n/);
        const unique = [...new Set(lines)];
        if (preserve && !preserve.checked) {
            unique.sort((a, b) => a.localeCompare(b));
        }
        output.value = unique.join('\n');
    });

    reset.addEventListener('click', () => {
        input.value = '';
        output.value = '';
        if (preserve) preserve.checked = true;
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
