/* =============================================
   LLUVIA DE CORAZONES
   ============================================= */
(function () {
    const canvas = document.getElementById('heartsCanvas');
    const ctx = canvas.getContext('2d');

    // Colores del degradado rosa/rojo
    const COLORS = [
        'rgba(255, 182, 193, 0.7)',
        'rgba(220, 80,  120, 0.5)',
        'rgba(255, 105, 150, 0.6)',
        'rgba(255, 220, 230, 0.4)',
        'rgba(180,  50,  90, 0.45)',
        'rgba(255, 240, 245, 0.35)',
    ];

    let hearts = [];
    let W, H;

    function resize() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    // Dibuja un corazón centrado en (x, y) con tamaño s
    function drawHeart(x, y, s, color, rotation) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);
        ctx.scale(s, s);
        ctx.beginPath();
        // Curva clásica de corazón
        ctx.moveTo(0, -0.25);
        ctx.bezierCurveTo(0.5, -0.9, 1.2, 0.1, 0, 0.8);
        ctx.bezierCurveTo(-1.2, 0.1, -0.5, -0.9, 0, -0.25);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
        ctx.restore();
    }

    function randomHeart() {
        return {
            x: Math.random() * W,
            y: -20 - Math.random() * 80,         // empieza sobre la pantalla
            size: 6 + Math.random() * 18,           // tamaño variado
            speed: 0.4 + Math.random() * 1.2,         // velocidad de caída
            drift: (Math.random() - 0.5) * 0.6,       // deriva horizontal suave
            rotation: (Math.random() - 0.5) * 0.4,
            rotSpeed: (Math.random() - 0.5) * 0.012,
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
            wobble: Math.random() * Math.PI * 2,
            wobbleSpeed: 0.02 + Math.random() * 0.02,
        };
    }

    // Poblar con corazones iniciales repartidos en pantalla
    for (let i = 0; i < 55; i++) {
        const h = randomHeart();
        h.y = Math.random() * H;   // posición inicial aleatoria en Y
        hearts.push(h);
    }

    function animate() {
        ctx.clearRect(0, 0, W, H);

        hearts.forEach(function (h) {
            // Movimiento
            h.wobble += h.wobbleSpeed;
            h.x += h.drift + Math.sin(h.wobble) * 0.5;
            h.y += h.speed;
            h.rotation += h.rotSpeed;

            drawHeart(h.x, h.y, h.size, h.color, h.rotation);

            // Reutilizar cuando sale por abajo
            if (h.y > H + 30) {
                const n = randomHeart();
                h.x = n.x;
                h.y = n.y;
                h.size = n.size;
                h.speed = n.speed;
                h.drift = n.drift;
                h.rotation = n.rotation;
                h.rotSpeed = n.rotSpeed;
                h.color = n.color;
                h.wobble = n.wobble;
            }
        });

        requestAnimationFrame(animate);
    }
    animate();
})();


/* =============================================
   LÓGICA DEL SOBRE
   ============================================= */
(function () {
    const paper = document.getElementById('lcPaper');
    const envGroup = document.getElementById('lcEnvGroup');
    const flap = document.getElementById('lcFlap');
    const body = document.getElementById('lcBody');
    const hint = document.getElementById('lcHint');

    let isOpen = false;
    let busy = false;

    function openCard() {
        if (busy || isOpen) return;
        busy = true;
        isOpen = true;

        flap.style.transition = 'transform 0.65s cubic-bezier(0.4,0,0.2,1) 0s';
        paper.style.transition = 'transform 0.85s cubic-bezier(0.34,1.05,0.64,1) 0.2s';
        envGroup.style.transition = 'opacity 0.35s ease 0.65s';

        requestAnimationFrame(function () {
            flap.style.transform = 'perspective(700px) rotateX(-175deg)';
            paper.style.transform = 'translateY(-200px)';
            envGroup.style.opacity = '0';
            envGroup.style.pointerEvents = 'none';
        });

        setTimeout(function () {
            paper.style.pointerEvents = 'auto';
            paper.style.cursor = 'pointer';
            hint.textContent = 'Toca el papel para guardarlo ↓';
            busy = false;
        }, 1050);
    }

    function closeCard() {
        if (busy || !isOpen) return;
        busy = true;
        isOpen = false;

        paper.style.pointerEvents = 'none';
        paper.style.cursor = 'default';

        envGroup.style.transition = 'opacity 0.35s ease 0s';
        flap.style.transition = 'transform 0.65s cubic-bezier(0.4,0,0.2,1) 0.3s';
        paper.style.transition = 'transform 0.85s cubic-bezier(0.34,1.05,0.64,1) 0.35s';

        requestAnimationFrame(function () {
            envGroup.style.opacity = '1';
            envGroup.style.pointerEvents = 'auto';
            flap.style.transform = '';
            paper.style.transform = '';
        });

        setTimeout(function () {
            hint.textContent = 'Toca el sobre para abrir ↑';
            busy = false;
        }, 1300);
    }

    envGroup.addEventListener('click', openCard);
    envGroup.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openCard();
        }
    });

    paper.addEventListener('click', function (e) {
        if (body.contains(e.target)) return;
        closeCard();
    });
})();