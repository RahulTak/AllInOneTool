export function init() {
    const input = document.getElementById('text-input');
    const output = document.getElementById('text-output');
    const clearBtn = document.getElementById('clear-text');
    const copyBtn = document.getElementById('copy-text');
    const caseBtns = document.querySelectorAll('[data-case]');

    if (!input) return;

    caseBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const format = btn.getAttribute('data-case');
            const val = input.value;
            output.textContent = convertCase(val, format);
        });
    });

    clearBtn.addEventListener('click', () => {
        input.value = '';
        output.textContent = '';
    });

    copyBtn.addEventListener('click', () => {
        const text = output.textContent || '';
        if (!text) return;
        navigator.clipboard.writeText(text).then(() => {
            alert('Copied!');
        }).catch(() => {
            alert('Failed to copy to clipboard.');
        });
    });

    function convertCase(str, format) {
        if (!str) return '';
        switch(format) {
            case 'upper': return str.toUpperCase();
            case 'lower': return str.toLowerCase();
            case 'title':
                return str.toLowerCase().replace(/(^|[\s_-]+)([^\s_-])/gu, (m, sep, ch) => sep + ch.toUpperCase());
            case 'sentence':
                return str.toLowerCase().replace(/(^\s*|([.!?]\s+|\n+))([^\s])/gu, (m, prefix, _p2, ch) => prefix + ch.toUpperCase());
            case 'camel': {
                const words = str.trim().split(/[\s_-]+/).filter(Boolean);
                return words.map((w, i) => {
                    const chars = Array.from(w.toLowerCase());
                    if (chars.length === 0) return '';
                    return i === 0 ? chars.join('') : chars[0].toUpperCase() + chars.slice(1).join('');
                }).join('');
            }
            case 'snake':
                return str.trim().toLowerCase().replace(/[\s_-]+/g, '_').replace(/^_+|_+$/g, '');
            case 'kebab':
                return str.trim().toLowerCase().replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');
            case 'constant':
                return str.trim().toUpperCase().replace(/[\s_-]+/g, '_').replace(/^_+|_+$/g, '');
            default: return str;
        }
    }
}
