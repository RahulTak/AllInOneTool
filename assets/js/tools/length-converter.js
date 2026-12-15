import { initUnitConverter } from './unit-converter-helper.js';

export function init() {
    initUnitConverter({
        units: {
            'Meter (m)': 1,
            'Kilometer (km)': 1000,
            'Centimeter (cm)': 0.01,
            'Millimeter (mm)': 0.001,
            'Mile (mi)': 1609.344,
            'Yard (yd)': 0.9144,
            'Foot (ft)': 0.3048,
            'Inch (in)': 0.0254
        },
        defaultFrom: 'Kilometer (km)',
        defaultTo: 'Meter (m)'
    });
}
