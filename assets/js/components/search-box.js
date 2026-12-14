function filterTools(toolsSummary, rawQuery) {
    const query = rawQuery.trim().toLowerCase();
    if (!query) return [];
    return toolsSummary.filter(tool => {
        return (tool.name && tool.name.toLowerCase().includes(query)) ||
               (tool.category && tool.category.toLowerCase().includes(query)) ||
               (tool.categoryName && tool.categoryName.toLowerCase().includes(query)) ||
               (tool.keywords && tool.keywords.some(k => k.toLowerCase().includes(query))) ||
               (tool.description && tool.description.toLowerCase().includes(query));
    });
}

function escapeHtml(str = '') {
    return String(str).replace(/[&<>"']/g, ch => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[ch]));
}

export function initSearch(inputElement, suggestionsElement, toolsSummary = [], pathPrefix = '') {
    if (!inputElement || !suggestionsElement) return;

    let activeIdx = -1;

    inputElement.addEventListener('input', () => {
        activeIdx = -1;
        const query = inputElement.value.trim();
        if (!query) {
            suggestionsElement.style.display = 'none';
            suggestionsElement.innerHTML = '';
            return;
        }

        // Search matching tools
        const matches = filterTools(toolsSummary, query).slice(0, 8); // Limit to 8 suggestions

        if (matches.length === 0) {
            suggestionsElement.innerHTML = `
                <div class="search-suggestion-item" style="cursor: default;">
                    <div class="search-suggestion-info">
                        <span class="search-suggestion-name">No tools found</span>
                    </div>
                </div>
            `;
            suggestionsElement.style.display = 'block';
            return;
        }

        suggestionsElement.innerHTML = matches.map(tool => `
            <div class="search-suggestion-item" data-slug="${tool.slug}">
                <div class="search-suggestion-icon">${tool.icon || '⚡'}</div>
                <div class="search-suggestion-info">
                    <span class="search-suggestion-name">${escapeHtml(tool.name)}</span>
                    <span class="search-suggestion-cat">${escapeHtml((tool.categoryName || tool.category).toUpperCase())}</span>
                </div>
            </div>
        `).join('');

        suggestionsElement.style.display = 'block';

        // Add click events to suggestion items
        suggestionsElement.querySelectorAll('.search-suggestion-item').forEach(item => {
            const slug = item.getAttribute('data-slug');
            if (!slug) return;
            item.addEventListener('click', () => {
                window.location.href = `${pathPrefix}tools/${slug}.html`;
            });
        });
    });

    // Close search suggestions on click outside
    document.addEventListener('click', (e) => {
        if (!inputElement.contains(e.target) && !suggestionsElement.contains(e.target)) {
            suggestionsElement.style.display = 'none';
        }
    });

    // Support keyboard selection (Arrow keys + Enter)
    inputElement.addEventListener('keydown', (e) => {
        const items = suggestionsElement.querySelectorAll('.search-suggestion-item[data-slug]');
        if (suggestionsElement.style.display !== 'block' || items.length === 0) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            activeIdx = (activeIdx + 1) % items.length;
            highlightItem(items, activeIdx);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            activeIdx = (activeIdx - 1 + items.length) % items.length;
            highlightItem(items, activeIdx);
        } else if (e.key === 'Enter') {
            if (activeIdx >= 0 && activeIdx < items.length) {
                e.preventDefault();
                items[activeIdx].click();
            }
        }
    });

    function highlightItem(items, index) {
        items.forEach((item, idx) => {
            if (idx === index) {
                item.style.backgroundColor = 'var(--bg-tertiary)';
            } else {
                item.style.backgroundColor = '';
            }
        });
    }
}

export function initGlobalSearch(triggerBtn, toolsSummary = [], pathPrefix = '') {
    if (!triggerBtn || document.getElementById('global-search-modal')) return;

    const modal = document.createElement('div');
    modal.id = 'global-search-modal';
    modal.className = 'global-search-overlay';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Search Tools');
    modal.innerHTML = `
        <div class="global-search-dialog">
            <div class="global-search-header">
                <div class="global-search-input-wrap">
                    <svg class="global-search-icon" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
                    </svg>
                    <input type="text" id="global-search-input" class="global-search-input" placeholder="Search ${toolsSummary.length || 170}+ tools by name, category, or keyword..." autocomplete="off" aria-label="Search tools">
                </div>
                <button type="button" class="btn btn-icon global-search-close-btn" id="global-search-close-btn" aria-label="Close Search">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width: 18px; height: 18px;">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
            <div class="global-search-results" id="global-search-results" role="listbox"></div>
        </div>
    `;
    document.body.appendChild(modal);

    const input = document.getElementById('global-search-input');
    const closeBtn = document.getElementById('global-search-close-btn');
    const resultsEl = document.getElementById('global-search-results');

    let activeIdx = -1;

    const renderEmptyState = () => {
        activeIdx = -1;
        resultsEl.innerHTML = `
            <div class="global-search-state">
                <p class="global-search-state-title">Search across all ${toolsSummary.length || 170} UtilnexPro tools</p>
                <p class="global-search-state-subtitle">Try keywords like <strong>image</strong>, <strong>pdf</strong>, <strong>calculator</strong>, <strong>json</strong>, or <strong>password</strong>.</p>
            </div>
        `;
    };

    const renderResults = (query) => {
        activeIdx = -1;
        const trimmed = query.trim();
        if (!trimmed) {
            renderEmptyState();
            return;
        }

        const matches = filterTools(toolsSummary, trimmed).slice(0, 20);
        if (matches.length === 0) {
            resultsEl.innerHTML = `
                <div class="global-search-state">
                    <p class="global-search-state-title">No tools found for "${escapeHtml(trimmed)}"</p>
                    <p class="global-search-state-subtitle">Try a different tool name, category, or keyword.</p>
                </div>
            `;
            return;
        }

        resultsEl.innerHTML = matches.map((tool, idx) => `
            <a href="${pathPrefix}tools/${tool.slug}.html" class="global-search-item" role="option" aria-selected="false" data-index="${idx}">
                <div class="search-suggestion-icon">${tool.icon || '⚡'}</div>
                <div class="global-search-item-body">
                    <div class="global-search-item-top">
                        <span class="search-suggestion-name">${escapeHtml(tool.name)}</span>
                        <span class="search-suggestion-cat">${escapeHtml(tool.categoryName || tool.category)}</span>
                    </div>
                    ${tool.description ? `<p class="global-search-item-desc">${escapeHtml(tool.description)}</p>` : ''}
                </div>
            </a>
        `).join('');

        resultsEl.querySelectorAll('.global-search-item').forEach(link => {
            link.addEventListener('click', closeModal);
        });
    };

    const updateHighlight = (items) => {
        items.forEach((item, idx) => {
            const isActive = idx === activeIdx;
            item.classList.toggle('active', isActive);
            item.setAttribute('aria-selected', isActive ? 'true' : 'false');
            if (isActive) {
                item.scrollIntoView({ block: 'nearest' });
            }
        });
    };

    const openModal = () => {
        modal.classList.add('open');
        if (!input.value.trim()) {
            renderEmptyState();
        }
        setTimeout(() => input.focus(), 10);
    };

    const closeModal = () => {
        modal.classList.remove('open');
        activeIdx = -1;
    };

    triggerBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openModal();
    });

    closeBtn.addEventListener('click', () => {
        closeModal();
        triggerBtn.focus();
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    input.addEventListener('input', () => {
        renderResults(input.value);
    });

    input.addEventListener('keydown', (e) => {
        const items = resultsEl.querySelectorAll('.global-search-item');
        if (e.key === 'Escape') {
            e.preventDefault();
            closeModal();
            triggerBtn.focus();
            return;
        }
        if (items.length === 0) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            activeIdx = (activeIdx + 1) % items.length;
            updateHighlight(items);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            activeIdx = (activeIdx - 1 + items.length) % items.length;
            updateHighlight(items);
        } else if (e.key === 'Enter' && activeIdx >= 0 && activeIdx < items.length) {
            e.preventDefault();
            items[activeIdx].click();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (modal.classList.contains('open')) {
            if (e.key === 'Escape') {
                e.preventDefault();
                closeModal();
                triggerBtn.focus();
            }
            return;
        }

        const target = e.target;
        const isEditable = target && (
            target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable
        );

        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            openModal();
        } else if (!isEditable && e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
            e.preventDefault();
            openModal();
        }
    });
}
