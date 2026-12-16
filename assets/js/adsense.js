import { ADS_CONFIG } from './constants/adsense.js';

/**
 * Initializes the official Google AdSense loader once per page and wires
 * any configured manual ad-unit slots without enabling Auto Ads.
 */
export function initAdSense() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (!ADS_CONFIG || !ADS_CONFIG.enabled) return;

    const pubId = ADS_CONFIG.publisherId;
    if (!/^ca-pub-\d{16}$/.test(pubId)) return;

    if (window.__utilnexAdSenseInitialized) return;
    window.__utilnexAdSenseInitialized = true;

    const loaderSrc = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${pubId}`;
    if (!document.querySelector('script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]')) {
        const script = document.createElement('script');
        script.async = true;
        script.src = loaderSrc;
        script.crossOrigin = 'anonymous';
        document.head.appendChild(script);
    }

    const placements = Array.isArray(ADS_CONFIG.placements) ? ADS_CONFIG.placements : [];
    placements.forEach(({ selector, slotKey, format }) => {
        const container = document.querySelector(selector);
        if (!container) return;

        const slotId = ADS_CONFIG.slots && ADS_CONFIG.slots[slotKey]
            ? String(ADS_CONFIG.slots[slotKey]).trim()
            : '';

        // Only mount <ins class="adsbygoogle"> when a real numeric ad-unit slot ID is configured.
        if (!/^\d{6,}$/.test(slotId)) {
            return;
        }

        if (container.querySelector('ins.adsbygoogle')) return;

        container.innerHTML = '';
        container.classList.add('ad-box--mounted');
        const ins = document.createElement('ins');
        ins.className = 'adsbygoogle';
        ins.style.display = 'block';
        ins.style.width = '100%';
        ins.setAttribute('data-ad-client', pubId);
        ins.setAttribute('data-ad-slot', slotId);
        ins.setAttribute('data-ad-format', format || 'auto');
        ins.setAttribute('data-full-width-responsive', 'false');
        container.appendChild(ins);

        try {
            (window.adsbygoogle = window.adsbygoogle || []).push({});
        } catch (e) {
            console.warn('AdSense slot push skipped:', e);
        }
    });
}
