import { initUnitConverter } from './unit-converter-helper.js';

const KM_PER_MILE = 1.609344;
const L_PER_US_GAL = 3.785411784;
const L_PER_IMP_GAL = 4.54609;

export function init() {
    initUnitConverter({
        units: {
            'Liters per 100 km (L/100km)': 1,
            'Kilometers per liter (km/L)': 1,
            'US Miles per gallon (US MPG)': 1,
            'Imperial Miles per gallon (Imp MPG)': 1
        },
        defaultFrom: 'Liters per 100 km (L/100km)',
        defaultTo: 'Kilometers per liter (km/L)',
        defaultValue: '8',
        allowZero: false,
        customConvert: (val, fromKey, toKey) => {
            if (fromKey === toKey) return val;

            // Convert input to canonical km/L
            let kmPerL;
            if (fromKey.includes('L/100km')) kmPerL = 100 / val;
            else if (fromKey.includes('km/L')) kmPerL = val;
            else if (fromKey.includes('US MPG')) kmPerL = val * (KM_PER_MILE / L_PER_US_GAL);
            else kmPerL = val * (KM_PER_MILE / L_PER_IMP_GAL);

            // Convert km/L to target
            if (toKey.includes('L/100km')) return 100 / kmPerL;
            if (toKey.includes('km/L')) return kmPerL;
            if (toKey.includes('US MPG')) return kmPerL * (L_PER_US_GAL / KM_PER_MILE);
            return kmPerL * (L_PER_IMP_GAL / KM_PER_MILE);
        }
    });
}
