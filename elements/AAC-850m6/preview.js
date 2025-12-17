function(instance, properties) {
    const container = document.createElement('div');
    const size = properties.size || 200;
    const fgColor = properties.foreground_color || '#000000';
    const bgColor = properties.background_color || '#ffffff';
    
    container.style.cssText = `
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: ${bgColor};
    `;

    // Create a simple QR-like preview pattern
    const preview = document.createElement('div');
    preview.style.cssText = `
        width: ${Math.min(size, 150)}px;
        height: ${Math.min(size, 150)}px;
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        grid-template-rows: repeat(7, 1fr);
        gap: 2px;
        padding: 10px;
    `;

    // QR-like pattern
    const pattern = [
        1,1,1,0,1,1,1,
        1,0,1,0,1,0,1,
        1,1,1,0,1,1,1,
        0,0,0,0,0,0,0,
        1,1,1,0,1,0,1,
        1,0,1,0,0,1,0,
        1,1,1,0,1,0,1
    ];

    pattern.forEach(cell => {
        const div = document.createElement('div');
        div.style.cssText = `
            background-color: ${cell ? fgColor : bgColor};
            border-radius: 1px;
        `;
        preview.appendChild(div);
    });

    container.appendChild(preview);
    instance.canvas.append(container);
}


