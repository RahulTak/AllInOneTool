export function init() {
    const dropzone = document.getElementById('eps-dropzone');
    const input = document.getElementById('eps-input');
    const workspace = document.getElementById('eps-workspace');
    const fileName = document.getElementById('eps-file-name');
    const reset = document.getElementById('eps-btn-reset');
    const convert = document.getElementById('eps-btn-convert');

    if (!input) return;

    const statusContainer = fileName ? fileName.parentElement : null;

    input.addEventListener('change', (e) => {
        if (e.target.files.length > 0) process(e.target.files[0]);
    });

    reset.addEventListener('click', () => {
        input.value = '';
        if (statusContainer) {
            statusContainer.innerHTML = 'EPS file loaded: <strong id="eps-file-name">-</strong>';
        }
        if (convert) convert.disabled = false;
        workspace.style.display = 'none';
        dropzone.style.display = 'flex';
    });

    convert.addEventListener('click', () => {
        alert('True PostScript/EPS vector rasterization is not supported purely in the browser because it requires a full PostScript interpreter (such as Ghostscript). Please convert the EPS file to SVG or PDF using desktop software and use our SVG to PNG or PDF to JPG tools.');
    });

    function process(file) {
        if (!/\.eps$/i.test(file.name)) {
            alert('Please upload a valid EPS file (.eps).');
            input.value = '';
            return;
        }

        const reader = new FileReader();
        reader.onerror = () => {
            alert('Failed to read the EPS file.');
            input.value = '';
        };
        reader.onload = (e) => {
            const header = String(e.target.result || '').slice(0, 64);
            if (!header.includes('%!PS-Adobe')) {
                alert('The selected file does not appear to be a valid PostScript/EPS document.');
                input.value = '';
                return;
            }

            if (statusContainer) {
                statusContainer.innerHTML = `
                    <div class="status-msg warning" style="justify-content:center; flex-direction:column; gap:0.4rem;">
                        <strong>Browser Limitation: Client-Side EPS Rendering Unsupported</strong>
                        <span>File verified: <code>${file.name}</code>. Full PostScript/EPS vector rendering requires a server-side or native PostScript engine (e.g. Ghostscript) and cannot be faithfully rasterized purely inside the browser.</span>
                    </div>
                `;
            }
            if (convert) convert.disabled = true;
            dropzone.style.display = 'none';
            workspace.style.display = 'flex';
        };
        reader.readAsText(file.slice(0, 128));
    }
}
