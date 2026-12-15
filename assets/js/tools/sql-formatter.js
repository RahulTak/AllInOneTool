export function init() {
    const input = document.getElementById('sql-input');
    const output = document.getElementById('sql-output');
    const beautyUpper = document.getElementById('sql-beautify-upper');
    const beautyLower = document.getElementById('sql-beautify-lower');
    const mini = document.getElementById('sql-minify');
    const clearBtn = document.getElementById('sql-clear');
    const resetBtn = document.getElementById('sql-reset');
    const downloadBtn = document.getElementById('sql-download');
    const copyBtn = document.getElementById('sql-copy');

    const keywords = [
        'SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'OUTER',
        'ON', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE'
    ];

    if (!input) return;

    function formatSQL(caseType) {
        let val = input.value.replace(/\s+/g, ' ').trim();
        if (!val) {
            output.value = '';
            return;
        }

        const kw = (w) => (caseType === 'upper' ? w.toUpperCase() : w.toLowerCase());

        keywords.forEach(w => {
            const regex = new RegExp('\\b' + w + '\\b', 'gi');
            val = val.replace(regex, kw(w));
        });

        const formatted = val
            .replace(/\bSELECT\b/gi, kw('SELECT') + '\n ')
            .replace(/\bFROM\b/gi, '\n' + kw('FROM'))
            .replace(/\bWHERE\b/gi, '\n' + kw('WHERE'))
            .replace(/\bAND\b/gi, '\n  ' + kw('AND'))
            .replace(/\bOR\b/gi, '\n  ' + kw('OR'))
            .replace(/\bGROUP BY\b/gi, '\n' + kw('GROUP BY'))
            .replace(/\bORDER BY\b/gi, '\n' + kw('ORDER BY'))
            .replace(/\bHAVING\b/gi, '\n' + kw('HAVING'))
            .replace(/\bLIMIT\b/gi, '\n' + kw('LIMIT'));

        output.value = formatted;
    }

    beautyUpper.addEventListener('click', () => formatSQL('upper'));
    beautyLower.addEventListener('click', () => formatSQL('lower'));

    mini.addEventListener('click', () => {
        output.value = input.value.replace(/\s+/g, ' ').trim();
    });

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            input.value = '';
            output.value = '';
            input.focus();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            input.value = 'SELECT id, name FROM users WHERE active = 1 ORDER BY id DESC;';
            formatSQL('upper');
        });
    }

    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            if (!output.value) return;
            const blob = new Blob([output.value], { type: 'application/sql;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'formatted.sql';
            a.click();
            URL.revokeObjectURL(url);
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
