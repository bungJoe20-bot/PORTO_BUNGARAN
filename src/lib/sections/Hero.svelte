<script>
  import { onMount } from "svelte";
  import Button from "../components/Button.svelte";
  import theme from "$lib/stores/theme.js";

  let currentTheme = "dark";
  let currentTitleIndex = 0;
  let displayedTitle = "";
  let isDeleting = false;
  let typingSpeed = 100;

  const titles = [
    "Electrical Engineer",
    "IoT & Robotics Developer",
    "Control Systems Specialist"
  ];

  theme.subscribe((val) => (currentTheme = val));

  onMount(() => {
    const type = () => {
      const full = titles[currentTitleIndex];
      if (isDeleting) {
        displayedTitle = full.substring(0, displayedTitle.length - 1);
        typingSpeed = 50;
      } else {
        displayedTitle = full.substring(0, displayedTitle.length + 1);
        typingSpeed = 100;
      }
      if (!isDeleting && displayedTitle === full) {
        typingSpeed = 2200; isDeleting = true;
      } else if (isDeleting && displayedTitle === "") {
        isDeleting = false;
        currentTitleIndex = (currentTitleIndex + 1) % titles.length;
        typingSpeed = 500;
      }
      setTimeout(type, typingSpeed);
    };
    setTimeout(type, 900);
  });
</script>

<section id="hero" class="hero">
  <div class="hero-grid container">

    <!-- LEFT: Name -->
    <div class="hero-left">
      <p class="greeting mono-tag">Hi, I'm</p>
      <h1 class="name">
        Bungaran<br />
        Jeremi<br />
        Jonatan<br />
        <span class="surname">Butar Butar</span>
      </h1>
      <div class="cta-group">
        <Button href="#projects" variant="primary">View My Work</Button>
        <Button href="#contact" variant="outline">Contact Me</Button>
      </div>
    </div>

    <!-- CENTER: Photo (large) -->
    <div class="hero-center">
      <div class="photo-wrap">
        <div class="photo-glow"></div>
        <img
          src="/character/character.png"
          alt="Bungaran Jeremi — Electrical Engineer"
          class="hero-photo"
        />
      </div>
    </div>

    <!-- RIGHT: Role + desc + badges -->
    <div class="hero-right">
      <div class="role-block">
        <span class="role-eyebrow mono-tag">Role</span>
        <h2 class="typewriter text-gradient">
          {displayedTitle}<span class="cursor">|</span>
        </h2>
      </div>
      <p class="desc">
        Bridging sophisticated software engineering and complex
        hardware control systems — from PLC automation to
        IoT-connected field devices.
      </p>
      <div class="badges">
        <span class="badge">⚡ ITPLN Jakarta</span>
        <span class="badge">🔧 Control Systems</span>
        <span class="badge">🤖 IoT & Robotics</span>
      </div>
    </div>

  </div>
</section>

