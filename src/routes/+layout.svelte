<script>
  import '../app.css';
  import { onMount } from 'svelte';
  import theme from '$lib/stores/theme.js';
  import ThemeToggle from '$lib/components/ThemeToggle.svelte';

  let canvas;
  let currentTheme = 'dark';

  theme.subscribe((val) => (currentTheme = val));

  onMount(() => {
    const ctx = canvas.getContext('2d');
    let W = canvas.width = window.innerWidth;
    let H = canvas.height = window.innerHeight;
    let frame = 0;
    let animId;

    const COLS   = 90;
    const ROWS   = 40;
    const pts    = [];

    function buildGrid() {
      pts.length = 0;
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
      const xStep = W / (COLS - 1);
      const yStep = H / (ROWS - 1);
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          pts.push({
            bx: c * xStep,
            by: r * yStep,
            r,
            c,
            phase: (c / COLS) * Math.PI * 2 + (r / ROWS) * Math.PI
          });
        }
      }
    }

    function draw() {
      animId = requestAnimationFrame(draw);
      frame += 0.012;

      /* background */
      if (currentTheme === 'light') {
        ctx.fillStyle = '#F0F0F8';
      } else {
        ctx.fillStyle = '#080808';
      }
      ctx.fillRect(0, 0, W, H);

      const isDark = currentTheme !== 'light';
      const waveAmp   = H * 0.18;
      const waveFreq  = 2.8;
      const speedMult = 1;

      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const nx   = p.c / (COLS - 1);
        const ny   = p.r / (ROWS - 1);

        /* layered sine waves */
        const wave =
          Math.sin(nx * Math.PI * waveFreq + frame * speedMult + p.phase * 0.4) * waveAmp * 0.6 +
          Math.sin(nx * Math.PI * waveFreq * 0.6 + frame * 0.7 + p.phase) * waveAmp * 0.3 +
          Math.sin(nx * Math.PI * 1.2 + frame * 1.4) * waveAmp * 0.1;

        const x = p.bx;
        const y = p.by + wave;

        /* brightness based on wave height */
        const norm   = (wave / waveAmp + 1) / 2;   // 0-1
        const bright = 0.08 + norm * 0.72;

        /* dot size */
        const sz = 0.8 + norm * 2.0;

        if (isDark) {
          ctx.fillStyle = `rgba(${Math.round(180 + norm * 75)},${Math.round(180 + norm * 75)},${Math.round(200 + norm * 55)},${bright * 0.85})`;
        } else {
          ctx.fillStyle = `rgba(${Math.round(60 + norm * 40)},${Math.round(70 + norm * 60)},${Math.round(160 + norm * 80)},${bright * 0.55})`;
        }

        ctx.beginPath();
        ctx.arc(x, y, sz, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    buildGrid();
    draw();

    const onResize = () => buildGrid();
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  });
</script>

<canvas bind:this={canvas} class="wave-bg"></canvas>
<div class="theme-toggle-fixed">
  <ThemeToggle />
</div>
<slot />

<style>
  .wave-bg {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    z-index: 0;
    pointer-events: none;
    display: block;
  }

  .theme-toggle-fixed {
    position: fixed;
    top: 1.5rem;
    right: 2rem;
    z-index: 1000;
  }
</style>