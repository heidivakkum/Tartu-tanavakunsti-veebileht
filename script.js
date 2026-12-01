/*
Graffiti efekt põhineb projektile graffiti-js
Autor: Danil Speransky
Allikas: https://github.com/speranskydanil/graffiti-js

Lehtedevahelised nupud teinud Remo Sõmer Google Gemini abiga.
*/

// Lehtedevahelised nupud
document.querySelectorAll('button[data-href]').forEach((button) => {

    // Avab lehe, mis on määratud data-href atribuudis
    button.addEventListener('click', () => {
        window.location.href = button.dataset.href;
    });

});

// Spreivärvi aken (töötab ainult lehel, kus on #spray-canvas)
const canvas = document.getElementById('spray-canvas');

if (canvas) {

    // Lõuendi 2D joonistuskontekst
    const ctx = canvas.getContext('2d');

    // Värvivaliku nupud
    const swatches = document.querySelectorAll('.color-swatch');

    // Pihusti suuruse liugur
    const sizeSlider = document.getElementById('brush-size');

    // Kustutamise nupp
    const clearBtn = document.getElementById('clear-wall');

    // Salvestamise nupp
    const saveBtn = document.getElementById('save-art');

    // Vaikimisi pihustusvärv
    let currentColor = '#FCE883';

    // Kas kasutaja joonistab parajasti
    let isSpraying = false;

    // Kursori viimane asukoht
    let lastPos = null;

    // Pihustamise taimer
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

            tCtx.fillStyle =
                Math.random() > 0.5
                    ? 'rgba(255,255,255,0.04)'
                    : 'rgba(0,0,0,0.08)';

            tCtx.fillRect(
                Math.random() * 64,
                Math.random() * 36,
                1.5,
                1.5
            );
        }

        return tile;
    }

    // Loob tellismustri
    const brickTile = createBrickPattern();

    // Määrab mustri lõuendi taustaks
    canvas.style.backgroundImage = `url(${brickTile.toDataURL()})`;
    canvas.style.backgroundSize = '64px 36px';

    // Kohandab lõuendi mõõtmeid ekraani suuruse järgi
    function resizeCanvas() {

        const rect = canvas.getBoundingClientRect();

        // Ajutine lõuend olemasoleva joonistuse säilitamiseks
        const temp = document.createElement('canvas');
        temp.width = canvas.width;
        temp.height = canvas.height;

        temp.getContext('2d').drawImage(canvas, 0, 0);

        canvas.width = rect.width;
        canvas.height = rect.height;

        // Taastab varem joonistatud sisu
        ctx.drawImage(temp, 0, 0);
    }

    // Käivitab lõuendi suuruse seadistamise lehe avamisel
    resizeCanvas();

    // Kohandab suurust akna mõõtmete muutumisel
    window.addEventListener('resize', resizeCanvas);

    // Värvivaliku nupud
    swatches.forEach((swatch) => {

        swatch.addEventListener('click', () => {

            // Eemaldab aktiivse oleku kõigilt värvidelt
            swatches.forEach((s) => s.classList.remove('active'));

            // Märgib valitud värvi aktiivseks
            swatch.classList.add('active');

            // Salvestab kasutaja valitud värvi
            currentColor = swatch.dataset.color;
        });

    });

    // Leiab kursori asukoha lõuendil
    function getPos(e) {

        const rect = canvas.getBoundingClientRect();

        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    }

    // Joonistab pihustiefekti etteantud asukohta
    function sprayAt(x, y) {

        const radius = Number(sizeSlider.value);

        // Arvutab pihustatavate punktide hulga
        const density = radius * 2.5;

        ctx.fillStyle = currentColor;

        // Loob hulga juhuslikke värvipunkte
        for (let i = 0; i < density; i++) {

            const angle = Math.random() * Math.PI * 2;
            const dist = Math.random() * Math.random() * radius;

            const px = x + Math.cos(angle) * dist;
            const py = y + Math.sin(angle) * dist;

            // Muudab punktide läbipaistvust realistlikuma tulemuse jaoks
            ctx.globalAlpha = 0.25 + Math.random() * 0.45;

            ctx.fillRect(px, py, 1.8, 1.8);
        }

        // Taastab tavapärase läbipaistvuse
        ctx.globalAlpha = 1;
    }

    // Käivitub hiire või sõrmega vajutamisel
    canvas.addEventListener('pointerdown', (e) => {

        canvas.setPointerCapture(e.pointerId);

        isSpraying = true;

        // Salvestab vajutuse asukoha
        lastPos = getPos(e);

        // Joonistab esimese värvipilve
        sprayAt(lastPos.x, lastPos.y);

        // Jätkab pihustamist seni, kuni kasutaja hoiab nuppu all
        sprayInterval = setInterval(() => {

            if (isSpraying && lastPos) {
                sprayAt(lastPos.x, lastPos.y);
            }

        }, 25);
    });

    // Käivitub kursori liikumisel joonistamise ajal
    canvas.addEventListener('pointermove', (e) => {

        if (!isSpraying) return;

        const pos = getPos(e);

        // Arvutab liikumise X- ja Y-suunas
        const dx = pos.x - lastPos.x;
        const dy = pos.y - lastPos.y;

        // Leiab vajalike vahepunktide arvu
        const steps = Math.max(
            1,
            Math.floor(Math.hypot(dx, dy) / 4)
        );

        // Täidab vahepealsed punktid, et joon oleks sujuv
        for (let i = 0; i <= steps; i++) {

            sprayAt(
                lastPos.x + (dx * i) / steps,
                lastPos.y + (dy * i) / steps
            );
        }

        // Salvestab kursori uue asukoha
        lastPos = pos;
    });

    // Lõpetab pihustamise
    function stopSpraying() {

        isSpraying = false;
        lastPos = null;

        // Peatab pihustamise taimeri
        clearInterval(sprayInterval);
    }

    // Käivitub hiirenupu vabastamisel
    canvas.addEventListener('pointerup', stopSpraying);

    // Käivitub juhul, kui puutesündmus katkeb
    canvas.addEventListener('pointercancel', stopSpraying);

    // Kustutab kogu joonistuse
    clearBtn.addEventListener('click', () => {

        ctx.clearRect(0, 0, canvas.width, canvas.height);
    });

    // Salvestab loodud graffiti PNG-pildina
    saveBtn.addEventListener('click', () => {

        // Loob eraldi lõuendi eksportimiseks
        const exportCanvas = document.createElement('canvas');

        exportCanvas.width = canvas.width;
        exportCanvas.height = canvas.height;

        const eCtx = exportCanvas.getContext('2d');

        // Lisab telliskivimustri taustaks
        const pattern = eCtx.createPattern(brickTile, 'repeat');
        eCtx.fillStyle = pattern;

        eCtx.fillRect(
            0,
            0,
            exportCanvas.width,
            exportCanvas.height
        );

        // Lisab kasutaja joonistuse tellisseina peale
        eCtx.drawImage(canvas, 0, 0);

        // Loob allalaadimislingi
        const link = document.createElement('a');

        // Määrab faili nime
        link.download = 'tartu-tanavakunst.png';

        // Teisendab pildi PNG-vormingusse
        link.href = exportCanvas.toDataURL('image/png');

        // Käivitab faili allalaadimise
        link.click();
    });
}