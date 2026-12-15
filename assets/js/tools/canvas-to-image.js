export function init() {
    const canvas = document.getElementById('paint-canvas');
    const color = document.getElementById('paint-color');
    const width = document.getElementById('paint-width');
    const formatSelect = document.getElementById('paint-format');
    const clear = document.getElementById('paint-btn-clear');
    const download = document.getElementById('paint-btn-download');

    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let drawing = false;

    function getCanvasCoords(e) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = rect.width ? (canvas.width / rect.width) : 1;
        const scaleY = rect.height ? (canvas.height / rect.height) : 1;
        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY
        };
    }

    canvas.addEventListener('pointerdown', startDraw);
    canvas.addEventListener('pointermove', draw);
    canvas.addEventListener('pointerup', stopDraw);
    canvas.addEventListener('pointercancel', stopDraw);
    canvas.addEventListener('pointerleave', stopDraw);

    function startDraw(e) {
        e.preventDefault();
        drawing = true;
        const { x, y } = getCanvasCoords(e);
        ctx.beginPath();
        ctx.moveTo(x, y);
    }

    function draw(e) {
        if (!drawing) return;
        e.preventDefault();
        ctx.strokeStyle = color.value;
        ctx.lineWidth = parseInt(width.value, 10) || 5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const { x, y } = getCanvasCoords(e);
        ctx.lineTo(x, y);
        ctx.stroke();
    }

    function stopDraw() {
        drawing = false;
    }

    clear.addEventListener('click', () => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    });

    download.addEventListener('click', () => {
        const mime = formatSelect ? formatSelect.value : 'image/png';
        const ext = mime === 'image/jpeg' ? 'jpg' : 'png';
        const a = document.createElement('a');
        a.href = mime === 'image/jpeg' ? canvas.toDataURL('image/jpeg', 0.92) : canvas.toDataURL('image/png');
        a.download = 'drawing.' + ext;
        a.click();
    });

    // Init canvas with white fill
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}
