export function init() {
    const barType = document.getElementById('bar-type');
    const barVal = document.getElementById('bar-value');
    const canvas = document.getElementById('bar-canvas');
    const reset = document.getElementById('bar-reset');
    const download = document.getElementById('bar-download');

    if (!canvas) return;

    const workspace = canvas.closest('.tool-workspace');
    let errBox = document.getElementById('bar-error');
    if (!errBox && workspace) {
        errBox = document.createElement('div');
        errBox.id = 'bar-error';
        errBox.className = 'status-msg error';
        errBox.style.display = 'none';
        workspace.prepend(errBox);
    }

    let isValid = false;

    function clearCanvas() {
        const ctx = canvas.getContext('2d');
        canvas.width = 300;
        canvas.height = 120;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 300, 120);
    }

    function showError(msg) {
        isValid = false;
        if (errBox) {
            errBox.textContent = msg;
            errBox.style.display = 'block';
        }
        clearCanvas();
        if (download) download.disabled = true;
    }

    function clearError() {
        if (errBox) {
            errBox.style.display = 'none';
            errBox.textContent = '';
        }
        if (download) download.disabled = false;
    }

    function render() {
        clearError();
        const type = barType.value;
        const val = barVal.value.trim();

        if (!val) {
            showError('Please enter a value to generate a barcode.');
            return;
        }

        if (/[^\x20-\x7E]/.test(val)) {
            showError('Unsupported characters: standard barcodes only support printable ASCII characters.');
            return;
        }

        if (typeof JsBarcode === 'undefined') {
            showError('Barcode library failed to load. Please reload the page.');
            return;
        }

        try {
            JsBarcode(canvas, val, {
                format: type,
                lineColor: '#000000',
                background: '#ffffff',
                width: 2,
                height: 80,
                displayValue: true
            });
            isValid = true;
        } catch (e) {
            const hint = type === 'EAN13'
                ? 'Invalid EAN-13 value: enter 12 or 13 digits with a valid check digit.'
                : `Invalid value for ${type}: ${e.message || 'unsupported format.'}`;
            showError(hint);
        }
    }

    [barType, barVal].forEach(el => {
        el.addEventListener('input', render);
        el.addEventListener('change', render);
    });

    reset.addEventListener('click', () => {
        barType.selectedIndex = 0;
        barVal.value = '12345678';
        render();
    });

    download.addEventListener('click', () => {
        if (!isValid) return;
        const url = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = url;
        a.download = 'barcode.png';
        a.click();
    });

    render();
}
