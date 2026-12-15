export function init() {
    const text = document.getElementById('morse-text');
    const code = document.getElementById('morse-code');
    const resetBtn = document.getElementById('morse-reset');
    const copyBtn = document.getElementById('morse-btn-copy');
    const noticeBox = document.getElementById('morse-notice');

    const morseMap = {
        'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.', 'F': '..-.', 'G': '--.', 'H': '....',
        'I': '..', 'J': '.---', 'K': '-.-', 'L': '.-..', 'M': '--', 'N': '-.', 'O': '---', 'P': '.--.',
        'Q': '--.-', 'R': '.-.', 'S': '...', 'T': '-', 'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-',
        'Y': '-.--', 'Z': '--..', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....',
        '6': '-....', '7': '--...', '8': '---..', '9': '----.', '0': '-----', ' ': '/'
    };

    const reverseMap = {};
    Object.keys(morseMap).forEach(k => reverseMap[morseMap[k]] = k);

    if (!text) return;

    function showNotice(msg) {
        if (noticeBox) {
            noticeBox.textContent = msg;
            noticeBox.style.display = 'block';
        }
    }

    function clearNotice() {
        if (noticeBox) {
            noticeBox.textContent = '';
            noticeBox.style.display = 'none';
        }
    }

    function translateText() {
        clearNotice();
        const chars = Array.from(text.value.toUpperCase());
        const result = [];
        const unsupported = [];
        for (const ch of chars) {
            if (morseMap[ch]) {
                result.push(morseMap[ch]);
            } else if (ch !== '\n' && ch !== '\r') {
                if (!unsupported.includes(ch)) unsupported.push(ch);
            }
        }
        code.value = result.join(' ');
        if (unsupported.length > 0) {
            showNotice(`Unsupported character(s) skipped: ${unsupported.join(', ')} (only A–Z, 0–9, and spaces are supported).`);
        }
    }

    function translateMorse() {
        clearNotice();
        const trimmed = code.value.trim();
        if (!trimmed) {
            text.value = '';
            return;
        }
        const symbols = trimmed.split(/\s+/);
        let result = '';
        const invalid = [];
        for (const symbol of symbols) {
            if (reverseMap[symbol]) {
                result += reverseMap[symbol];
            } else if (!invalid.includes(symbol)) {
                invalid.push(symbol);
            }
        }
        text.value = result;
        if (invalid.length > 0) {
            showNotice(`Unrecognized Morse symbol(s) skipped: ${invalid.join(', ')}.`);
        }
    }

    text.addEventListener('input', translateText);
    code.addEventListener('input', translateMorse);

    resetBtn.addEventListener('click', () => {
        clearNotice();
        text.value = '';
        code.value = '';
    });

    copyBtn.addEventListener('click', () => {
        const targetText = code.value || text.value;
        if (!targetText) return;
        navigator.clipboard.writeText(targetText).then(() => alert('Copied Result!')).catch(() => {});
    });
}
