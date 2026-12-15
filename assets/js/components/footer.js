import { SITE_CONFIG } from '../constants/site.js';
import { CATEGORIES } from '../data/categories.js';

export function renderFooter(activePath = '/', pathPrefix = '') {
    // Take top 4 categories for footer
    const footerCats = CATEGORIES.slice(0, 4);

    return `
    <footer class="site-footer">
        <div class="container">
            <div class="footer-grid">
                <!-- Branding Column -->
                <div class="footer-brand">
                    <a href="${pathPrefix}index.html" class="logo-wrapper footer-brand-logo">
                        <img src="${pathPrefix}assets/images/utilnexpro_full_brand_logo.jpg" alt="UtilnexPro - Professional Online Tools" class="footer-brand-logo-img logo-dark" width="1024" height="571" loading="lazy">
                        <img src="${pathPrefix}assets/images/utilnexpro_full_brand_logo_light_mode.jpg" alt="UtilnexPro - Professional Online Tools" class="footer-brand-logo-img logo-light" width="1024" height="571" loading="lazy">
                    </a>
                    <p style="font-weight: 600; color: var(--text-primary); margin-bottom: 0.5rem;">${SITE_CONFIG.tagline}</p>
                    <p>${SITE_CONFIG.description}</p>
                </div>

                <!-- Column 1: Links -->
                <div>
                    <h4 class="footer-title">Popular Categories</h4>
                    <ul class="footer-links">
                        ${footerCats.map(cat => {
                            return `<li><a href="${pathPrefix}index.html#category-${cat.id}">${cat.name}</a></li>`;
                        }).join('')}
                    </ul>
                </div>

                <!-- Column 2: Legal -->
                <div>
                    <h4 class="footer-title">Legal Info</h4>
                    <ul class="footer-links">
                        ${SITE_CONFIG.footerLinks.legal.map(link => {
                            return `<li><a href="${pathPrefix}${link.path.slice(1)}">${link.name}</a></li>`;
                        }).join('')}
                    </ul>
                </div>

                <!-- Column 3: Newsletter -->
                <div>
                    <h4 class="footer-title">Newsletter</h4>
                    <p style="margin-bottom: 1rem; font-size: 0.85rem;">Subscribe to get updates on newly released tools.</p>
                    <form class="newsletter-form" onsubmit="event.preventDefault(); alert('Subscribed successfully!'); this.reset();" style="flex-direction: column; gap: 0.5rem; max-width: 100%;">
                        <input type="email" placeholder="Enter your email" required style="width: 100%;" class="input-control">
                        <button type="submit" class="btn btn-primary" style="width: 100%;">Subscribe</button>
                    </form>
                </div>
            </div>

            <!-- Footer Bottom -->
            <div class="footer-bottom">
                <p>${SITE_CONFIG.copyright}</p>
                <p style="font-size: 0.8rem; color: var(--text-tertiary);">Supported tools process files directly in your browser without unnecessary server uploads.</p>
            </div>
        </div>
    </footer>
    `;
}
