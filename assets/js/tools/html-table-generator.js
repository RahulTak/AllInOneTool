export function init() {
    const rowsInput = document.getElementById('tbl-rows');
    const colsInput = document.getElementById('tbl-cols');
    const alignSel = document.getElementById('tbl-align');
    const headerCheck = document.getElementById('tbl-header');
    const borderWidth = document.getElementById('tbl-border-width');
    const borderColor = document.getElementById('tbl-border-color');
    const cellPadding = document.getElementById('tbl-padding');
    const cellSpacing = document.getElementById('tbl-spacing');

    const preview = document.getElementById('tbl-preview-container');
    const output = document.getElementById('tbl-code-output');

    const reset = document.getElementById('tbl-btn-reset');
    const copy = document.getElementById('tbl-btn-copy');
    const download = document.getElementById('tbl-btn-download');

    if (!rowsInput) return;

    let cellValues = {};

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function getCellText(key, fallback) {
        return Object.prototype.hasOwnProperty.call(cellValues, key) ? cellValues[key] : fallback;
    }

    function getTableConfig() {
        const r = Math.min(100, Math.max(1, parseInt(rowsInput.value, 10) || 3));
        const c = Math.min(100, Math.max(1, parseInt(colsInput.value, 10) || 3));
        const align = alignSel.value;
        const hasHeader = headerCheck.checked;
        const border = Math.max(0, parseInt(borderWidth.value, 10) || 0);
        const color = borderColor.value;
        const padding = Math.max(0, parseInt(cellPadding.value, 10) || 0);
        const spacing = Math.max(0, parseInt(cellSpacing.value, 10) || 0);
        return { r, c, align, hasHeader, border, color, padding, spacing };
    }

    function buildHtmlCode(cfg) {
        const { r, c, align, hasHeader, border, color, padding, spacing } = cfg;
        const styleAttr = border > 0
            ? ` style="border: ${border}px solid ${color}; border-collapse: ${spacing === 0 ? 'collapse' : 'separate'};"`
            : ` style="border: none; border-collapse: ${spacing === 0 ? 'collapse' : 'separate'};"`;

        let html = `<table${styleAttr} border="${border}" cellpadding="${padding}" cellspacing="${spacing}">\n`;

        const makeCellStyle = () => {
            let s = ` style="border: ${border}px solid ${color}; padding: ${padding}px;`;
            if (align !== 'none') s += ` text-align: ${align};`;
            return s + '"';
        };
        const cellStyle = makeCellStyle();

        if (hasHeader) {
            html += '  <thead>\n    <tr>\n';
            for (let j = 0; j < c; j++) {
                const text = getCellText(`h-${j}`, `Header ${j + 1}`);
                html += `      <th${cellStyle}>${escapeHtml(text)}</th>\n`;
            }
            html += '    </tr>\n  </thead>\n';
        }

        html += '  <tbody>\n';
        for (let i = 0; i < r; i++) {
            html += '    <tr>\n';
            for (let j = 0; j < c; j++) {
                const text = getCellText(`r-${i}-${j}`, `Cell ${i + 1}-${j + 1}`);
                html += `      <td${cellStyle}>${escapeHtml(text)}</td>\n`;
            }
            html += '    </tr>\n';
        }
        html += '  </tbody>\n</table>';
        return html;
    }

    function renderPreview(cfg) {
        const { r, c, align, hasHeader, border, color, padding, spacing } = cfg;
        preview.textContent = '';

        const table = document.createElement('table');
        table.style.border = border > 0 ? `${border}px solid ${color}` : 'none';
        table.style.borderCollapse = spacing === 0 ? 'collapse' : 'separate';
        table.style.borderSpacing = `${spacing}px`;

        function styleCell(el) {
            el.style.border = border > 0 ? `${border}px solid ${color}` : 'none';
            el.style.padding = `${padding}px`;
            if (align !== 'none') el.style.textAlign = align;
            el.setAttribute('contenteditable', 'true');
            el.style.minWidth = '60px';
        }

        if (hasHeader) {
            const thead = document.createElement('thead');
            const tr = document.createElement('tr');
            for (let j = 0; j < c; j++) {
                const th = document.createElement('th');
                const key = `h-${j}`;
                th.dataset.cellKey = key;
                th.textContent = getCellText(key, `Header ${j + 1}`);
                styleCell(th);
                th.addEventListener('input', () => {
                    cellValues[key] = th.textContent;
                    output.value = buildHtmlCode(getTableConfig());
                });
                tr.appendChild(th);
            }
            thead.appendChild(tr);
            table.appendChild(thead);
        }

        const tbody = document.createElement('tbody');
        for (let i = 0; i < r; i++) {
            const tr = document.createElement('tr');
            for (let j = 0; j < c; j++) {
                const td = document.createElement('td');
                const key = `r-${i}-${j}`;
                td.dataset.cellKey = key;
                td.textContent = getCellText(key, `Cell ${i + 1}-${j + 1}`);
                styleCell(td);
                td.addEventListener('input', () => {
                    cellValues[key] = td.textContent;
                    output.value = buildHtmlCode(getTableConfig());
                });
                tr.appendChild(td);
            }
            tbody.appendChild(tr);
        }
        table.appendChild(tbody);
        preview.appendChild(table);
    }

    function render() {
        const cfg = getTableConfig();
        output.value = buildHtmlCode(cfg);
        renderPreview(cfg);
    }

    [rowsInput, colsInput, alignSel, borderWidth, cellPadding, cellSpacing].forEach(el => el.addEventListener('input', render));
    [headerCheck, borderColor].forEach(el => el.addEventListener('change', render));

    reset.addEventListener('click', () => {
        cellValues = {};
        rowsInput.value = '3';
        colsInput.value = '3';
        alignSel.value = 'center';
        headerCheck.checked = true;
        borderWidth.value = '1';
        borderColor.value = '#cccccc';
        cellPadding.value = '8';
        cellSpacing.value = '0';
        render();
    });

    copy.addEventListener('click', () => {
        if (!output.value) return;
        navigator.clipboard.writeText(output.value).then(() => alert('HTML Table Code copied!')).catch(() => alert('Failed to copy to clipboard.'));
    });

    download.addEventListener('click', () => {
        if (!output.value) return;
        const blob = new Blob([output.value], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'table.html';
        a.click();
        URL.revokeObjectURL(url);
    });

    render();
}
