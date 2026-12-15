export function init() {
    const dropzone = document.getElementById('qr-scan-dropzone');
    const fileInput = document.getElementById('qr-scan-input');
    const workspace = document.getElementById('qr-scan-workspace');
    const canvas = document.getElementById('qr-scan-canvas');
    const output = document.getElementById('qr-scan-output');
    const reset = document.getElementById('qr-scan-btn-reset');
    const resetAllBtn = document.getElementById('qr-btn-reset-all');
    const copy = document.getElementById('qr-scan-btn-copy');
    const openLink = document.getElementById('qr-scan-btn-open');
    const cameraBtn = document.getElementById('qr-btn-camera');
    const cameraStop = document.getElementById('qr-btn-camera-stop');
    const cameraContainer = document.getElementById('camera-container');
    const video = document.getElementById('camera-preview');

    let stream = null;
    let cameraInterval = null;

    if (!fileInput) return;

    const toolWorkspace = dropzone ? dropzone.closest('.tool-workspace') : null;
    let errBox = document.getElementById('qr-scan-error');
    if (!errBox && toolWorkspace) {
        errBox = document.createElement('div');
        errBox.id = 'qr-scan-error';
        errBox.className = 'status-msg error';
        errBox.style.display = 'none';
        toolWorkspace.prepend(errBox);
    }

    function clearError() {
        if (errBox) {
            errBox.style.display = 'none';
            errBox.textContent = '';
        }
    }

    function showError(msg) {
        if (errBox) {
            errBox.textContent = msg;
            errBox.style.display = 'block';
        }
    }

    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) process(e.target.files[0]);
    });

    reset.addEventListener('click', stopAll);
    if (resetAllBtn) resetAllBtn.addEventListener('click', stopAll);

    copy.addEventListener('click', () => {
        if (!output.value) return;
        navigator.clipboard.writeText(output.value).then(() => alert('Copied to clipboard!')).catch(() => alert('Failed to copy to clipboard.'));
    });

    cameraBtn.addEventListener('click', async () => {
        clearError();
        try {
            stopAll();
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error('Camera API is unavailable in this browser or context.');
            }
            stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
            video.srcObject = stream;
            video.setAttribute('playsinline', true);
            video.play();
            cameraContainer.style.display = 'flex';
            dropzone.style.display = 'none';

            cameraInterval = setInterval(() => {
                if (video.readyState === video.HAVE_ENOUGH_DATA) {
                    const ctx = canvas.getContext('2d');
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                    if (typeof jsQR !== 'undefined') {
                        const code = jsQR(imgData.data, imgData.width, imgData.height, { inversionAttempts: 'dontInvert' });
                        if (code) {
                            output.value = code.data;
                            stopCameraStream();
                            cameraContainer.style.display = 'none';
                            workspace.style.display = 'flex';
                            updateOpenLink(code.data);
                        }
                    }
                }
            }, 300);
        } catch (e) {
            stopCameraStream();
            if (e && (e.name === 'NotAllowedError' || e.name === 'PermissionDeniedError')) {
                showError('Camera permission denied. Please allow camera access in your browser settings.');
            } else if (e && (e.name === 'NotFoundError' || e.name === 'DevicesNotFoundError')) {
                showError('No camera device found on this system.');
            } else {
                showError('Camera unavailable: ' + (e && e.message ? e.message : 'permissions denied, no camera device found, or blocked by browser.'));
            }
        }
    });

    cameraStop.addEventListener('click', stopCameraStream);

    function stopCameraStream() {
        if (stream) {
            stream.getTracks().forEach(t => t.stop());
            stream = null;
        }
        if (video.srcObject) {
            video.srcObject = null;
        }
        if (cameraInterval) {
            clearInterval(cameraInterval);
            cameraInterval = null;
        }
        cameraContainer.style.display = 'none';
        dropzone.style.display = 'flex';
    }

    function stopAll() {
        stopCameraStream();
        clearError();
        fileInput.value = '';
        output.value = '';
        if (canvas) {
            const ctx = canvas.getContext('2d');
            if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
        workspace.style.display = 'none';
        dropzone.style.display = 'flex';
        openLink.style.display = 'none';
    }

    function updateOpenLink(text) {
        if (text.startsWith('http://') || text.startsWith('https://')) {
            openLink.href = text;
            openLink.style.display = 'inline-block';
        } else {
            openLink.style.display = 'none';
        }
    }

    function process(file) {
        clearError();
        if (!file.type.startsWith('image/')) {
            showError(`Unsupported file "${file.name}". Please upload a valid image file (PNG, JPG, WebP, GIF).`);
            fileInput.value = '';
            return;
        }

        const reader = new FileReader();
        reader.onerror = () => {
            showError('Failed to read the uploaded file.');
            fileInput.value = '';
        };
        reader.onload = function(evt) {
            const img = new Image();
            img.onerror = () => {
                showError(`Invalid or corrupted image "${file.name}". Please upload a valid QR code image.`);
                fileInput.value = '';
            };
            img.src = evt.target.result;
            img.onload = () => {
                const ctx = canvas.getContext('2d');
                canvas.width = img.naturalWidth || 300;
                canvas.height = img.naturalHeight || 300;
                ctx.drawImage(img, 0, 0);

                const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                let decoded = '';

                if (typeof jsQR !== 'undefined') {
                    const code = jsQR(imgData.data, imgData.width, imgData.height);
                    decoded = code ? code.data : 'Failed to scan QR matrix. Please make sure the image is clear.';
                } else {
                    showError('QR scanner library failed to load.');
                    return;
                }

                output.value = decoded;
                dropzone.style.display = 'none';
                workspace.style.display = 'flex';
                updateOpenLink(decoded);
            };
        };
        reader.readAsDataURL(file);
    }
}
