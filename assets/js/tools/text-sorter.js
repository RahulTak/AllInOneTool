export function init() {
    const input = document.getElementById('sort-input-text');
    const output = document.getElementById('sort-output-text');
    const az = document.getElementById('sort-btn-az');
    const za = document.getElementById('sort-btn-za');
    const num = document.getElementById('sort-btn-num');
    const shuffle = document.getElementById('sort-btn-shuffle');
    const lenBtn = document.getElementById('sort-btn-len');
    const revBtn = document.getElementById('sort-btn-rev');
    const uniqueBtn = document.getElementById('sort-btn-unique');
    const clearBtn = document.getElementById('sort-btn-clear');
    const resetBtn = document.getElementById('sort-btn-reset');
    const copyBtn = document.getElementById('sort-btn-copy');

    if (!input) return;

    function getLines() {
        return input.value.split(/\r?\n/).filter(l => l.length > 0);
    }

    az.addEventListener('click', () => {
        output.value = getLines().sort((a, b) => a.localeCompare(b)).join('\n');
    });

    za.addEventListener('click', () => {
        output.value = getLines().sort((a, b) => b.localeCompare(a)).join('\n');
    });

    num.addEventListener('click', () => {
        output.value = getLines().sort((a, b) => (parseFloat(a) || 0) - (parseFloat(b) || 0)).join('\n');
    });

    shuffle.addEventListener('click', () => {
        const arr = getLines();
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        output.value = arr.join('\n');
    });

    if (lenBtn) {
        lenBtn.addEventListener('click', () => {
            output.value = getLines().sort((a, b) => a.length - b.length || a.localeCompare(b)).join('\n');
        });
    }

    if (revBtn) {
        revBtn.addEventListener('click', () => {
            output.value = getLines().reverse().join('\n');
        });
    }

    if (uniqueBtn) {
        uniqueBtn.addEventListener('click', () => {
            output.value = [...new Set(getLines())].join('\n');
        });
    }

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            input.value = '';
            output.value = '';
            input.focus();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            input.value = '';
            output.value = '';
            input.focus();
        });
    }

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
