export function init() {
    const input = document.getElementById('text-input');
    const output = document.getElementById('text-output');
    const errBox = document.getElementById('xtj-error');
    const processBtn = document.getElementById('process-text');
    const clearBtn = document.getElementById('clear-text');
    const resetBtn = document.getElementById('reset-text');
    const downloadBtn = document.getElementById('download-text');
    const copyBtn = document.getElementById('copy-text');

    if (!input || !output) return;

    const SAMPLE_XML = `<root>
  <user id="101" active="true">
    <name>Alice &amp; Bob</name>
    <role>Admin</role>
  </user>
  <items>1</items>
  <items>2</items>
</root>`;

    function parseScalar(text) {
        if (text === 'true') return true;
        if (text === 'false') return false;
        if (text !== '' && !Number.isNaN(Number(text)) && /^-?\d+(\.\d+)?$/.test(text)) {
            return Number(text);
        }
        return text;
    }

    function xmlNodeToJson(node) {
        if (node.getAttribute && node.getAttribute('nil') === 'true' && node.children.length === 0 && !node.textContent.trim()) {
            return null;
        }

        const obj = {};
        if (node.attributes && node.attributes.length > 0) {
            const attrs = {};
            for (const attr of node.attributes) {
                if (attr.name !== 'nil') {
                    attrs[attr.name] = attr.value;
                }
            }
            if (Object.keys(attrs).length > 0) {
                obj['@attributes'] = attrs;
            }
        }

        const elementChildren = Array.from(node.children || []);
        let textContent = '';
        for (const child of node.childNodes) {
            if (child.nodeType === Node.TEXT_NODE || child.nodeType === Node.CDATA_SECTION_NODE) {
                textContent += child.nodeValue;
            }
        }
        const trimmedText = textContent.trim();

        if (elementChildren.length === 0) {
            if (Object.keys(obj).length === 0) {
                return trimmedText === '' ? '' : parseScalar(trimmedText);
            }
            if (trimmedText !== '') {
                obj['#text'] = parseScalar(trimmedText);
            }
            return obj;
        }

        if (trimmedText !== '') {
            obj['#text'] = parseScalar(trimmedText);
        }

        for (const child of elementChildren) {
            const key = child.tagName;
            const val = xmlNodeToJson(child);
            if (Object.prototype.hasOwnProperty.call(obj, key)) {
                if (!Array.isArray(obj[key])) {
                    obj[key] = [obj[key]];
                }
                obj[key].push(val);
            } else {
                obj[key] = val;
            }
        }

        return obj;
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
            showError('Please enter valid XML to convert to JSON.');
            return;
        }

        const parser = new DOMParser();
        const doc = parser.parseFromString(raw, 'application/xml');
        const parseErr = doc.querySelector('parsererror');
        if (parseErr) {
            showError('Malformed XML: ' + (parseErr.textContent || 'Unable to parse XML.').split('\n')[0]);
            return;
        }

        const root = doc.documentElement;
        const result = { [root.tagName]: xmlNodeToJson(root) };
        output.value = JSON.stringify(result, null, 2);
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
            input.value = SAMPLE_XML;
            convert();
        });
    }

    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            if (!output.value) return;
            const blob = new Blob([output.value], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'converted.json';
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

    input.value = SAMPLE_XML;
    convert();
}
