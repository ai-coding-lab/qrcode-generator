document.addEventListener('DOMContentLoaded', () => {
  const textInput = document.getElementById('text-input');
  const charCount = document.getElementById('char-count');
  const sizeSelect = document.getElementById('size-select');
  const fgColor = document.getElementById('fg-color');
  const bgColor = document.getElementById('bg-color');
  const qrcodeContainer = document.getElementById('qrcode-container');
  const urlDisplay = document.getElementById('url-display');
  const urlLink = document.getElementById('url-link');
  const downloadPngBtn = document.getElementById('download-png');
  const downloadSvgBtn = document.getElementById('download-svg');

  let currentCanvas = null;
  let debounceTimer = null;

  // URL detection regex
  const urlRegex = /^(https?:\/\/|www\.)[^\s]+$/i;

  // Event listeners
  textInput.addEventListener('input', () => {
    charCount.textContent = textInput.value.length;
    debounceUpdate();
  });

  sizeSelect.addEventListener('change', updateQRCode);
  fgColor.addEventListener('input', debounceUpdate);
  bgColor.addEventListener('input', debounceUpdate);
  downloadPngBtn.addEventListener('click', downloadPNG);
  downloadSvgBtn.addEventListener('click', downloadSVG);

  function debounceUpdate() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(updateQRCode, 150);
  }

  function updateQRCode() {
    const text = textInput.value.trim();

    if (!text) {
      qrcodeContainer.innerHTML = '<p class="placeholder-text">テキストを入力するとQRコードが表示されます</p>';
      urlDisplay.classList.add('hidden');
      downloadPngBtn.disabled = true;
      downloadSvgBtn.disabled = true;
      currentCanvas = null;
      return;
    }

    const size = parseInt(sizeSelect.value, 10);
    const foreground = fgColor.value;
    const background = bgColor.value;

    try {
      // Generate QR code (type 0 = auto-detect)
      const qr = qrcode(0, 'M');
      qr.addData(text);
      qr.make();

      // Create canvas
      const moduleCount = qr.getModuleCount();
      const cellSize = Math.floor(size / moduleCount);
      const actualSize = cellSize * moduleCount;

      const canvas = document.createElement('canvas');
      canvas.width = actualSize;
      canvas.height = actualSize;
      const ctx = canvas.getContext('2d');

      // Draw background
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, actualSize, actualSize);

      // Draw QR code modules
      ctx.fillStyle = foreground;
      for (let row = 0; row < moduleCount; row++) {
        for (let col = 0; col < moduleCount; col++) {
          if (qr.isDark(row, col)) {
            ctx.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
          }
        }
      }

      qrcodeContainer.innerHTML = '';
      qrcodeContainer.appendChild(canvas);
      currentCanvas = canvas;
      downloadPngBtn.disabled = false;
      downloadSvgBtn.disabled = false;

    } catch (e) {
      qrcodeContainer.innerHTML = '<p class="placeholder-text">QRコードの生成に失敗しました</p>';
      console.error(e);
      downloadPngBtn.disabled = true;
      downloadSvgBtn.disabled = true;
      currentCanvas = null;
    }

    // URL detection and display
    if (isURL(text)) {
      const url = text.startsWith('http') ? text : 'https://' + text;
      urlLink.href = url;
      urlLink.textContent = text;
      urlDisplay.classList.remove('hidden');
    } else {
      urlDisplay.classList.add('hidden');
    }
  }

  function isURL(text) {
    return urlRegex.test(text);
  }

  function downloadPNG() {
    if (!currentCanvas) return;

    const link = document.createElement('a');
    link.download = 'qrcode.png';
    link.href = currentCanvas.toDataURL('image/png');
    link.click();
  }

  function downloadSVG() {
    const text = textInput.value.trim();
    if (!text) return;

    const size = parseInt(sizeSelect.value, 10);
    const foreground = fgColor.value;
    const background = bgColor.value;

    try {
      const qr = qrcode(0, 'M');
      qr.addData(text);
      qr.make();

      const moduleCount = qr.getModuleCount();
      const cellSize = size / moduleCount;

      let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`;
      svg += `<rect width="100%" height="100%" fill="${background}"/>`;

      for (let row = 0; row < moduleCount; row++) {
        for (let col = 0; col < moduleCount; col++) {
          if (qr.isDark(row, col)) {
            svg += `<rect x="${col * cellSize}" y="${row * cellSize}" width="${cellSize}" height="${cellSize}" fill="${foreground}"/>`;
          }
        }
      }
      svg += '</svg>';

      const blob = new Blob([svg], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = 'qrcode.svg';
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);

    } catch (e) {
      console.error(e);
    }
  }
});
