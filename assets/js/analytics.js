const GA4_MEASUREMENT_ID = 'G-350HNGXEYC';
const ALLOWED_PRODUCTION_HOSTS = new Set(['utilnexpro.com', 'www.utilnexpro.com']);

/**
 * Initializes Google Analytics 4 once per page load on production hostnames only.
 */
export function initAnalytics() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const hostname = (window.location && window.location.hostname || '').toLowerCase();
    if (!ALLOWED_PRODUCTION_HOSTS.has(hostname)) return;
    if (window.__utilnexGa4Initialized) return;
    window.__utilnexGa4Initialized = true;

    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') {
        window.gtag = function gtag() {
            window.dataLayer.push(arguments);
        };
    }

    if (!document.querySelector(`script[src*="googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}"]`)) {
        const script = document.createElement('script');
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`;
        document.head.appendChild(script);
    }

    window.gtag('js', new Date());
    window.gtag('config', GA4_MEASUREMENT_ID, {
        page_location: window.location.origin + window.location.pathname,
        page_path: window.location.pathname
    });
}
