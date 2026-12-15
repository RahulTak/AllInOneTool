export function init() {
    const textInput = document.getElementById('hash-checker-text');
    const algoSelect = document.getElementById('hash-algo-select');
    const expectedInput = document.getElementById('hash-expected-input');
    const outputVal = document.getElementById('hash-output-val');
    const compareStatus = document.getElementById('hash-compare-status');
    const noticeText = document.getElementById('hash-notice-text');
    const resetBtn = document.getElementById('hash-btn-reset');
    const copyBtn = document.getElementById('hash-btn-copy');

    if (!textInput) return;

    const EXPECTED_LENGTHS = {
        MD5: 32,
        'SHA-1': 40,
        'SHA-256': 64,
        'SHA-384': 96,
        'SHA-512': 128
    };

    function updateComparison(computed) {
        if (!compareStatus || !expectedInput) return;
        const expected = expectedInput.value.trim();
        if (!expected) {
            compareStatus.style.display = 'none';
            compareStatus.textContent = '';
            compareStatus.className = 'status-msg';
            return;
        }
        if (!/^[0-9a-fA-F]+$/.test(expected)) {
            compareStatus.className = 'status-msg error';
            compareStatus.textContent = 'Invalid expected hash: enter hexadecimal characters (0-9, a-f) only.';
            compareStatus.style.display = 'flex';
            return;
        }
        const algo = algoSelect.value;
        const reqLen = EXPECTED_LENGTHS[algo];
        if (reqLen && expected.length !== reqLen) {
            compareStatus.className = 'status-msg error';
            compareStatus.textContent = `Length mismatch for ${algo}: expected ${reqLen} hex characters, got ${expected.length}.`;
            compareStatus.style.display = 'flex';
            return;
        }
        if (!computed || computed === '-') {
            compareStatus.className = 'status-msg warning';
            compareStatus.textContent = 'Enter plaintext input above to compare against the expected hash.';
            compareStatus.style.display = 'flex';
            return;
        }
        if (computed.toLowerCase() === expected.toLowerCase()) {
            compareStatus.className = 'status-msg success';
            compareStatus.textContent = `Match: Computed ${algo} hash matches the expected hash.`;
        } else {
            compareStatus.className = 'status-msg error';
            compareStatus.textContent = `Mismatch: Computed ${algo} hash does not match the expected hash.`;
        }
        compareStatus.style.display = 'flex';
    }

    async function compute() {
        const val = textInput.value;
        if (!val) {
            outputVal.textContent = '-';
            noticeText.textContent = 'Note: All hash operations run completely client-side in memory.';
            updateComparison('-');
            return;
        }

        const isHexHash = /^[a-fA-F0-9]{32,128}$/.test(val.trim());
        if (isHexHash) {
            noticeText.innerHTML = '<span style="color:var(--error-color); font-weight:700;">Attention:</span> You entered a hash signature. Hashes are mathematically one-way and cannot be reverse-computed. Please input a plaintext password instead to generate its signature.';
        } else {
            noticeText.textContent = 'Note: All hash operations run completely client-side in memory.';
        }

        const algo = algoSelect.value;
        let result = '-';
        if (algo === 'MD5') {
            result = calcMD5(val);
        } else if (['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'].includes(algo)) {
            result = await calcSubtle(val, algo);
        }
        outputVal.textContent = result;
        updateComparison(result);
    }

    async function calcSubtle(str, algoName) {
        const data = new TextEncoder().encode(str);
        const hashBuffer = await crypto.subtle.digest(algoName, data);
        return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
    }

    // Verified RFC 1321 MD5 over UTF-8 bytes
    function calcMD5(str) {
        const bytes = new TextEncoder().encode(str);
        const bitLen = bytes.length * 8;
        const padLen = ((bytes.length + 8) >> 6) * 64 + 64;
        const padded = new Uint8Array(padLen);
        padded.set(bytes);
        padded[bytes.length] = 0x80;
        const view = new DataView(padded.buffer);
        view.setUint32(padLen - 8, bitLen >>> 0, true);
        view.setUint32(padLen - 4, Math.floor(bitLen / 0x100000000), true);

        const s = [
            7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
            5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
            4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
            6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21
        ];
        const K = new Uint32Array(64);
        for (let i = 0; i < 64; i++) {
            K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0;
        }

        let a0 = 0x67452301;
        let b0 = 0xefcdab89;
        let c0 = 0x98badcfe;
        let d0 = 0x10325476;

        for (let offset = 0; offset < padLen; offset += 64) {
            const M = new Uint32Array(16);
            for (let j = 0; j < 16; j++) M[j] = view.getUint32(offset + j * 4, true);

            let A = a0, B = b0, C = c0, D = d0;
            for (let i = 0; i < 64; i++) {
                let F, g;
                if (i < 16) { F = (B & C) | (~B & D); g = i; }
                else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
                else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
                else { F = C ^ (B | ~D); g = (7 * i) % 16; }

                F = (F + A + K[i] + M[g]) >>> 0;
                A = D; D = C; C = B;
                B = (B + ((F << s[i]) | (F >>> (32 - s[i])))) >>> 0;
            }
            a0 = (a0 + A) >>> 0;
            b0 = (b0 + B) >>> 0;
            c0 = (c0 + C) >>> 0;
            d0 = (d0 + D) >>> 0;
        }

        const out = new Uint8Array(16);
        const outView = new DataView(out.buffer);
        outView.setUint32(0, a0, true);
        outView.setUint32(4, b0, true);
        outView.setUint32(8, c0, true);
        outView.setUint32(12, d0, true);
        return Array.from(out).map(b => b.toString(16).padStart(2, '0')).join('');
    }

    textInput.addEventListener('input', compute);
    algoSelect.addEventListener('change', compute);
    if (expectedInput) expectedInput.addEventListener('input', () => updateComparison(outputVal.textContent));

    resetBtn.addEventListener('click', () => {
        textInput.value = '';
        if (expectedInput) expectedInput.value = '';
        outputVal.textContent = '-';
        noticeText.textContent = 'Note: All hash operations run completely client-side in memory.';
        updateComparison('-');
    });

    copyBtn.addEventListener('click', () => {
        if (!outputVal.textContent || outputVal.textContent === '-') return;
        navigator.clipboard.writeText(outputVal.textContent).then(() => alert('Hash Copied!')).catch(() => {});
    });
}
