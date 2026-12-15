export function init() {
    const input = document.getElementById('text-input');
    const output = document.getElementById('text-output');
    const errBox = document.getElementById('jtx-error');
    const processBtn = document.getElementById('process-text');
    const clearBtn = document.getElementById('clear-text');
    const resetBtn = document.getElementById('reset-text');
    const downloadBtn = document.getElementById('download-text');
    const copyBtn = document.getElementById('copy-text');

    if (!input || !output) return;

    const SAMPLE_JSON = JSON.stringify({
        user: {
            '@attributes': { id: '101', active: 'true' },
            name: 'Alice & Bob',
            role: 'Admin'
        },
        items: [1, 2, 'three']
    }, null, 2);

    function escapeXml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    }

    function sanitizeTagName(name) {
        let tag = String(name).replace(/[^a-zA-Z0-9_.-]/g, '_');
        if (!/^[a-zA-Z_]/.test(tag)) tag = 'item_' + tag;
        return tag;
    }

    function valueToXml(tagName, val, indent) {
        const pad = '  '.repeat(indent);
        const tag = sanitizeTagName(tagName);

        if (Array.isArray(val)) {
            return val.map(item => valueToXml(tag, item, indent)).join('\n');
        }

        if (val === null) {
            return `${pad}<${tag} nil="true" />`;
        }

        if (typeof val !== 'object') {
            return `${pad}<${tag}>${escapeXml(val)}</${tag}>`;
        }

        const attrsObj = val['@attributes'] && typeof val['@attributes'] === 'object' ? val['@attributes'] : null;
        const attrStr = attrsObj
            ? Object.entries(attrsObj).map(([k, v]) => ` ${sanitizeTagName(k)}="${escapeXml(v)}"`).join('')
            : '';

        const childKeys = Object.keys(val).filter(k => k !== '@attributes' && k !== '#text');
        const hasText = Object.prototype.hasOwnProperty.call(val, '#text') && val['#text'] !== null && val['#text'] !== undefined;

        if (childKeys.length === 0 && !hasText) {
            return `${pad}<${tag}${attrStr} />`;
        }

        if (childKeys.length === 0 && hasText) {
            return `${pad}<${tag}${attrStr}>${escapeXml(val['#text'])}</${tag}>`;
        }

        const children = [];
        if (hasText) {
            children.push(`${'  '.repeat(indent + 1)}${escapeXml(val['#text'])}`);
        }
        for (const k of childKeys) {
            children.push(valueToXml(k, val[k], indent + 1));
        }

        return `${pad}<${tag}${attrStr}>\n${children.join('\n')}\n${pad}</${tag}>`;
    }

    function showError(msg) {
        if (errBox) {
            errBox.textContent = msg;
            errBox.style.display = 'block';
        }
        output.value = '';
    }

    function clearError() {
        if (errBox) {
            errBox.style.display = 'none';
            errBox.textContent = '';
        }
    }

    function convert() {
        clearError();
        const raw = input.value.trim();
        if (!raw) {
            showError('Please enter valid JSON to convert to XML.');
            return;
        }

        try {
            const parsed = JSON.parse(raw);
            let xmlBody;
            if (parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)) {
                const keys = Object.keys(parsed);
                if (keys.length === 1) {
                    xmlBody = valueToXml(keys[0], parsed[keys[0]], 0);
                } else {
                    xmlBody = valueToXml('root', parsed, 0);
                }
            } else {
                xmlBody = valueToXml('root', parsed, 0);
            }
            output.value = '<?xml version="1.0" encoding="UTF-8"?>\n' + xmlBody;
        } catch (err) {
            showError('Invalid JSON: ' + err.message);
        }
    }

    if (processBtn) processBtn.addEventListener('click', convert);

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            input.value = '';
            output.value = '';
            clearError();
            input.focus();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            input.value = SAMPLE_JSON;
            convert();
        });
    }

    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            if (!output.value) return;
            const blob = new Blob([output.value], { type: 'application/xml' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'converted.xml';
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

    input.value = SAMPLE_JSON;
    convert();
}
