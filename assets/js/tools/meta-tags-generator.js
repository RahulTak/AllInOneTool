export function init() {
    const title = document.getElementById('meta-title');
    const desc = document.getElementById('meta-desc');
    const keywords = document.getElementById('meta-keywords');
    const author = document.getElementById('meta-author');
    const canonical = document.getElementById('meta-canonical');
    const robots = document.getElementById('meta-robots');
    const output = document.getElementById('meta-output-code');
    const clearBtn = document.getElementById('meta-clear');
    const resetBtn = document.getElementById('meta-reset');
    const copy = document.getElementById('meta-copy');

    if (!title) return;

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function render() {
        const t = title.value.trim();
        const d = desc.value.trim();
        const k = keywords.value.trim();
        const a = author.value.trim();
        const c = canonical.value.trim();
        const r = robots.value.trim();

        const primaryLines = [];
        if (t) {
            primaryLines.push(`<title>${escapeHtml(t)}</title>`);
            primaryLines.push(`<meta name="title" content="${escapeHtml(t)}">`);
        }
        if (d) primaryLines.push(`<meta name="description" content="${escapeHtml(d)}">`);
        if (k) primaryLines.push(`<meta name="keywords" content="${escapeHtml(k)}">`);
        if (a) primaryLines.push(`<meta name="author" content="${escapeHtml(a)}">`);
        if (c) primaryLines.push(`<link rel="canonical" href="${escapeHtml(c)}">`);
        if (r && (t || d || k || a || c)) {
            primaryLines.push(`<meta name="robots" content="${escapeHtml(r)}">`);
        }

        const ogLines = [];
        if (t || d || c) {
            ogLines.push('<meta property="og:type" content="website">');
            if (c) ogLines.push(`<meta property="og:url" content="${escapeHtml(c)}">`);
            if (t) ogLines.push(`<meta property="og:title" content="${escapeHtml(t)}">`);
            if (d) ogLines.push(`<meta property="og:description" content="${escapeHtml(d)}">`);
        }

        const twLines = [];
        if (t || d || c) {
            twLines.push('<meta property="twitter:card" content="summary_large_image">');
            if (c) twLines.push(`<meta property="twitter:url" content="${escapeHtml(c)}">`);
            if (t) twLines.push(`<meta property="twitter:title" content="${escapeHtml(t)}">`);
            if (d) twLines.push(`<meta property="twitter:description" content="${escapeHtml(d)}">`);
        }

        const sections = [];
        if (primaryLines.length > 0) sections.push('<!-- Primary Meta Tags -->\n' + primaryLines.join('\n'));
        if (ogLines.length > 0) sections.push('<!-- Open Graph / Facebook -->\n' + ogLines.join('\n'));
        if (twLines.length > 0) sections.push('<!-- Twitter -->\n' + twLines.join('\n'));

        output.value = sections.join('\n\n');
    }

    [title, desc, keywords, author, canonical].forEach(el => el.addEventListener('input', render));
    robots.addEventListener('change', render);

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            title.value = '';
            desc.value = '';
            keywords.value = '';
            author.value = '';
            canonical.value = '';
            render();
            title.focus();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            title.value = 'My Web Platform';
            desc.value = 'Free online utilities.';
            keywords.value = 'tools, converter, developer';
            author.value = 'Platform Team';
            canonical.value = 'https://example.com';
            robots.value = 'index, follow';
            render();
        });
    }

    copy.addEventListener('click', () => {
        if (!output.value) return;
        navigator.clipboard.writeText(output.value).then(() => {
            alert('Meta tags copied!');
        }).catch(() => {
            alert('Failed to copy to clipboard.');
        });
    });

    render();
}
