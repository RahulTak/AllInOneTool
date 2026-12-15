export function init() {
    const pattern = document.getElementById('regex-pattern');
    const text = document.getElementById('regex-text');
    const highlights = document.getElementById('regex-highlights');
    const groupsDiv = document.getElementById('regex-groups-val');
    const flags = document.querySelectorAll('.regex-flag');
    const clearBtn = document.getElementById('regex-clear');
    const resetBtn = document.getElementById('regex-reset');
    const copyBtn = document.getElementById('regex-copy');

    if (!pattern || !text || !highlights || !groupsDiv) return;

    let lastMatchesText = '';

    function getFlagsString() {
        let f = '';
        flags.forEach(ch => {
            if (ch.checked) f += ch.value;
        });
        return f;
    }

    function evaluate() {
        const pVal = pattern.value;
        const tVal = text.value;
        const fVal = getFlagsString();

        if (!pVal || !tVal) {
            highlights.textContent = tVal || 'Matches highlight preview...';
            groupsDiv.textContent = 'Enter expression and test text.';
            lastMatchesText = '';
            return;
        }

        try {
            const finalFlags = fVal.includes('g') ? fVal : fVal + 'g';
            const re = new RegExp(pVal, finalFlags);
            const matches = [...tVal.matchAll(re)];

            if (matches.length === 0) {
                highlights.textContent = tVal;
                groupsDiv.textContent = 'No matches found.';
                lastMatchesText = '';
                return;
            }

            let lastIdx = 0;
            const frag = document.createDocumentFragment();
            const groupsText = [];
            const matchValues = [];

            matches.forEach((match, idx) => {
                const start = match.index;
                const end = start + match[0].length;
                if (start > lastIdx) {
                    frag.appendChild(document.createTextNode(tVal.substring(lastIdx, start)));
                }
                const span = document.createElement('span');
                span.style.background = 'yellow';
                span.style.color = 'black';
                span.style.fontWeight = '700';
                span.textContent = match[0];
                frag.appendChild(span);
                lastIdx = Math.max(lastIdx, end);

                matchValues.push(match[0]);
                const groupSuffix = match.length > 1
                    ? ' (Groups: ' + match.slice(1).map(g => g === undefined ? 'undefined' : g).join(', ') + ')'
                    : '';
                groupsText.push(`Match #${idx + 1}: "${match[0]}" at index ${start}${groupSuffix}`);
            });

            if (lastIdx < tVal.length) {
                frag.appendChild(document.createTextNode(tVal.substring(lastIdx)));
            }

            highlights.textContent = '';
            highlights.appendChild(frag);
            groupsDiv.textContent = groupsText.join('\n');
            lastMatchesText = matchValues.join('\n');
        } catch (e) {
            highlights.textContent = 'Syntax Error: ' + e.message;
            groupsDiv.textContent = '-';
            lastMatchesText = '';
        }
    }

    [pattern, text].forEach(el => el.addEventListener('input', evaluate));
    flags.forEach(el => el.addEventListener('change', evaluate));

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            pattern.value = '';
            text.value = '';
            evaluate();
            pattern.focus();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            pattern.value = '[a-zA-Z]+';
            text.value = '';
            flags.forEach(ch => { ch.checked = ch.value === 'g'; });
            evaluate();
        });
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            if (!lastMatchesText) return;
            navigator.clipboard.writeText(lastMatchesText).then(() => {
                const orig = copyBtn.textContent;
                copyBtn.textContent = 'Copied!';
                setTimeout(() => { copyBtn.textContent = orig; }, 1500);
            }).catch(() => {
                alert('Failed to copy to clipboard.');
            });
        });
    }

    evaluate();
}
