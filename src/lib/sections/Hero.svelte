<script>
  import { onMount } from "svelte";
  import Button from "../components/Button.svelte";
  import theme from "$lib/stores/theme.js";
  import joeImg from "$lib/assets/joe-engineer.png";

  let canvas;
  let ctx;
  let particles = [];
  let mouse = { x: null, y: null, radius: 150 };
  let currentTheme = "dark";
  let photoWrapper;

  theme.subscribe((val) => (currentTheme = val));

  const titles = [
    "Software Engineer",
    "IoT & Robotics Developer",
    "Control Systems Specialist"
  ];

  let currentTitleIndex = 0;
  let displayedTitle = "";
  let isDeleting = false;
  let typingSpeed = 100;

  function handlePhotoMove(event) {
    if (!photoWrapper) return;

    const rect = photoWrapper.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    const rotateY = (px - 0.5) * 12;
    const rotateX = (0.5 - py) * 12;

    photoWrapper.style.setProperty(
      "--photo-tilt-x",
      `${rotateX.toFixed(2)}deg`
    );

    photoWrapper.style.setProperty(
      "--photo-tilt-y",
      `${rotateY.toFixed(2)}deg`
    );
  }

  function resetPhotoTilt() {
    if (!photoWrapper) return;

    photoWrapper.style.setProperty("--photo-tilt-x", "0deg");
    photoWrapper.style.setProperty("--photo-tilt-y", "0deg");
  }

  onMount(() => {
    const type = () => {
      const fullTitle = titles[currentTitleIndex];

      if (isDeleting) {
        displayedTitle = fullTitle.substring(
          0,
          displayedTitle.length - 1
        );
        typingSpeed = 50;
      } else {
        displayedTitle = fullTitle.substring(
          0,
          displayedTitle.length + 1
        );
        typingSpeed = 100;
      }

      if (!isDeleting && displayedTitle === fullTitle) {
        typingSpeed = 2000;
        isDeleting = true;
      } else if (isDeleting && displayedTitle === "") {
        isDeleting = false;
        currentTitleIndex =
          (currentTitleIndex + 1) % titles.length;
        typingSpeed = 500;
      }

      setTimeout(type, typingSpeed);
    };

    setTimeout(type, 1000);

    ctx = canvas.getContext("2d");

    let animationFrameId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    };

    window.addEventListener("resize", resize);

    window.addEventListener("mousemove", (e) => {
      mouse.x = e.x;
      mouse.y = e.y;
    });

    if (photoWrapper) {
      photoWrapper.addEventListener(
        "pointermove",
        handlePhotoMove
      );

      photoWrapper.addEventListener(
        "pointerleave",
        resetPhotoTilt
      );
    }

    class Particle {
      constructor(x, y, dx, dy, size) {
        this.x = x;
        this.y = y;
        this.dx = dx;
        this.dy = dy;
        this.size = size;

        this.baseX = x;
        this.baseY = y;

        this.density = Math.random() * 30 + 1;
        this.isStar = Math.random() > 0.8;
        this.twinkle = Math.random() * Math.PI * 2;
      }

      draw() {
        this.twinkle += 0.04;

        const opacity = this.isStar
          ? 0.4 + Math.sin(this.twinkle) * 0.6
          : 0.4;

        const size = this.isStar
          ? this.size * 2.5
          : this.size;

        ctx.beginPath();
        ctx.arc(
          this.x,
          this.y,
          size,
          0,
          Math.PI * 2
        );
        ctx.closePath();

        if (currentTheme === "light") {
          ctx.fillStyle = this.isStar
            ? `rgba(140, 60, 220, ${opacity})`
            : `rgba(180, 100, 255, ${opacity * 0.5})`;
        } else {
          ctx.fillStyle = this.isStar
            ? `rgba(220, 220, 255, ${opacity})`
            : `rgba(0, 240, 255, ${opacity * 0.7})`;
        }

        ctx.fill();

        if (this.isStar) {
          ctx.beginPath();

          ctx.arc(
            this.x,
            this.y,
            size * 2,
            0,
            Math.PI * 2
          );

          ctx.fillStyle =
            currentTheme === "light"
              ? `rgba(160, 80, 240, ${opacity * 0.15})`
              : `rgba(200, 200, 255, ${opacity * 0.1})`;

          ctx.fill();
        }
      }

      update() {
        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;

        let distance = Math.sqrt(
          dx * dx + dy * dy
        );

        let force =
          (mouse.radius - distance) /
          mouse.radius;

        if (distance < mouse.radius) {
          this.x -=
            (dx / distance) *
            force *
            this.density;

          this.y -=
            (dy / distance) *
            force *
            this.density;
        } else {
          if (this.x !== this.baseX) {
            this.x -=
              (this.x - this.baseX) / 10;
          }

          if (this.y !== this.baseY) {
            this.y -=
              (this.y - this.baseY) / 10;
          }
        }

        this.baseX += this.dx;
        this.baseY += this.dy;

        if (
          this.baseX < 0 ||
          this.baseX > canvas.width
        ) {
          this.dx = -this.dx;
        }

        if (
          this.baseY < 0 ||
          this.baseY > canvas.height
        ) {
          this.dy = -this.dy;
        }

        this.draw();
      }
    }

    const initParticles = () => {
      particles = [];

      let n =
        (canvas.width * canvas.height) /
        8000;

      for (let i = 0; i < n; i++) {
        particles.push(
          new Particle(
            Math.random() * canvas.width,
            Math.random() * canvas.height,
            (Math.random() - 0.5) * 0.4,
            (Math.random() - 0.5) * 0.4,
            Math.random() * 2 + 0.5
          )
        );
      }
    };

    const drawBackground = () => {
      if (currentTheme === "light") {
        const grad =
          ctx.createLinearGradient(
            0,
            0,
            canvas.width,
            canvas.height
          );

        grad.addColorStop(0, "#ffe8d6");
        grad.addColorStop(0.35, "#f9c5a0");
        grad.addColorStop(0.65, "#fef3c7");
        grad.addColorStop(1, "#c7f2ee");

        ctx.fillStyle = grad;

        ctx.fillRect(
          0,
          0,
          canvas.width,
          canvas.height
        );
      } else {
        const grad =
          ctx.createRadialGradient(
            canvas.width / 2,
            canvas.height / 2,
            0,
            canvas.width / 2,
            canvas.height / 2,
            canvas.width * 0.9
          );

        grad.addColorStop(0, "#0f0f2e");
        grad.addColorStop(0.4, "#080818");
        grad.addColorStop(1, "#030308");

        ctx.fillStyle = grad;

        ctx.fillRect(
          0,
          0,
          canvas.width,
          canvas.height
        );
      }
    };

    const connect = () => {
      for (
        let a = 0;
        a < particles.length;
        a++
      ) {
        for (
          let b = a;
          b < particles.length;
          b++
        ) {
          let dist =
            (particles[a].x -
              particles[b].x) **
              2 +
            (particles[a].y -
              particles[b].y) **
              2;

          if (
            dist <
            (canvas.width / 7) *
              (canvas.height / 7)
          ) {
            let op =
              1 -
              dist / 20000;

            ctx.strokeStyle =
              currentTheme === "light"
                ? `rgba(140, 60, 220, ${op * 0.25})`
                : `rgba(157, 0, 255, ${op * 0.8})`;

            ctx.lineWidth = 0.8;

            ctx.beginPath();

            ctx.moveTo(
              particles[a].x,
              particles[a].y
            );

            ctx.lineTo(
              particles[b].x,
              particles[b].y
            );

            ctx.stroke();
          }
        }
      }
    };

    const animate = () => {
      animationFrameId =
        requestAnimationFrame(animate);

      drawBackground();

      for (
        let i = 0;
        i < particles.length;
        i++
      ) {
        particles[i].update();
      }

      connect();
    };

    resize();
    animate();

    return () => {
      if (photoWrapper) {
        photoWrapper.removeEventListener(
          "pointermove",
          handlePhotoMove
        );

        photoWrapper.removeEventListener(
          "pointerleave",
          resetPhotoTilt
        );
      }

      window.removeEventListener(
        "resize",
        resize
      );

      cancelAnimationFrame(
        animationFrameId
      );
    };
  });
