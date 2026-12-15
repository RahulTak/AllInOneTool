export const ADS_CONFIG = {
    enabled: true,
    autoAds: false,
    publisherId: 'ca-pub-5209652168138797',
    // Configure real numeric AdSense ad-unit IDs here once created in Google AdSense.
    slots: {
        home_top_banner: '',
        header_banner: '',
        sidebar: '',
        in_content: ''
    },
    placements: [
        { selector: '#home-top-ad', slotKey: 'home_top_banner', format: 'auto' },
        { selector: '#ad-header-banner', slotKey: 'header_banner', format: 'auto' },
        { selector: '#ad-mid-banner', slotKey: 'in_content', format: 'auto' },
        { selector: '#sidebar-ad-placeholder', slotKey: 'sidebar', format: 'auto' }
    ]
};
