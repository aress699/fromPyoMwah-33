window.requestAnimationFrame =
    window.__requestAnimationFrame ||
    window.requestAnimationFrame ||
    window.webkitRequestAnimationFrame ||
    window.mozRequestAnimationFrame ||
    window.oRequestAnimationFrame ||
    window.msRequestAnimationFrame ||
    function (callback) {
        return window.setTimeout(callback, 16);
    };

(() => {
    const canvas = document.getElementById("heart");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    const mobile = /android|webos|iphone|ipad|blackberry|iemobile|opera mini|ios/i
        .test(navigator.userAgent);

    let width, height;
    let time = 0;

    const rand = Math.random;

    let particles = [];
    let targets = [];
    let fireworks = [];

    const traceCount = mobile ? 9 : 8;
    const traceK = 1;

    //Resize canvas
    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);

        width = window.innerWidth;
        height = window.innerHeight;

        canvas.width = width * dpr;
        canvas.height = height * dpr;

        canvas.style.width = width + "px";
        canvas.style.height = height + "px";

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        buildTextTargets();
    }

    //text particle
    function buildTextTargets() {
        const off = document.createElement("canvas");

        off.width = width;
        off.height = height;

        const octx = off.getContext("2d");

        octx.clearRect(0, 0, width, height);

        let fontSize = Math.min(width * 0.10, height * 0.15, 100);

        if (mobile) {
            fontSize = Math.min(width * 0.14, height * 0.11, 65);
        }

        octx.textAlign = "center";
        octx.textBaseline = "middle";
        octx.fillStyle = "#162657";
        octx.strokeStyle = "#0c1250";
        octx.lineJoin = "round";

        octx.font = `900 ${fontSize}px Arial Black, sans-serif`;
        octx.lineWidth = 2;
        octx.strokeText("Happy New Year!", width / 2, height * 0.42);
        octx.fillText("Happy New Year!", width / 2, height * 0.42);

        octx.font = `900 ${fontSize * 0.75}px Arial Black, sans-serif`;
        octx.lineWidth = 3;
        octx.strokeText(" - love pyo", width / 2, height * 0.60);
        octx.fillText(" - love pyo", width / 2, height * 0.60);

        const data = octx.getImageData(0, 0, width, height).data;

        const points = [];

        const step = mobile ? 3 : 4;

        for (let y = 0; y < height; y += step) {
            for (let x = 0; x < width; x += step) {
                const alpha = data[(y * width + x) * 4 + 3];

                if (alpha > 100) {
                    points.push([x, y]);
                }
            }
        }

        targets = points;

        particles = targets.map((target, i) => {
            const x = width / 2 + (rand() - 0.5) * width;
            const y = height / 2 + (rand() - 0.5) * height;

            const trace = [];

            for (let k = 0; k < traceCount; k++) {
                trace.push({ x, y });
            }

            return {
                vx: 0,
                vy: 0,
                q: i,
                speed: rand() + 0.5,
                force: 0.7 + rand() * 0.2,
                f: `hsl(0, 100%, ${rand() * 20 + 30}%)`,
                size: 2,
                trace
            };
        });
    }

    //Fireworks
    function launchFirework() {
        const x = (0.1 + rand() * 0.8) * width;
        const y = height * (0.1 + rand() * 0.45);

        const colors = [
            "255,79,163",
            "180,77,255",
            "255,209,102",
            "255,150,210",
            "140,100,255",
            "80,220,255",
            "255,209,102"
        ];

        const color = colors[Math.floor(rand() * colors.length)];

        for (let i = 0; i < 40; i++) {
            const angle = rand() * Math.PI * 1;
            const speed = rand() * 1.5 + 2.9;

            fireworks.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: rand() * 55 + 40,
                max: 95,
                color,
                size: rand() * 3 + 1.25
            });
        }
    }

    //loop
    function loop() {
        time += 0.01;

        // Crimson glowing background
        const pulse = 0.5 + 0.5 * Math.sin(time * 0.7);

        const gradient = ctx.createRadialGradient(
            width / 2,
            height / 2,
            10,
            width / 2,
            height / 2,
            Math.max(width, height) * 0.75
        );

        gradient.addColorStop(0,`rgba(119, 184, 238, ${0.35 + pulse * 0.1})`);

        gradient.addColorStop(0.55, "rgba(247, 253, 255, 0.5)");
        gradient.addColorStop(1, "rgba(204, 148, 250, 0.7)");

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);

        // Fireworks continuously
        if (rand() < 0.025) {
            launchFirework();
        }

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        for (let i = fireworks.length - 1; i >= 0; i--) {
            const f = fireworks[i];

            f.x += f.vx;
            f.y += f.vy;

            f.vy += 0.025;
            f.vx *= 0.99;

            f.life--;

            const alpha = Math.max(0, f.life / f.max);

            ctx.fillStyle = `rgba(${f.color},${alpha * 1.8})`;
            ctx.shadowColor = `rgba(${f.color},${alpha})`;
            ctx.shadowBlur = 12;

            ctx.fillRect(f.x, f.y, f.size, f.size);

            if (f.life <= 0) {
                fireworks.splice(i, 1);
            }
        }

        ctx.restore();

        // Heart-style glowing text particles
        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        const glowAlpha = 0.2 + 0.3 * Math.abs(Math.sin(time * 2));

        ctx.shadowBlur = 0;
        ctx.shadowColor = `rgba(160, 220, 225, ${glowAlpha})`;

        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            const target = targets[p.q];

            const dx = p.trace[0].x - target[0];
            const dy = p.trace[0].y - target[1];

            const length = Math.sqrt(dx * dx + dy * dy) || 1;

            p.vx += -dx / length * p.speed;
            p.vy += -dy / length * p.speed;

            p.trace[0].x += p.vx;
            p.trace[0].y += p.vy;

            p.vx *= p.force;
            p.vy *= p.force;

            // Same trailing movement as your original heart
            for (let k = 0; k < p.trace.length - 1; k++) {
                const T = p.trace[k];
                const N = p.trace[k + 1];

                N.x -= traceK * (N.x - T.x);
                N.y -= traceK * (N.y - T.y);
            }

            const lightness = 75 + 15 * Math.abs(Math.sin(time * 1.5));

            p.f = `hsl(0, 100%, ${lightness}%)`;

            ctx.fillStyle = p.f;

            for (let k = 0; k < p.trace.length; k++) {
                const T = p.trace[k];

                ctx.globalAlpha = 1 - k / p.trace.length;

                ctx.fillRect(T.x, T.y, p.size, p.size);
            }
        }

        ctx.restore();

        window.requestAnimationFrame(loop);
    }

    window.addEventListener("resize", resize);

    resize();
    loop();

    window.addEventListener("load", () => {
        const bgMusic = document.getElementById("audio");

        if (!bgMusic) return;

        bgMusic.volume = 0.5;

        bgMusic.play().catch(() => {
            console.log("Browser blocked autoplay");
        });

        document.addEventListener("click", () => {
            bgMusic.play();
        }, { once: true });
    });
})();