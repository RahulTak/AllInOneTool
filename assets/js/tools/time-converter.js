import { initUnitConverter } from './unit-converter-helper.js';

export function init() {
    initUnitConverter({
        units: {
            'Millisecond (ms)': 0.001,
            'Second (s)': 1,
            'Minute (min)': 60,
            'Hour (h)': 3600,
            'Day (d)': 86400,
            'Week (wk)': 604800
        },
        defaultFrom: 'Day (d)',
        defaultTo: 'Hour (h)'
    });
}
