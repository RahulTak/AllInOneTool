import { initUnitConverter } from './unit-converter-helper.js';

export function init() {
    initUnitConverter({
        units: {
            'Bit (b)': 0.125,
            'Byte (B)': 1,
            'Kilobyte (KB, 10³)': 1000,
            'Megabyte (MB, 10⁶)': 1000 ** 2,
            'Gigabyte (GB, 10⁹)': 1000 ** 3,
            'Terabyte (TB, 10¹²)': 1000 ** 4,
            'Kibibyte (KiB, 2¹⁰)': 1024,
            'Mebibyte (MiB, 2²⁰)': 1024 ** 2,
            'Gibibyte (GiB, 2³⁰)': 1024 ** 3,
            'Tebibyte (TiB, 2⁴⁰)': 1024 ** 4
        },
        defaultFrom: 'Gigabyte (GB, 10⁹)',
        defaultTo: 'Megabyte (MB, 10⁶)'
    });
}