<style>
  /* Hero section override — no scrim, full transparent */
  .hero {
    min-height: 100vh;
    display: flex;
    align-items: center;
    padding: 0 !important;
    background: transparent !important;
  }

  .hero::after {
    display: none !important;
  }

  /* 3-col grid */
  .hero-grid {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: clamp(1.5rem, 3vw, 4rem);
    width: 100%;
    padding-top: 4rem;
    padding-bottom: 2rem;
  }

  /* ── LEFT ── */
  .hero-left {
    display: flex;
    flex-direction: column;
    gap: 2rem;
  }

  .greeting {
    color: var(--accent-blue);
    font-weight: 500;
    letter-spacing: 0.18em;
    text-transform: uppercase;
  }

  .name {
    font-size: clamp(2rem, 3.5vw, 3.2rem);
    font-weight: 700;
    line-height: 1.1;
    letter-spacing: -0.025em;
    color: var(--text-primary);
    /* text shadow so readable over wave */
    text-shadow: 0 2px 20px rgba(0,0,0,0.6);
  }

  :global([data-theme="light"]) .name {
    text-shadow: 0 2px 12px rgba(255,255,255,0.7);
  }

  .surname {
    color: var(--text-secondary);
    font-weight: 400;
    font-size: 0.76em;
  }

  .cta-group {
    display: flex;
    gap: 1rem;
    flex-wrap: wrap;
  }

  /* ── CENTER ── */
  .hero-center {
    display: flex;
    align-items: flex-end;
    justify-content: center;
  }

  .photo-wrap {
    position: relative;
    /* big: 40vw capped at 520px, min 300px */
    width: clamp(300px, 36vw, 520px);
    height: clamp(400px, 50vw, 700px);
    display: flex;
    align-items: flex-end;
    justify-content: center;
  }

  .photo-glow {
    position: absolute;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 80%;
    height: 70%;
    border-radius: 50%;
    background: radial-gradient(
      ellipse at 50% 80%,
      rgba(91,110,245,0.5) 0%,
      rgba(139,92,246,0.28) 40%,
      transparent 72%
    );
    filter: blur(48px);
    z-index: 0;
    animation: pulseGlow 4s ease-in-out infinite;
  }

  :global([data-theme="light"]) .photo-glow {
    background: radial-gradient(
      ellipse at 50% 80%,
      rgba(61,82,232,0.3) 0%,
      rgba(124,58,237,0.16) 40%,
      transparent 72%
    );
  }

  @keyframes pulseGlow {
    0%,100% { transform: translateX(-50%) scale(0.94); opacity: 0.8; }
    50%      { transform: translateX(-50%) scale(1.06); opacity: 1; }
  }

  .hero-photo {
    position: relative;
    z-index: 1;
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: bottom center;
    filter:
      drop-shadow(0 0 28px rgba(91,110,245,0.35))
      drop-shadow(0 0 80px rgba(139,92,246,0.2))
      drop-shadow(0 8px 40px rgba(0,0,0,0.6));
    animation:
      photoIn 1s cubic-bezier(0.22,1,0.36,1) both,
      float 5s ease-in-out infinite 1s;
  }

  :global([data-theme="light"]) .hero-photo {
    filter:
      drop-shadow(0 0 20px rgba(61,82,232,0.22))
      drop-shadow(0 8px 32px rgba(0,0,0,0.15));
  }

  @keyframes photoIn {
    from { opacity:0; transform: translateY(28px) scale(0.92); }
    to   { opacity:1; transform: translateY(0) scale(1); }
  }

  @keyframes float {
    0%,100% { transform: translateY(0); }
    50%      { transform: translateY(-14px); }
  }

  /* ── RIGHT ── */
  .hero-right {
    display: flex;
    flex-direction: column;
    gap: 1.75rem;
  }

  .role-block {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .role-eyebrow {
    color: var(--text-muted);
    font-weight: 500;
    letter-spacing: 0.18em;
    text-transform: uppercase;
  }

  .typewriter {
    font-size: clamp(1.4rem, 2.6vw, 2.2rem);
    font-weight: 700;
    line-height: 1.18;
    letter-spacing: -0.02em;
    min-height: 2.8em;
  }

  .cursor {
    color: var(--accent-blue);
    animation: blink 1s step-end infinite;
  }
  @keyframes blink { 50% { opacity: 0; } }

  .desc {
    font-size: 0.94rem;
    color: var(--text-secondary);
    line-height: 1.82;
    max-width: 340px;
    /* readable over dark wave */
    text-shadow: 0 1px 8px rgba(0,0,0,0.5);
  }

  :global([data-theme="light"]) .desc {
    text-shadow: 0 1px 6px rgba(255,255,255,0.6);
  }

  .badges {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }

  .badge {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    font-family: var(--font-mono);
    font-size: 0.73rem;
    padding: 0.38rem 0.85rem;
    border-radius: 6px;
    background: var(--glass-bg);
    border: 1px solid var(--border);
    color: var(--text-secondary);
    width: fit-content;
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    transition: border-color 0.2s, color 0.2s;
  }

  .badge:hover {
    border-color: var(--border-hover);
    color: var(--text-primary);
  }

  /* ── RESPONSIVE ── */
  @media (max-width: 900px) {
    .hero-grid {
      grid-template-columns: 1fr;
      text-align: center;
      gap: 2rem;
      padding-top: 6rem;
    }
    .hero-center { order: -1; }
    .hero-left, .hero-right { align-items: center; }
    .desc { max-width: 100%; }
    .badges { align-items: center; }
    .cta-group { justify-content: center; }
    .photo-wrap {
      width: min(78vw, 340px);
      height: min(105vw, 450px);
    }
    .typewriter { min-height: auto; }
  }
</style>