function(instance, properties, context) {
    instance.data.content = properties.content || '';
    instance.data.size = properties.size || 200;
    instance.data.foregroundColor = properties.foreground_color || '#000000';
    instance.data.backgroundColor = properties.background_color || '#ffffff';
    instance.data.errorCorrection = properties.error_correction || 'M';
    instance.data.logoUrl = properties.logo_url || '';
    instance.data.logoSize = properties.logo_size || 20;

    // Set canvas size
    if (instance.data.canvas) {
        const size = instance.data.size;
        instance.data.canvas.style.width = size + 'px';
        instance.data.canvas.style.height = size + 'px';
    }

    if (instance.data.libraryLoaded) {
        generateQR(instance);
    } else {
        instance.data.pendingContent = true;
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
                
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(logoX - 5, logoY - 5, logoSize + 10, logoSize + 10);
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


