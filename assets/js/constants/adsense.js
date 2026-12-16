export const ADS_CONFIG = {
    enabled: true,
    autoAds: false,
    publisherId: 'ca-pub-5209652168138797',
    // Configure real numeric AdSense ad-unit IDs here once created in Google AdSense.
    slots: {
        home_top_banner: '8746607603',
        header_banner: '6612553807',
        sidebar: '1171515703',
        in_content: '3088241767'
    },
    placements: [
        { selector: '#home-top-ad', slotKey: 'home_top_banner', format: 'horizontal' },
        { selector: '#ad-header-banner', slotKey: 'header_banner', format: 'horizontal' },
        { selector: '#ad-mid-banner', slotKey: 'in_content', format: 'horizontal' },
        { selector: '#sidebar-ad-placeholder', slotKey: 'sidebar', format: 'auto' }
    ]
};
