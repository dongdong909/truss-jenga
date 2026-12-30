/**
 * Clean QR Code Helper (uses qrcode-generator when online, graceful fallback otherwise)
 */
window.QRHelper = {
  render(container, text) {
    if (!container) return;
    container.innerHTML = '';

    if (typeof window.qrcode === 'function') {
      try {
        const qr = window.qrcode(0, 'M');
        qr.addData(text);
        qr.make();
        const svgStr = qr.createSvgTag({ cellSize: 5, margin: 2, scalable: true });
        container.innerHTML = svgStr;
        const svg = container.querySelector('svg');
        if (svg) {
          svg.style.width = '100%';
          svg.style.height = '100%';
          svg.style.display = 'block';
        }
        return;
      } catch (e) {
        console.warn('QR local render failed:', e);
      }
    }

    container.innerHTML = `<div class="qr-fallback">離線模式<br>請直接輸入房號</div>`;
  }
};