</script>

<section id="hero" class="hero">
  <canvas
    bind:this={canvas}
    class="particles-canvas"
  ></canvas>

  <div class="hero-content container">
    <div class="hero-text">
      <p class="greeting text-gradient">
        Hello everyone, my name
      </p>

      <h1 class="name">
        Bungaran Jeremi Jonatan<br />
        Butar Butar
      </h1>

      <div class="typewriter-container">
        <h2 class="subtitle">
          {displayedTitle}
          <span class="cursor">|</span>
        </h2>
      </div>

      <p class="description">
        Bridging the gap between sophisticated software
        engineering and complex hardware control systems.
      </p>

      <div class="cta-group">
        <Button
          href="#projects"
          variant="primary"
        >
          View My Work
        </Button>

        <Button
          href="#contact"
          variant="outline"
        >
          Contact Me
        </Button>
      </div>
    </div>

    <div
      class="hero-photo-wrapper"
      bind:this={photoWrapper}
    >
      <div class="photo-glow"></div>
      <div class="photo-ring"></div>

      <img
        src={joeImg}
        alt="Bungaran Jeremi — Engineer"
        class="hero-photo"
      />
    </div>
  </div>
</section>

<style>
  .hero {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;
    padding: 0;
    background: transparent;
  }

  .particles-canvas {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 0;
  }

  .hero-content {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: clamp(1.5rem, 3vw, 4rem);
    width: min(1200px, 100%);
    padding-top: 5rem;
    margin: 0 auto;
  }

  .hero-text {
    flex: 0 1 560px;
    max-width: 560px;
    margin-right: 0.5rem;
  }

  .greeting {
    font-size: 1rem;
    letter-spacing: 4px;
    font-weight: 600;
    margin-bottom: 1rem;
    text-transform: uppercase;
  }

  .name {
    font-size: clamp(2.4rem, 5vw, 4.2rem);
    font-weight: 800;
    line-height: 1.1;
    margin-bottom: 1.25rem;
    color: var(--text-primary);

    text-shadow:
      0 0 20px rgba(0, 240, 255, 0.3),
      0 0 60px rgba(157, 0, 255, 0.2),
      0 2px 4px rgba(0, 0, 0, 0.4);

    transition:
      color 0.4s ease,
      text-shadow 0.4s ease;
  }

  :global([data-theme="light"]) .name {
    text-shadow:
      0 2px 8px rgba(124, 58, 237, 0.2),
      0 1px 2px rgba(0, 0, 0, 0.08);
  }

  .typewriter-container {
    height: 2.5rem;
    margin-bottom: 1.5rem;
  }

  .subtitle {
    font-size: 1.4rem;
    font-weight: 400;
    color: var(--text-secondary);
  }

  .cursor {
    display: inline-block;
    width: 2px;
    background-color: var(--accent-blue);
    animation: blink 1s step-end infinite;
    color: transparent;
    margin-left: 2px;
  }

  @keyframes blink {
    50% {
      background-color: transparent;
    }
  }

  .description {
    font-size: 1rem;
    color: var(--text-secondary);
    margin-bottom: 2.5rem;
    line-height: 1.8;
    max-width: 480px;
  }

  .cta-group {
    display: flex;
    gap: 1.25rem;
    flex-wrap: wrap;
  }

  .hero-photo-wrapper {
    position: relative;
    flex-shrink: 0;
    width: min(38vw, 500px);
    height: min(52vw, 620px);
    min-width: 320px;
    min-height: 420px;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    margin: 0 auto;
    margin-left: clamp(-1rem, 0.5vw, 1rem);
    perspective: 1200px;
    transform-style: preserve-3d;

    transform:
      perspective(1200px)
      rotateX(var(--photo-tilt-x, 0deg))
      rotateY(var(--photo-tilt-y, 0deg));

    transition:
      transform 0.4s cubic-bezier(0.22, 1, 0.36, 1),
      filter 0.4s ease;

    will-change: transform;
  }

  .photo-glow {
    position: absolute;
    bottom: 2.5rem;
    left: 50%;

    transform:
      translateX(-50%)
      scale(1.06);

    width: min(31vw, 420px);
    height: min(31vw, 420px);

    min-width: 300px;
    min-height: 300px;

    border-radius:
      42% 58% 56% 44% /
      57% 43% 57% 43%;

    background:
      radial-gradient(
        circle at 35% 30%,
        rgba(103, 232, 249, 0.75) 0%,
        rgba(0, 240, 255, 0.38) 18%,
        rgba(157, 0, 255, 0.26) 42%,
        rgba(17, 24, 39, 0.08) 72%,
        transparent 100%
      );

    filter: blur(38px);
    z-index: 0;
    opacity: 0.9;

    animation:
      pulse-glow 4s cubic-bezier(0.45, 0, 0.55, 1)
      infinite;

    transition:
      background 0.4s ease;
  }

  :global([data-theme="light"]) .photo-glow {
    background:
      radial-gradient(
        circle at 35% 30%,
        rgba(129, 140, 248, 0.5) 0%,
        rgba(168, 85, 247, 0.28) 28%,
        rgba(251, 191, 36, 0.18) 52%,
        transparent 100%
      );
  }

  @keyframes pulse-glow {
    0%,
    100% {
      transform:
        translateX(-50%)
        scale(0.96);
      opacity: 0.72;
    }

    50% {
      transform:
        translateX(-50%)
        scale(1.12);
      opacity: 1;
    }
  }

  .photo-ring {
    position: absolute;
    bottom: 1.5rem;
    left: 50%;

    transform: translateX(-50%);

    width: min(23vw, 290px);
    height: min(23vw, 290px);

    min-width: 230px;
    min-height: 230px;

    border-radius: 50%;
    border: 1px solid rgba(0, 240, 255, 0.22);

    box-shadow:
      inset 0 0 18px rgba(0, 240, 255, 0.12),
      0 0 24px rgba(157, 0, 255, 0.15);

    z-index: 1;

    animation:
      rotate-ring 16s linear infinite,
      ringPulse 3.5s ease-in-out infinite;

    transition:
      border-color 0.4s ease,
      box-shadow 0.4s ease;
  }

  .photo-ring::before,
  .photo-ring::after {
    content: "";
    position: absolute;
    border-radius: 50%;
  }

  .photo-ring::before {
    top: -6px;
    left: 50%;
    transform: translateX(-50%);

    width: 12px;
    height: 12px;

    background: var(--accent-blue);

    box-shadow:
      0 0 15px var(--accent-blue),
      0 0 26px rgba(0, 240, 255, 0.75);
  }

  .photo-ring::after {
    inset: 20px;
    border: 1px solid rgba(157, 0, 255, 0.2);
  }

  :global([data-theme="light"]) .photo-ring {
    border-color: rgba(124, 58, 237, 0.28);

    box-shadow:
      inset 0 0 18px rgba(124, 58, 237, 0.12),
      0 0 24px rgba(124, 58, 237, 0.12);
  }

  @keyframes rotate-ring {
    from {
      transform:
        translateX(-50%)
        rotate(0deg);
    }

    to {
      transform:
        translateX(-50%)
        rotate(360deg);
    }
  }

  @keyframes ringPulse {
    0%,
    100% {
      box-shadow:
        inset 0 0 16px rgba(0, 240, 255, 0.12),
        0 0 20px rgba(157, 0, 255, 0.15);
    }

    50% {
      box-shadow:
        inset 0 0 22px rgba(0, 240, 255, 0.18),
        0 0 36px rgba(157, 0, 255, 0.22);
    }
  }

  .hero-photo {
    position: relative;
    z-index: 2;
    height: 100%;
    max-height: 620px;
    width: auto;
    object-fit: contain;
    object-position: bottom;

    transform: translate3d(0, 0, 40px);

    filter:
      drop-shadow(
        0 0 24px rgba(0, 240, 255, 0.35)
      )
      drop-shadow(
        0 0 80px rgba(157, 0, 255, 0.2)
      )
      drop-shadow(
        0 0 120px rgba(89, 180, 255, 0.18)
      );

    animation:
      heroPhotoIn 1.1s
      cubic-bezier(0.22, 1, 0.36, 1)
      both,
      float 4s ease-in-out infinite 1s;

    transition:
      filter 0.4s ease,
      transform 0.4s ease;
  }

  :global([data-theme="light"]) .hero-photo {
    filter:
      drop-shadow(
        0 0 20px rgba(124, 58, 237, 0.2)
      )
      drop-shadow(
        0 10px 30px rgba(0, 0, 0, 0.15)
      );
  }

  @keyframes heroPhotoIn {
    0% {
      opacity: 0;

      transform:
        translate3d(0, 30px, 30px)
        scale(0.82);
    }

    100% {
      opacity: 1;

      transform:
        translate3d(0, 0, 30px)
        scale(1);
    }
  }

  @keyframes float {
    0%,
    100% {
      transform:
        translate3d(0, 0, 40px);
    }

    50% {
      transform:
        translate3d(0, -14px, 48px);
    }
  }

  @media (max-width: 900px) {
    .hero-content {
      flex-direction: column-reverse;
      text-align: center;
      gap: 2rem;
      padding-top: 6rem;
    }

    .hero-text {
      max-width: 100%;
    }

    .description {
      max-width: 100%;
      margin-left: auto;
      margin-right: auto;
    }

    .cta-group {
      justify-content: center;
    }

    .hero-photo-wrapper {
      width: 330px;
      height: 420px;
    }

    .hero-photo {
      height: 420px;
    }

    .photo-glow {
      width: 280px;
      height: 280px;
    }

    .photo-ring {
      width: 220px;
      height: 220px;
    }
  }
</style>