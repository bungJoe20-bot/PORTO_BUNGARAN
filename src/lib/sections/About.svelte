<script>
  import { onMount } from 'svelte';
  import SectionHeader from "../components/SectionHeader.svelte";
  import GlassContainer from "../components/GlassContainer.svelte";
  import joeCasual from "$lib/assets/joe-casual.png";

  let cardOffset = 0;
  let dragStartY = 0;
  let dragStartOffset = 0;
  let isDragging = false;
  let velocity = 0;
  let strapPath = "M 50 10 C 44 18, 44 28, 50 38";
  let animationFrame = null;
  const maxDrag = 120;
  const stiffness = 0.12;
  const damping = 0.82;

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function updateStrapPath() {
    const anchorX = 50;
    const anchorY = 10;
    const clipX = 50;
    const clipY = 26 + cardOffset / 3;
    const pull = cardOffset * 0.2;

    strapPath = `M ${anchorX} ${anchorY}
      C ${anchorX - 16} ${anchorY + 18},
        ${anchorX - 18 - pull} ${anchorY + 28 + cardOffset * 0.18},
        ${clipX} ${clipY}`;
  }

  function handlePointerDown(event) {
    isDragging = true;
    dragStartY = event.clientY;
    dragStartOffset = cardOffset;
    event.preventDefault();
  }

  function handlePointerMove(event) {
    if (!isDragging) return;
    const delta = event.clientY - dragStartY;
    const nextOffset = clamp(dragStartOffset + delta, 0, maxDrag);
    velocity = nextOffset - cardOffset;
    cardOffset = nextOffset;
    updateStrapPath();
  }

  function handlePointerUp() {
    isDragging = false;
  }

  onMount(() => {
    updateStrapPath();

    const tick = () => {
      if (!isDragging) {
        const springForce = (0 - cardOffset) * stiffness;
        velocity = (velocity + springForce) * damping;
        cardOffset += velocity;

        if (Math.abs(cardOffset) < 0.08 && Math.abs(velocity) < 0.08) {
          cardOffset = 0;
          velocity = 0;
        }
      }

      updateStrapPath();
      animationFrame = requestAnimationFrame(tick);
    };

    animationFrame = requestAnimationFrame(tick);

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  });
</script>

