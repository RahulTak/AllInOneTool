export function init() {
    const dropzone = document.getElementById('wm-dropzone');
    const input = document.getElementById('wm-input');
    const workspace = document.getElementById('wm-workspace');
    const canvas = document.getElementById('wm-canvas');
    const textInput = document.getElementById('wm-text');
    const opacityInput = document.getElementById('wm-opacity');
    const positionSelect = document.getElementById('wm-position');
    const reset = document.getElementById('wm-btn-reset');
    const download = document.getElementById('wm-btn-download');

    if (!input) return;
    let img = new Image();

    input.addEventListener('change', (e) => {
        if (e.target.files.length > 0) process(e.target.files[0]);
    });

    reset.addEventListener('click', () => {
        input.value = '';
        workspace.style.display = 'none';
        dropzone.style.display = 'flex';
    });

    [textInput, opacityInput, positionSelect].forEach(el => {
        if (el) el.addEventListener('input', draw);
    });

    function draw() {
        if (!img.src) return;
        const ctx = canvas.getContext('2d');
        const w = img.naturalWidth || 400;
        const h = img.naturalHeight || 300;
        canvas.width = w;
        canvas.height = h;

        ctx.drawImage(img, 0, 0);

        const label = textInput.value || 'COPYRIGHT';
        const pos = positionSelect ? positionSelect.value : 'diagonal';
        const fontSize = Math.max(14, Math.round(h * 0.08));
        const pad = Math.max(12, Math.round(Math.min(w, h) * 0.04));

        ctx.save();
        ctx.globalAlpha = parseInt(opacityInput.value, 10) / 100;
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold ' + fontSize + 'px sans-serif';

        if (pos === 'diagonal') {
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.translate(w / 2, h / 2);
            ctx.rotate(-Math.PI / 6);
            ctx.fillText(label, 0, 0);
        } else if (pos === 'center') {
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, w / 2, h / 2);
        } else if (pos === 'top-left') {
            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            ctx.fillText(label, pad, pad);
        } else if (pos === 'top-right') {
            ctx.textAlign = 'right';
            ctx.textBaseline = 'top';
            ctx.fillText(label, w - pad, pad);
        } else if (pos === 'bottom-left') {
            ctx.textAlign = 'left';
            ctx.textBaseline = 'bottom';
            ctx.fillText(label, pad, h - pad);
        } else if (pos === 'bottom-right') {
            ctx.textAlign = 'right';
            ctx.textBaseline = 'bottom';
            ctx.fillText(label, w - pad, h - pad);
        }
        ctx.restore();
    }

    download.addEventListener('click', () => {
        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/png');
        a.download = 'watermarked.png';
        a.click();
    });

    function process(file) {
        if (!file.type.startsWith('image/') && !/\.(png|jpe?g|webp|gif|bmp|svg)$/i.test(file.name)) {
            alert('Please upload a valid image file.');
            input.value = '';
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            img.onerror = () => {
                alert('Failed to decode the selected image file.');
                input.value = '';
            };
            img.onload = () => {
                draw();
                dropzone.style.display = 'none';
                workspace.style.display = 'flex';
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
}
