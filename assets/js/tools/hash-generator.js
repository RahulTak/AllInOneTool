export function init() {
    const input = document.getElementById('hash-text');
    const md5El = document.getElementById('hash-md5');
    const sha1El = document.getElementById('hash-sha1');
    const sha256El = document.getElementById('hash-sha256');
    const sha512El = document.getElementById('hash-sha512');
    const clearBtn = document.getElementById('hash-clear');
    const resetBtn = document.getElementById('hash-reset');
    const copyBtns = document.querySelectorAll('.hash-copy-btn');

    if (!input) return;

    async function updateHashes() {
        const val = input.value;
        if (!val) {
            md5El.value = '';
            if (sha1El) sha1El.value = '';
            sha256El.value = '';
            sha512El.value = '';
            return;
        }

        md5El.value = calcMD5(val);
        if (sha1El) sha1El.value = await calcSubtleHash(val, 'SHA-1');
        sha256El.value = await calcSubtleHash(val, 'SHA-256');
        sha512El.value = await calcSubtleHash(val, 'SHA-512');
    }

    input.addEventListener('input', updateHashes);

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            input.value = '';
            updateHashes();
            input.focus();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            input.value = 'hello';
            updateHashes();
        });
    }

    copyBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = document.getElementById(btn.getAttribute('data-target'));
            if (!target || !target.value) return;
            navigator.clipboard.writeText(target.value).then(() => {
                const orig = btn.textContent;
                btn.textContent = 'Copied!';
                setTimeout(() => { btn.textContent = orig; }, 1500);
            }).catch(() => {
                alert('Failed to copy to clipboard.');
            });
        });
    });

    async function calcSubtleHash(text, algo) {
        if (!crypto || !crypto.subtle) return 'Unavailable (requires secure context)';
        const msgUint8 = new TextEncoder().encode(text);
        const hashBuffer = await crypto.subtle.digest(algo, msgUint8);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    // RFC 1321 MD5 over UTF-8 bytes
    function calcMD5(str) {
        const bytes = new TextEncoder().encode(str);
        const origBitLen = bytes.length * 8;
        const paddedLen = (((bytes.length + 8) >> 6) + 1) << 6;
        const buf = new Uint8Array(paddedLen);
        buf.set(bytes);
        buf[bytes.length] = 0x80;

        const view = new DataView(buf.buffer);
        view.setUint32(paddedLen - 8, origBitLen >>> 0, true);
        view.setUint32(paddedLen - 4, Math.floor(origBitLen / 0x100000000), true);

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

        for (let offset = 0; offset < paddedLen; offset += 64) {
            const M = new Uint32Array(16);
            for (let j = 0; j < 16; j++) {
                M[j] = view.getUint32(offset + j * 4, true);
            }

            let A = a0, B = b0, C = c0, D = d0;
            for (let i = 0; i < 64; i++) {
                let F, g;
                if (i < 16) {
                    F = (B & C) | ((~B) & D);
                    g = i;
                } else if (i < 32) {
                    F = (D & B) | ((~D) & C);
                    g = (5 * i + 1) % 16;
                } else if (i < 48) {
                    F = B ^ C ^ D;
                    g = (3 * i + 5) % 16;
                } else {
                    F = C ^ (B | (~D));
                    g = (7 * i) % 16;
                }
                F = (F + A + K[i] + M[g]) >>> 0;
                A = D;
                D = C;
                C = B;
                B = (B + ((F << s[i]) | (F >>> (32 - s[i])))) >>> 0;
            }
            a0 = (a0 + A) >>> 0;
            b0 = (b0 + B) >>> 0;
            c0 = (c0 + C) >>> 0;
            d0 = (d0 + D) >>> 0;
        }

        function toHexLE(n) {
            let hex = '';
            for (let i = 0; i < 4; i++) {
                hex += ((n >>> (i * 8)) & 0xff).toString(16).padStart(2, '0');
            }
            return hex;
        }

        return toHexLE(a0) + toHexLE(b0) + toHexLE(c0) + toHexLE(d0);
    }
}
