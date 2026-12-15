export function init() {
    const input = document.getElementById('js-input');
    const output = document.getElementById('js-output');
    const mini = document.getElementById('js-minify');
    const beauty = document.getElementById('js-beautify');
    const reset = document.getElementById('js-reset');
    const copy = document.getElementById('js-copy');
    const download = document.getElementById('js-download');
    const actionRow = document.getElementById('js-action-row');

    if (!input) return;

    function showResult(val) {
        output.value = val;
        actionRow.style.display = val ? 'flex' : 'none';
    }

    function isIdentChar(ch) {
        return /[a-zA-Z0-9_$]/.test(ch);
    }

    // JavaScript-aware scanner preserving string, template, and regex literals
    function tokenizeJs(code) {
        const tokens = [];
        let i = 0;
        const len = code.length;
        let lastNonWsType = 'punct';
        let lastNonWsVal = '';

        const regexAfterKeywords = new Set([
            'return', 'throw', 'case', 'delete', 'void', 'typeof', 'in', 'instanceof', 'new', 'else', 'await', 'yield'
        ]);

        function canStartRegex() {
            if (lastNonWsType === 'word' && regexAfterKeywords.has(lastNonWsVal)) return true;
            if (lastNonWsType === 'punct' && !['}', ')', ']', '++', '--'].includes(lastNonWsVal)) return true;
            return false;
        }

        while (i < len) {
            const ch = code[i];
            const next = code[i + 1];

            // Whitespace
            if (/\s/.test(ch)) {
                let start = i;
                while (i < len && /\s/.test(code[i])) i++;
                tokens.push({ type: 'ws', value: code.slice(start, i) });
                continue;
            }

            // Single-line comment
            if (ch === '/' && next === '/') {
                let start = i;
                i += 2;
                while (i < len && code[i] !== '\n') i++;
                tokens.push({ type: 'comment', value: code.slice(start, i) });
                continue;
            }

            // Multi-line comment
            if (ch === '/' && next === '*') {
                let start = i;
                i += 2;
                while (i < len && !(code[i] === '*' && code[i + 1] === '/')) i++;
                i = Math.min(len, i + 2);
                tokens.push({ type: 'comment', value: code.slice(start, i) });
                continue;
            }

            // String literal ('...' or "...")
            if (ch === '\'' || ch === '"') {
                const quote = ch;
                let start = i++;
                while (i < len) {
                    if (code[i] === '\\') { i += 2; continue; }
                    if (code[i] === quote) { i++; break; }
                    i++;
                }
                const val = code.slice(start, i);
                tokens.push({ type: 'literal', value: val });
                lastNonWsType = 'literal';
                lastNonWsVal = val;
                continue;
            }

            // Template literal (`...`)
            if (ch === '`') {
                let start = i++;
                let braceDepth = 0;
                while (i < len) {
                    if (code[i] === '\\') { i += 2; continue; }
                    if (code[i] === '$' && code[i + 1] === '{') {
                        braceDepth++;
                        i += 2;
                        continue;
                    }
                    if (braceDepth > 0) {
                        if (code[i] === '{') braceDepth++;
                        else if (code[i] === '}') braceDepth--;
                        i++;
                        continue;
                    }
                    if (code[i] === '`') { i++; break; }
                    i++;
                }
                const val = code.slice(start, i);
                tokens.push({ type: 'literal', value: val });
                lastNonWsType = 'literal';
                lastNonWsVal = val;
                continue;
            }

            // Regex literal (/.../)
            if (ch === '/' && canStartRegex()) {
                let start = i++;
                let inClass = false;
                while (i < len) {
                    if (code[i] === '\\') { i += 2; continue; }
                    if (code[i] === '[') inClass = true;
                    else if (code[i] === ']') inClass = false;
                    else if (code[i] === '/' && !inClass) { i++; break; }
                    else if (code[i] === '\n') break;
                    i++;
                }
                while (i < len && /[a-z]/i.test(code[i])) i++;
                const val = code.slice(start, i);
                tokens.push({ type: 'literal', value: val });
                lastNonWsType = 'literal';
                lastNonWsVal = val;
                continue;
            }

            // Identifier / keyword / number
            if (isIdentChar(ch)) {
                let start = i;
                while (i < len && isIdentChar(code[i])) i++;
                const val = code.slice(start, i);
                tokens.push({ type: 'word', value: val });
                lastNonWsType = 'word';
                lastNonWsVal = val;
                continue;
            }

            // Multi-char operators
            const two = code.slice(i, i + 2);
            const three = code.slice(i, i + 3);
            if (['===', '!==', '>>>', '**='].includes(three)) {
                tokens.push({ type: 'punct', value: three });
                lastNonWsType = 'punct';
                lastNonWsVal = three;
                i += 3;
                continue;
            }
            if (['==', '!=', '<=', '>=', '=>', '&&', '||', '??', '++', '--', '**', '+=', '-=', '*=', '/='].includes(two)) {
                tokens.push({ type: 'punct', value: two });
                lastNonWsType = 'punct';
                lastNonWsVal = two;
                i += 2;
                continue;
            }

            tokens.push({ type: 'punct', value: ch });
            lastNonWsType = 'punct';
            lastNonWsVal = ch;
            i++;
        }

        return tokens;
    }

    function minifyJs(code) {
        const tokens = tokenizeJs(code);
        let out = '';
        let prev = null;
        let sawNewline = false;

        for (const tok of tokens) {
            if (tok.type === 'comment') {
                continue;
            }
            if (tok.type === 'ws') {
                if (tok.value.includes('\n')) sawNewline = true;
                continue;
            }

            if (prev) {
                const prevEnd = prev.value[prev.value.length - 1];
                const currStart = tok.value[0];
                const needSpace =
                    (isIdentChar(prevEnd) && isIdentChar(currStart)) ||
                    ((prevEnd === '+' || prevEnd === '-') && prevEnd === currStart);
                if (needSpace) {
                    out += sawNewline ? '\n' : ' ';
                }
            }

            out += tok.value;
            prev = tok;
            sawNewline = false;
        }
        return out.trim();
    }

    function beautifyJs(code) {
        const tokens = tokenizeJs(code).filter(t => t.type !== 'ws');
        let out = '';
        let indent = 0;
        let parenDepth = 0;
        let atLineStart = true;

        function pushNewline() {
            out = out.replace(/[ \t]+$/, '') + '\n' + '  '.repeat(Math.max(0, indent));
            atLineStart = true;
        }

        for (let i = 0; i < tokens.length; i++) {
            const tok = tokens[i];
            const prev = tokens[i - 1];
            const next = tokens[i + 1];

            if (tok.type === 'comment') {
                if (!atLineStart) out += ' ';
                out += tok.value;
                pushNewline();
                continue;
            }

            if (tok.value === '(') parenDepth++;
            else if (tok.value === ')') parenDepth = Math.max(0, parenDepth - 1);

            if (tok.value === '}') {
                indent = Math.max(0, indent - 1);
                if (!atLineStart) pushNewline();
                else out = out.replace(/[ \t]+$/, '') + '  '.repeat(indent);
                out += '}';
                atLineStart = false;
                if (next && next.value !== ';' && next.value !== ',' && next.value !== ')' && next.value !== 'else') {
                    pushNewline();
                } else if (next && next.value === 'else') {
                    out += ' ';
                }
                continue;
            }

            if (tok.value === '{') {
                if (!atLineStart && !out.endsWith(' ')) out += ' ';
                out += '{';
                indent++;
                if (next && next.value !== '}') {
                    pushNewline();
                } else {
                    atLineStart = false;
                }
                continue;
            }

            if (tok.value === ';') {
                out += ';';
                atLineStart = false;
                if (parenDepth === 0 && next && next.value !== '}') {
                    pushNewline();
                } else if (parenDepth > 0) {
                    out += ' ';
                }
                continue;
            }

            if (tok.value === ',') {
                out += ', ';
                atLineStart = false;
                continue;
            }

            const binaryOps = new Set(['=', '==', '===', '!=', '!==', '=>', '+', '-', '*', '/', '<', '>', '<=', '>=', '&&', '||', '??', '+=', '-=']);
            if (tok.type === 'punct' && binaryOps.has(tok.value)) {
                if (!atLineStart && !out.endsWith(' ')) out += ' ';
                out += tok.value + ' ';
                atLineStart = false;
                continue;
            }

            if (prev && !atLineStart && !out.endsWith(' ') && !out.endsWith('(') && !out.endsWith('.') &&
                tok.type === 'word' && (prev.type === 'word' || prev.value === ')')) {
                out += ' ';
            } else if (prev && !atLineStart && !out.endsWith(' ') && prev.type === 'word' && tok.value === '(' &&
                ['if', 'for', 'while', 'switch', 'catch'].includes(prev.value)) {
                out += ' ';
            }

            out += tok.value;
            atLineStart = false;
        }

        return out.trim();
    }

    mini.addEventListener('click', () => {
        if (!input.value.trim()) {
            showResult('');
            return;
        }
        showResult(minifyJs(input.value));
    });

    beauty.addEventListener('click', () => {
        if (!input.value.trim()) {
            showResult('');
            return;
        }
        showResult(beautifyJs(input.value));
    });

    reset.addEventListener('click', () => {
        input.value = '';
        output.value = '';
        actionRow.style.display = 'none';
    });

    copy.addEventListener('click', () => {
        if (!output.value) return;
        navigator.clipboard.writeText(output.value).then(() => alert('Copied JS to clipboard!')).catch(() => alert('Failed to copy to clipboard.'));
    });

    download.addEventListener('click', () => {
        if (!output.value) return;
        const isMin = output.value.length < input.value.length;
        const filename = isMin ? 'minified.js' : 'beautified.js';
        const blob = new Blob([output.value], { type: 'application/javascript;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    });
}
