import { initUnitConverter } from './unit-converter-helper.js';

export function init() {
    initUnitConverter({
        units: {
            'Kilometers per hour (km/h)': 1 / 3.6,
            'Meters per second (m/s)': 1,
            'Miles per hour (mph)': 0.44704,
            'Feet per second (ft/s)': 0.3048,
            'Knots (kn)': 1852 / 3600
        },
        defaultFrom: 'Kilometers per hour (km/h)',
        defaultTo: 'Meters per second (m/s)'
    });
}
