/*
Graffiti efekt põhineb projektile graffiti-js
Autor: Danil Speransky
Allikas: https://github.com/speranskydanil/graffiti-js

Lehtedevahelised nupud teinud Remo Sõmer AI abiga.
*/



// Lehtedevahelised nupud
document.querySelectorAll('button[data-href]').forEach((button) => {
    button.addEventListener('click', () => {
        window.location.href = button.dataset.href;
    });
});

// Spreivärvi aken (töötab ainult lehel, kus on #spray-canvas)
const canvas = document.getElementById('spray-canvas');

if (canvas) {
    const ctx = canvas.getContext('2d');
    const swatches = document.querySelectorAll('.color-swatch');
    const sizeSlider = document.getElementById('brush-size');
    const clearBtn = document.getElementById('clear-wall');
    const saveBtn = document.getElementById('save-art');

    let currentColor = '#FCE883';
    let isSpraying = false;
    let lastPos = null;
    let sprayInterval = null;

    // Loome telliskivimustri ka pildi salvestamise jaoks
    function createBrickPattern() {
        const tile = document.createElement('canvas');
        tile.width = 64;
        tile.height = 36;
        const tCtx = tile.getContext('2d');

        // Vuugisegu taust
        tCtx.fillStyle = '#4f4745';
        tCtx.fillRect(0, 0, 64, 36);

        // Esimene rida telliseid
        tCtx.fillStyle = '#766e6c';
        tCtx.fillRect(2, 2, 28, 14);
        tCtx.fillStyle = '#706866';
        tCtx.fillRect(34, 2, 28, 14);

        // Teine rida nihkega
        tCtx.fillStyle = '#696260';
        tCtx.fillRect(18, 20, 28, 14);
        tCtx.fillStyle = '#6b6360';
        tCtx.fillRect(0, 20, 14, 14);
        tCtx.fillRect(50, 20, 14, 14);

        // Kerge krohvi-/kivitekstuur
        for (let i = 0; i < 90; i++) {
            tCtx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.08)';
            tCtx.fillRect(Math.random() * 64, Math.random() * 36, 1.5, 1.5);
        }

        return tile;
    }

    const brickTile = createBrickPattern();
    canvas.style.backgroundImage = `url(${brickTile.toDataURL()})`;
    canvas.style.backgroundSize = '64px 36px';

    function resizeCanvas() {
        const rect = canvas.getBoundingClientRect();
        const temp = document.createElement('canvas');
        temp.width = canvas.width;
        temp.height = canvas.height;
        temp.getContext('2d').drawImage(canvas, 0, 0);

        canvas.width = rect.width;
        canvas.height = rect.height;
        ctx.drawImage(temp, 0, 0);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    swatches.forEach((swatch) => {
        swatch.addEventListener('click', () => {
            swatches.forEach((s) => s.classList.remove('active'));
            swatch.classList.add('active');
            currentColor = swatch.dataset.color;
        });
    });

    function getPos(e) {
        const rect = canvas.getBoundingClientRect();
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    }

    function sprayAt(x, y) {
        const radius = Number(sizeSlider.value);
        const density = radius * 2.5;
        ctx.fillStyle = currentColor;

        for (let i = 0; i < density; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = Math.random() * Math.random() * radius;
            const px = x + Math.cos(angle) * dist;
            const py = y + Math.sin(angle) * dist;

            ctx.globalAlpha = 0.25 + Math.random() * 0.45;
            ctx.fillRect(px, py, 1.8, 1.8);
        }
        ctx.globalAlpha = 1;
    }

    canvas.addEventListener('pointerdown', (e) => {
        canvas.setPointerCapture(e.pointerId);
        isSpraying = true;
        lastPos = getPos(e);
        sprayAt(lastPos.x, lastPos.y);

        sprayInterval = setInterval(() => {
            if (isSpraying && lastPos) {
                sprayAt(lastPos.x, lastPos.y);
            }
        }, 25);
    });

    canvas.addEventListener('pointermove', (e) => {
        if (!isSpraying) return;
        const pos = getPos(e);
        const dx = pos.x - lastPos.x;
        const dy = pos.y - lastPos.y;
        const steps = Math.max(1, Math.floor(Math.hypot(dx, dy) / 4));

        for (let i = 0; i <= steps; i++) {
            sprayAt(lastPos.x + (dx * i) / steps, lastPos.y + (dy * i) / steps);
        }
        lastPos = pos;
    });

    function stopSpraying() {
        isSpraying = false;
        lastPos = null;
        clearInterval(sprayInterval);
    }

    canvas.addEventListener('pointerup', stopSpraying);
    canvas.addEventListener('pointercancel', stopSpraying);

    clearBtn.addEventListener('click', () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    });

    saveBtn.addEventListener('click', () => {
        const exportCanvas = document.createElement('canvas');
        exportCanvas.width = canvas.width;
        exportCanvas.height = canvas.height;
        const eCtx = exportCanvas.getContext('2d');

        const pattern = eCtx.createPattern(brickTile, 'repeat');
        eCtx.fillStyle = pattern;
        eCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
        eCtx.drawImage(canvas, 0, 0);

        const link = document.createElement('a');
        link.download = 'tartu-tanavakunst.png';
        link.href = exportCanvas.toDataURL('image/png');
        link.click();
    });
}
