import { initUnitConverter } from './unit-converter-helper.js';

export function init() {
    initUnitConverter({
        units: {
            'Joule (J)': 1,
            'Kilojoule (kJ)': 1000,
            'Calorie (cal)': 4.184,
            'Kilocalorie (kcal)': 4184,
            'Watt-hour (Wh)': 3600,
            'Kilowatt-hour (kWh)': 3600000,
            'British Thermal Unit (BTU)': 1055.05585262
        },
        defaultFrom: 'Kilocalorie (kcal)',
        defaultTo: 'Joule (J)'
    });
}
