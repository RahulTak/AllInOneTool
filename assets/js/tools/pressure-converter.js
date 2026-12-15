import { initUnitConverter } from './unit-converter-helper.js';

export function init() {
    initUnitConverter({
        units: {
            'Pascal (Pa)': 1,
            'Kilopascal (kPa)': 1000,
            'Megapascal (MPa)': 1000000,
            'Bar (bar)': 100000,
            'Atmosphere (atm)': 101325,
            'PSI (psi)': 6894.757293168361,
            'Millimeter of Mercury (mmHg)': 133.322387415
        },
        defaultFrom: 'Atmosphere (atm)',
        defaultTo: 'Pascal (Pa)'
    });
}
