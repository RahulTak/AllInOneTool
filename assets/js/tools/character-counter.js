export function init() {
    const area = document.getElementById('cc-text-area');
    const total = document.getElementById('cc-char-total');
    const codepointsEl = document.getElementById('cc-codepoints');
    const nosp = document.getElementById('cc-char-nospaces');
    const bytesEl = document.getElementById('cc-bytes');
    const words = document.getElementById('cc-words-total');
    const linesEl = document.getElementById('cc-lines');
    const read = document.getElementById('cc-read-time');
    const clearBtn = document.getElementById('cc-btn-clear');
    const resetBtn = document.getElementById('cc-btn-reset');
    const copyBtn = document.getElementById('cc-btn-copy');

    if (!area) return;

    const encoder = new TextEncoder();

    function update() {
        const val = area.value;
        const count = val.length; // UTF-16 code units
        const cpCount = Array.from(val).length; // Unicode code points
        const noSpaceCount = val.replace(/\s/g, '').length;
        const byteCount = encoder.encode(val).length; // UTF-8 bytes
        const wordsArr = val.trim().split(/\s+/).filter(w => w.length > 0);
        const wCount = wordsArr.length;
        const lineCount = val.length === 0 ? 0 : val.split(/\r\n|\r|\n/).length;
        const minutes = Math.ceil(wCount / 200);

        total.textContent = count;
        if (codepointsEl) codepointsEl.textContent = cpCount;
        nosp.textContent = noSpaceCount;
        if (bytesEl) bytesEl.textContent = byteCount;
        words.textContent = wCount;
        if (linesEl) linesEl.textContent = lineCount;
        read.textContent = minutes + 'm';
    }

    area.addEventListener('input', update);

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            area.value = '';
            update();
            area.focus();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            area.value = '';
            update();
            area.focus();
        });
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            if (!area.value) return;
            navigator.clipboard.writeText(area.value).then(() => {
                const orig = copyBtn.textContent;
                copyBtn.textContent = 'Copied!';
                setTimeout(() => { copyBtn.textContent = orig; }, 1500);
            }).catch(() => {
                alert('Failed to copy to clipboard.');
            });
        });
    }

    update();
}
