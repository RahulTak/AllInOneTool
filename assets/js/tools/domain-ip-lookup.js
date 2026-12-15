export function init() {
    const input = document.getElementById('dom-input');
    const checkBtn = document.getElementById('dom-btn-check');
    const resetBtn = document.getElementById('dom-btn-reset');
    const results = document.getElementById('dom-results');
    const container = document.getElementById('dom-details-container');

    if (!checkBtn) return;

    let errBox = document.getElementById('dom-error');
    if (!errBox && results && results.parentNode) {
        errBox = document.createElement('div');
        errBox.id = 'dom-error';
        errBox.className = 'status-msg error';
        errBox.style.display = 'none';
        errBox.style.marginTop = '1rem';
        results.parentNode.insertBefore(errBox, results);
    }

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function renderRow(label, value, isSuccess = true, copyable = false) {
        const color = isSuccess ? 'var(--text-primary)' : 'var(--error-color)';
        const copyBtnHtml = copyable
            ? `<button type="button" class="btn btn-secondary btn-sm dom-copy-cmd" data-cmd="${escapeHtml(value)}" style="padding:0.2rem 0.5rem; font-size:0.75rem; justify-self:end;">Copy</button>`
            : '<span></span>';
        return `
            <div style="display:grid; grid-template-columns:2fr 4fr auto; gap:0.75rem; padding:0.4rem 0; border-bottom:1px solid var(--border-color); font-size:0.9rem; align-items:center;">
                <strong style="color:var(--text-secondary);">${escapeHtml(label)}</strong>
                <span style="font-family:var(--font-mono); color:${color}; word-break:break-all;">${escapeHtml(value)}</span>
                ${copyBtnHtml}
            </div>
        `;
    }

    checkBtn.addEventListener('click', () => {
        if (errBox) {
            errBox.style.display = 'none';
            errBox.textContent = '';
        }

        const val = input.value.trim().toLowerCase();
        if (!val) {
            if (errBox) {
                errBox.textContent = 'Please enter a domain name (e.g. example.com).';
                errBox.style.display = 'block';
            }
            container.innerHTML = '';
            results.style.display = 'none';
            return;
        }

        const domainRegex = /^([a-z0-9]+(-[a-z0-9]+)*\.)+[a-z]{2,}$/;
        const isValid = domainRegex.test(val);

        let html = '';
        html += renderRow('Entered Domain', val);
        html += renderRow('Syntax Validation', isValid ? '✅ Valid Domain Format' : '❌ Invalid Domain Name Format', isValid);

        if (isValid) {
            const parts = val.split('.');
            const tld = parts[parts.length - 1];
            const domainName = parts[parts.length - 2];

            html += renderRow('Primary TLD', '.' + tld);
            html += renderRow('Root Domain', domainName + '.' + tld);
            html += renderRow('CLI Query Suggestion', 'dig ' + val + ' ANY', true, true);
            html += renderRow('NSLookup Query Suggestion', 'nslookup -type=any ' + val, true, true);
        }

        container.innerHTML = html;
        container.querySelectorAll('.dom-copy-cmd').forEach(btn => {
            btn.addEventListener('click', () => {
                const cmd = btn.getAttribute('data-cmd') || '';
                if (!cmd) return;
                navigator.clipboard.writeText(cmd).then(() => {
                    const orig = btn.textContent;
                    btn.textContent = 'Copied!';
                    setTimeout(() => { btn.textContent = orig; }, 1500);
                }).catch(() => {
                    alert('Failed to copy to clipboard.');
                });
            });
        });
        results.style.display = 'block';
    });

    resetBtn.addEventListener('click', () => {
        input.value = '';
        container.innerHTML = '';
        results.style.display = 'none';
        if (errBox) {
            errBox.style.display = 'none';
            errBox.textContent = '';
        }
    });
}
