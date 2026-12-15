export function init() {
    const dropzone = document.getElementById('tiff-dropzone');
    const input = document.getElementById('tiff-input');
    const workspace = document.getElementById('tiff-workspace');
    const canvas = document.getElementById('tiff-canvas');
    const reset = document.getElementById('tiff-btn-reset');
    const convert = document.getElementById('tiff-btn-convert');

    if (!input) return;
    let hasDecodedImage = false;

    input.addEventListener('change', (e) => {
        if (e.target.files.length > 0) process(e.target.files[0]);
    });

    reset.addEventListener('click', () => {
        input.value = '';
        hasDecodedImage = false;
        workspace.style.display = 'none';
        dropzone.style.display = 'flex';
    });

    convert.addEventListener('click', () => {
        if (!hasDecodedImage) return;
        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/jpeg', 0.9);
        a.download = 'converted_tiff.jpg';
        a.click();
    });

    function process(file) {
        if (file.type !== 'image/tiff' && !/\.(tiff?)$/i.test(file.name)) {
            alert('Please upload a valid TIFF image (.tif or .tiff).');
            input.value = '';
            return;
        }

        const reader = new FileReader();
        reader.onerror = () => {
            alert('Failed to read the TIFF file.');
            input.value = '';
        };
        reader.onload = (e) => {
            try {
                if (typeof UTIF === 'undefined') {
                    throw new Error('TIFF decoder library not loaded.');
                }
                const buffer = e.target.result;
                const ifds = UTIF.decode(buffer);
                if (!ifds || ifds.length === 0) {
                    throw new Error('Invalid or empty TIFF file.');
                }
                const firstPage = ifds[0];
                UTIF.decodeImage(buffer, firstPage);
                const rgba = UTIF.toRGBA8(firstPage);
                const w = firstPage.width;
                const h = firstPage.height;
                if (!w || !h || !rgba || rgba.length === 0) {
                    throw new Error('Unable to decode TIFF pixel data.');
                }

                // Composite RGBA onto white background for clean JPEG output
                const tempCanvas = document.createElement('canvas');
                tempCanvas.width = w;
                tempCanvas.height = h;
                const tempCtx = tempCanvas.getContext('2d');
                const imgData = tempCtx.createImageData(w, h);
                imgData.data.set(rgba);
                tempCtx.putImageData(imgData, 0, 0);

                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, w, h);
                ctx.drawImage(tempCanvas, 0, 0);

                hasDecodedImage = true;
                dropzone.style.display = 'none';
                workspace.style.display = 'flex';
            } catch (err) {
                alert('Failed to decode TIFF file. The file may be corrupt or use an unsupported compression.');
                input.value = '';
                hasDecodedImage = false;
            }
        };
        reader.readAsArrayBuffer(file);
    }
}
