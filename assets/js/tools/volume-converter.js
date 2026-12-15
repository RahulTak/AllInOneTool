import { initUnitConverter } from './unit-converter-helper.js';

export function init() {
    initUnitConverter({
        units: {
            'Liter (L)': 1,
            'Milliliter (mL)': 0.001,
            'Cubic Meter (m³)': 1000,
            'US Gallon (gal)': 3.785411784,
            'US Quart (qt)': 0.946352946,
            'US Cup (cup)': 0.2365882365
        },
        defaultFrom: 'Liter (L)',
        defaultTo: 'Milliliter (mL)'
    });
}
