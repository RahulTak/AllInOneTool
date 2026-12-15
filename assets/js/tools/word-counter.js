export function init() {
    const input = document.getElementById('text-input');
    const words = document.getElementById('count-words');
    const chars = document.getElementById('count-chars');
    const sentences = document.getElementById('count-sentences');
    const lines = document.getElementById('count-lines');
    const paragraphs = document.getElementById('count-paragraphs');
    const reading = document.getElementById('count-reading');
    const clearBtn = document.getElementById('clear-text');
    const resetBtn = document.getElementById('reset-text');
    const copyBtn = document.getElementById('copy-text');

    if (!input) return;

    function updateCounts() {
        const text = input.value;
        const charCount = text.length;
        const wordArr = text.trim().split(/\s+/).filter(w => w.length > 0);
        const wordCount = wordArr.length;
        const sentenceCount = text.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
        const lineCount = text.length === 0 ? 0 : text.split(/\r\n|\r|\n/).length;
        const paragraphCount = text.trim().length === 0
            ? 0
            : text.trim().split(/\r?\n\s*\r?\n/).filter(p => p.trim().length > 0).length;

        const readTime = Math.ceil(wordCount / 200);

        words.textContent = wordCount;
        chars.textContent = charCount;
        sentences.textContent = sentenceCount;
        if (lines) lines.textContent = lineCount;
        if (paragraphs) paragraphs.textContent = paragraphCount;
        reading.textContent = readTime + 'm';
    }

    input.addEventListener('input', updateCounts);

    clearBtn.addEventListener('click', () => {
        input.value = '';
        updateCounts();
        input.focus();
    });

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            input.value = '';
            updateCounts();
            input.focus();
        });
    }

    copyBtn.addEventListener('click', () => {
        if (!input.value) return;
        navigator.clipboard.writeText(input.value).then(() => {
            alert('Copied to clipboard!');
        }).catch(() => {
            alert('Failed to copy to clipboard.');
        });
    });

    updateCounts();
}
