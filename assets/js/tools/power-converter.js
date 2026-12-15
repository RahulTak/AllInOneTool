import { initUnitConverter } from './unit-converter-helper.js';

export function init() {
    initUnitConverter({
        units: {
            'Watt (W)': 1,
            'Kilowatt (kW)': 1000,
            'Megawatt (MW)': 1000000,
            'Horsepower (hp)': 745.6998715822702
        },
        defaultFrom: 'Kilowatt (kW)',
        defaultTo: 'Watt (W)'
    });
}
