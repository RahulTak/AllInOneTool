import { initUnitConverter } from './unit-converter-helper.js';

export function init() {
    initUnitConverter({
        units: {
            'Square Meter (m²)': 1,
            'Square Kilometer (km²)': 1000000,
            'Square Foot (ft²)': 0.09290304,
            'Square Inch (in²)': 0.00064516,
            'Square Yard (yd²)': 0.83612736,
            'Acre (ac)': 4046.8564224,
            'Hectare (ha)': 10000,
            'Square Mile (mi²)': 2589988.110336
        },
        defaultFrom: 'Hectare (ha)',
        defaultTo: 'Square Meter (m²)'
    });
}
