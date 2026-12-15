export function init() {
    const uploadZone = document.getElementById('color-upload-zone');
    const fileInput = document.getElementById('color-file-input');
    const workspace = document.getElementById('color-extract-workspace');
    const imgPreview = document.getElementById('extract-image-preview');
    const colorsRow = document.getElementById('palette-colors-row');
    const downloadJsonBtn = document.getElementById('download-palette-json');
    const resetBtn = document.getElementById('extract-reset');
    const errBox = document.getElementById('extract-error');

    let currentColors = [];

    if (!fileInput) return;

    function showError(msg) {
        if (errBox) {
            errBox.textContent = msg;
            errBox.style.display = 'block';
        }
    }

    function clearError() {
        if (errBox) {
            errBox.textContent = '';
            errBox.style.display = 'none';
        }
    }

    function resetAll() {
        clearError();
        fileInput.value = '';
        currentColors = [];
        colorsRow.innerHTML = '';
        imgPreview.removeAttribute('src');
        workspace.style.display = 'none';
        uploadZone.style.display = 'flex';
    }

    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) process(file);
    });

    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.classList.add('dragover');
    });

    uploadZone.addEventListener('dragleave', () => {
        uploadZone.classList.remove('dragover');
    });

    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('dragover');
        if (e.dataTransfer.files.length > 0) {
            process(e.dataTransfer.files[0]);
        }
    });

    if (resetBtn) {
        resetBtn.addEventListener('click', resetAll);
    }

    function process(file) {
        clearError();
        if (!file.type || !file.type.startsWith('image/')) {
            showError(`Unsupported file "${file.name}". Please upload a valid image (JPG, PNG, WebP, GIF).`);
            fileInput.value = '';
            return;
        }

        const reader = new FileReader();
        reader.onerror = () => {
            showError('Failed to read the uploaded image file.');
            fileInput.value = '';
        };
        reader.onload = function(evt) {
            const img = new Image();
            img.onerror = () => {
                showError(`Invalid or corrupted image "${file.name}". Please upload a valid image file.`);
                fileInput.value = '';
            };
            img.onload = () => {
                imgPreview.src = evt.target.result;
                uploadZone.style.display = 'none';
                workspace.style.display = 'flex';
                extractPalette(img);
            };
            img.src = evt.target.result;
        };
        reader.readAsDataURL(file);
    }

    function extractPalette(img) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const sampleSize = 100;
        canvas.width = sampleSize;
        canvas.height = sampleSize;
        ctx.drawImage(img, 0, 0, sampleSize, sampleSize);

        const imgData = ctx.getImageData(0, 0, sampleSize, sampleSize).data;
        const colorCounts = {};
        const fallbackCounts = {};

        for (let i = 0; i < imgData.length; i += 4) {
            const r = Math.min(255, Math.round(imgData[i] / 15) * 15);
            const g = Math.min(255, Math.round(imgData[i + 1] / 15) * 15);
            const b = Math.min(255, Math.round(imgData[i + 2] / 15) * 15);
            const a = imgData[i + 3];
            const rgb = `rgb(${r}, ${g}, ${b})`;
            fallbackCounts[rgb] = (fallbackCounts[rgb] || 0) + 1;
            if (a >= 128) {
                colorCounts[rgb] = (colorCounts[rgb] || 0) + 1;
            }
        }

        const activeCounts = Object.keys(colorCounts).length > 0 ? colorCounts : fallbackCounts;
        const sorted = Object.keys(activeCounts).sort((a, b) => activeCounts[b] - activeCounts[a]);
        const dominant = sorted.slice(0, 8);

        currentColors = dominant.map(color => rgbToHex(color));
        colorsRow.innerHTML = '';

        dominant.forEach((color, idx) => {
            const rgbHex = currentColors[idx];
            const card = document.createElement('div');
            card.style.cssText = 'text-align:center; cursor:pointer;';

            const swatch = document.createElement('div');
            swatch.style.cssText = `width:70px; height:70px; border-radius:var(--radius-sm); border:1px solid var(--border-color); background-color:${rgbHex};`;

            const label = document.createElement('span');
            label.style.cssText = 'font-size:0.75rem; font-weight:700; display:block; margin-top:0.25rem;';
            label.textContent = rgbHex.toUpperCase();

            card.append(swatch, label);
            card.addEventListener('click', () => {
                navigator.clipboard.writeText(rgbHex.toUpperCase()).then(() => alert(`Copied color ${rgbHex.toUpperCase()}`)).catch(() => {});
            });
            colorsRow.appendChild(card);
        });
    }

    function rgbToHex(rgbStr) {
        const match = rgbStr.match(/\d+/g);
        if (!match || match.length < 3) return '#000000';
        const r = parseInt(match[0], 10).toString(16).padStart(2, '0');
        const g = parseInt(match[1], 10).toString(16).padStart(2, '0');
        const b = parseInt(match[2], 10).toString(16).padStart(2, '0');
        return '#' + r + g + b;
    }

    downloadJsonBtn.addEventListener('click', () => {
        if (currentColors.length === 0) return;
        const jsonStr = JSON.stringify(currentColors.map(c => c.toUpperCase()), null, 4);
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'extracted_palette.json';
        a.click();
        URL.revokeObjectURL(url);
    });
}
