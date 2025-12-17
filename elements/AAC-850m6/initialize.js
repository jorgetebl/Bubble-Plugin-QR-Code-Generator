function(instance, context) {
    if (!instance || !instance.canvas) {
        console.error('QR Code Generator: Invalid instance or canvas');
        return;
    }

    if (!instance.data) {
        instance.data = {};
    }

    // Create container
    const container = document.createElement('div');
    container.className = 'qr-code-container';
    container.style.cssText = `
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
    `;

    const canvas = document.createElement('canvas');
    canvas.className = 'qr-code-canvas';
    container.appendChild(canvas);

    // Logo container (optional)
    const logoContainer = document.createElement('div');
    logoContainer.className = 'qr-logo-container';
    logoContainer.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: white;
        padding: 5px;
        border-radius: 8px;
        display: none;
    `;
    container.appendChild(logoContainer);

    instance.canvas.append(container);
    instance.data.canvas = canvas;
    instance.data.logoContainer = logoContainer;
    instance.data.container = container;

    // Load QRCode library dynamically
    if (!window.QRCode) {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js';
        script.onload = function() {
            instance.data.libraryLoaded = true;
            if (instance.data.pendingContent) {
                generateQR(instance);
            }
        };
        document.head.appendChild(script);
    } else {
        instance.data.libraryLoaded = true;
    }
}

function generateQR(instance) {
    if (!instance.data.libraryLoaded || !window.QRCode) return;
    
    const content = instance.data.content || '';
    if (!content) return;

    const canvas = instance.data.canvas;
    const size = instance.data.size || 200;
    const fgColor = instance.data.foregroundColor || '#000000';
    const bgColor = instance.data.backgroundColor || '#ffffff';
    const errorCorrection = instance.data.errorCorrection || 'M';

    const errorCorrectionMap = {
        'L': QRCode.ErrorCorrectionLevel ? QRCode.ErrorCorrectionLevel.L : 1,
        'M': QRCode.ErrorCorrectionLevel ? QRCode.ErrorCorrectionLevel.M : 0,
        'Q': QRCode.ErrorCorrectionLevel ? QRCode.ErrorCorrectionLevel.Q : 3,
        'H': QRCode.ErrorCorrectionLevel ? QRCode.ErrorCorrectionLevel.H : 2
    };

    QRCode.toCanvas(canvas, content, {
        width: size,
        height: size,
        color: {
            dark: fgColor,
            light: bgColor
        },
        errorCorrectionLevel: errorCorrection
    }, function(error) {
        if (error) {
            console.error('QR generation error:', error);
            return;
        }

        // Add logo if provided
        if (instance.data.logoUrl) {
            const ctx = canvas.getContext('2d');
            const logo = new Image();
            logo.crossOrigin = 'anonymous';
            logo.onload = function() {
                const logoSize = (instance.data.logoSize || 20) / 100 * size;
                const logoX = (size - logoSize) / 2;
                const logoY = (size - logoSize) / 2;
                
                // Draw white background for logo
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(logoX - 5, logoY - 5, logoSize + 10, logoSize + 10);
                
                // Draw logo
                ctx.drawImage(logo, logoX, logoY, logoSize, logoSize);
                
                finishGeneration(instance, canvas);
            };
            logo.src = instance.data.logoUrl;
        } else {
            finishGeneration(instance, canvas);
        }
    });
}

function finishGeneration(instance, canvas) {
    const dataUrl = canvas.toDataURL('image/png');
    instance.publishState('qr_data_url', dataUrl);
    instance.publishState('is_generated', true);
    instance.triggerEvent('on_qr_generated');
}