<section id="about" class="about-section">
  <div class="container">
    <SectionHeader title="About Me" subtitle="Introduction" align="center" />

    <div class="about-grid">
      <GlassContainer padding="3rem" className="about-content">
        <p>
          I am an Electrical Engineering student at <strong>ITPLN</strong> with a strong
          focus on <strong>Industrial Control Systems</strong> and
          <strong>Renewable Energy Technology</strong>.
        </p>
        <p>
          My technical foundation is deeply rooted in my role as a <strong>Laboratory Assistant</strong>
          and mentor. By teaching core engineering tools like <strong>PLC</strong> and
          <strong>MATLAB</strong>, along with mentoring beginners in automated water level control,
          I continuously refine my ability to turn complex theories into practical industrial solutions.
        </p>
        <p>
          Beyond technical expertise, I am passionate about driving engineering initiatives and leading
          teams. From serving as the <strong>Project Manager for the Helioscope Solar Tech Innovator</strong>
          focusing on tactical solar power plant design, to developing <strong>SABER (Smart Based Electricity Car)</strong>,
          my goal is to engineer innovative systems that create a real world impact.
        </p>

        <div class="stats">
          <div class="stat-item">
            <span class="text-gradient stat-number">Robotics</span>
            <span class="stat-label">Arduino IDE</span>
          </div>
          <div class="stat-item">
            <span class="text-gradient stat-number">PLC</span>
            <span class="stat-label">MATLAB &amp; SIMULINK</span>
          </div>
          <div class="stat-item">
            <span class="text-gradient stat-number">PID &amp; Fuzzy Logic</span>
            <span class="stat-label">Control Systems</span>
          </div>
          <div class="stat-item">
            <span class="text-gradient stat-number">Helioscope</span>
            <span class="stat-label">PV Analyze</span>
          </div>
        </div>
      </GlassContainer>

      <div class="image-container">
        <div class="image-glow"></div>
        <div class="lanyard-scene">
          <svg class="lanyard-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path class="lanyard-shadow" d={strapPath} />
            <path class="lanyard-strap lanyard-strap--main" d={strapPath} />
            <path class="lanyard-strap lanyard-strap--weave" d={strapPath} />
          </svg>

          <div
            class="lanyard-card"
            on:pointerdown={handlePointerDown}
            style:transform={`translate(-50%, ${cardOffset}px)`}
          >
            <div class="card-clip"></div>
            <div class="card-hole"></div>
            <img src={joeCasual} alt="Bungaran Jeremi Jonatan Butar Butar casual portrait" class="about-photo" />
            <div class="card-meta">
              <span class="card-name">Joe</span>
              <span class="card-role">Electrical Engineering Student</span>
              <span class="card-school">ITPLN</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<style>
  .about-section {
    background-color: var(--bg-section);
    transition: background-color 0.4s ease;
  }

  .about-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4rem;
    align-items: center;
  }

  .about-content p {
    font-size: 1rem;
    color: var(--text-secondary);
    margin-bottom: 1.25rem;
    line-height: 1.8;
    transition: color 0.4s ease;
  }

  .about-content p strong {
    color: var(--text-primary);
    font-weight: 600;
    transition: color 0.4s ease;
  }

  .stats {
    display: flex;
    gap: 2rem;
    margin-top: 2.5rem;
    padding-top: 2rem;
    border-top: 1px solid var(--glass-border);
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-start;
  }

  .stat-item {
    display: flex;
    flex-direction: column;
    flex: 1 1 180px;
    min-width: 0;
  }

  .stat-number {
    font-size: 1.3rem;
    font-weight: 700;
    margin-bottom: 0.2rem;
    white-space: nowrap;
  }

  .stat-label {
    font-size: 0.8rem;
    color: var(--text-secondary);
    text-transform: uppercase;
    letter-spacing: 1px;
    transition: color 0.4s ease;
  }

  .image-container {
    position: relative;
    width: 100%;
    aspect-ratio: 1;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .image-glow {
    position: absolute;
    top: 50%; left: 50%;
    transform: translate(-50%, -50%);
    width: 100%; height: 100%;
    background: radial-gradient(circle, rgba(157, 0, 255, 0.2) 0%, transparent 70%);
    filter: blur(40px);
    z-index: 0;
    transition: background 0.4s ease;
  }

  .lanyard-scene {
    position: relative;
    width: min(100%, 360px);
    height: 400px;
    display: flex;
    align-items: flex-start;
    justify-content: center;
    z-index: 1;
    user-select: none;
  }

  .lanyard-svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    overflow: visible;
  }

  .lanyard-shadow {
    fill: none;
    stroke: rgba(70, 50, 115, 0.2);
    stroke-width: 2.5;
    stroke-linecap: round;
    filter: blur(5px);
  }

  .lanyard-strap {
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .lanyard-strap--main {
    stroke: rgba(82, 67, 90, 0.9);
    stroke-width: 2.6;
    filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.14));
  }

  .lanyard-strap--weave {
    stroke: rgba(255, 255, 255, 0.52);
    stroke-width: 0.9;
    stroke-dasharray: 4 7;
    opacity: 0.8;
  }

  .lanyard-card {
    position: absolute;
    left: 50%;
    top: 38px;
    width: min(86%, 300px);
    border-radius: 22px;
    background: linear-gradient(180deg, rgba(255,255,255,0.22), rgba(255,255,255,0.1));
    border: 1px solid rgba(255, 255, 255, 0.34);
    box-shadow: 0 18px 30px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(255,255,255,0.15) inset;
    overflow: hidden;
    cursor: grab;
    will-change: transform;
    transition: box-shadow 0.2s ease;
  }

  .lanyard-card:active {
    cursor: grabbing;
  }

  .lanyard-card::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 22px;
    background: linear-gradient(135deg, rgba(255,255,255,0.18), rgba(255,255,255,0));
    pointer-events: none;
  }

  .card-clip {
    position: absolute;
    top: -18px;
    left: 50%;
    transform: translateX(-50%);
    width: 20px;
    height: 34px;
    border-radius: 10px 10px 8px 8px;
    background: linear-gradient(180deg, #b7b7c7, #6b7280 55%, #434a59);
    box-shadow: 0 0 0 2px rgba(255,255,255,0.15);
  }

  .card-clip::before {
    content: "";
    position: absolute;
    inset: 6px 4px 8px 4px;
    border-radius: 8px;
    background: rgba(255,255,255,0.12);
  }

  .card-hole {
    position: absolute;
    top: -12px;
    left: 50%;
    transform: translateX(-50%);
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: rgba(31, 41, 55, 0.6);
    box-shadow: 0 0 0 2px rgba(255,255,255,0.2);
    z-index: 2;
  }

  .about-photo {
    width: 100%;
    height: 210px;
    object-fit: cover;
    object-position: center;
    display: block;
    background: #d5d5d5;
    border-bottom: 1px solid rgba(255,255,255,0.25);
  }

  .card-meta {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    padding: 0.9rem 1rem 1rem;
    background: linear-gradient(180deg, rgba(255,255,255,0.18), rgba(255,255,255,0.08));
    color: var(--text-primary);
  }

  .card-name {
    font-size: 1.3rem;
    font-weight: 700;
   letter-spacing: 0.04em;
  }

  .card-role,
  .card-school {
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    color: var(--text-secondary);
  }

  @media (max-width: 992px) {
    .about-grid { grid-template-columns: 1fr; }
    .image-container { max-width: 400px; margin: 0 auto; }
  }
</style>
