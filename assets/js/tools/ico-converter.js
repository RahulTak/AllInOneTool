export function init() {
    const dropzone = document.getElementById('ico-dropzone');
    const input = document.getElementById('ico-input');
    const workspace = document.getElementById('ico-workspace');
    const fileName = document.getElementById('ico-file-name');
    const sizeSelect = document.getElementById('ico-size-select');
    const reset = document.getElementById('ico-btn-reset');
    const convert = document.getElementById('ico-btn-convert');

    if (!input) return;
    let loadedImg = null;
    let currentBlobUrl = null;

    input.addEventListener('change', (e) => {
        if (e.target.files.length > 0) process(e.target.files[0]);
    });

    reset.addEventListener('click', () => {
        input.value = '';
        loadedImg = null;
        if (currentBlobUrl) {
            URL.revokeObjectURL(currentBlobUrl);
            currentBlobUrl = null;
        }
        workspace.style.display = 'none';
        dropzone.style.display = 'flex';
    });

    function renderPngBytes(img, size) {
        return new Promise((resolve, reject) => {
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, size, size);
            ctx.drawImage(img, 0, 0, size, size);
            canvas.toBlob(async (blob) => {
                if (!blob) {
                    reject(new Error('Failed to encode icon frame.'));
                    return;
                }
                const buf = await blob.arrayBuffer();
                resolve(new Uint8Array(buf));
            }, 'image/png');
        });
    }

    function buildIcoBinary(entries) {
        const headerSize = 6;
        const dirEntrySize = 16;
        const dirSize = headerSize + dirEntrySize * entries.length;
        const totalPayload = entries.reduce((sum, e) => sum + e.data.length, 0);

        const buffer = new ArrayBuffer(dirSize + totalPayload);
        const view = new DataView(buffer);
        const bytes = new Uint8Array(buffer);

        // ICONDIR header: Reserved (0), Type (1 = ICO), Count
        view.setUint16(0, 0, true);
        view.setUint16(2, 1, true);
        view.setUint16(4, entries.length, true);

        let dataOffset = dirSize;
        entries.forEach((entry, idx) => {
            const entryOffset = headerSize + idx * dirEntrySize;
            bytes[entryOffset] = entry.size >= 256 ? 0 : entry.size;
            bytes[entryOffset + 1] = entry.size >= 256 ? 0 : entry.size;
            bytes[entryOffset + 2] = 0; // Color count (0 = no palette)
            bytes[entryOffset + 3] = 0; // Reserved
            view.setUint16(entryOffset + 4, 1, true); // Color planes
            view.setUint16(entryOffset + 6, 32, true); // Bits per pixel
            view.setUint32(entryOffset + 8, entry.data.length, true); // Bytes in res
            view.setUint32(entryOffset + 12, dataOffset, true); // Image offset

            bytes.set(entry.data, dataOffset);
            dataOffset += entry.data.length;
        });

        return new Blob([buffer], { type: 'image/x-icon' });
    }

    convert.addEventListener('click', async () => {
        if (!loadedImg) return;
        const mode = sizeSelect ? sizeSelect.value : '32';
        const sizes = mode === 'multi' ? [16, 32, 48] : [parseInt(mode, 10) || 32];

        try {
            const entries = [];
            for (const size of sizes) {
                const data = await renderPngBytes(loadedImg, size);
                entries.push({ size, data });
            }
            const icoBlob = buildIcoBinary(entries);
            if (currentBlobUrl) URL.revokeObjectURL(currentBlobUrl);
            currentBlobUrl = URL.createObjectURL(icoBlob);

            const link = document.createElement('a');
            link.href = currentBlobUrl;
            link.download = 'favicon.ico';
            link.click();
        } catch (err) {
            alert('Failed to generate ICO file.');
        }
    });

    function process(file) {
        if (!file.type.startsWith('image/') && !/\.(png|jpe?g|webp|gif|svg|bmp)$/i.test(file.name)) {
            alert('Please upload a valid image file (PNG, JPG, or WebP).');
            input.value = '';
            return;
        }

        const reader = new FileReader();
        reader.onerror = () => {
            alert('Failed to read the selected file.');
            input.value = '';
        };
        reader.onload = (e) => {
            const img = new Image();
            img.onerror = () => {
                alert('The selected file is corrupt or not a supported image.');
                input.value = '';
            };
            img.onload = () => {
                loadedImg = img;
                fileName.textContent = file.name + ` (${img.naturalWidth}×${img.naturalHeight})`;
                dropzone.style.display = 'none';
                workspace.style.display = 'flex';
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
}
