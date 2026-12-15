import { initUnitConverter } from './unit-converter-helper.js';

export function init() {
    initUnitConverter({
        units: {
            'Gram (g)': 1,
            'Kilogram (kg)': 1000,
            'Milligram (mg)': 0.001,
            'Pound (lb)': 453.59237,
            'Ounce (oz)': 28.349523125
        },
        defaultFrom: 'Kilogram (kg)',
        defaultTo: 'Pound (lb)'
    });
}
