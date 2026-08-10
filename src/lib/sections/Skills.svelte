<script>
  import SectionHeader from "../components/SectionHeader.svelte";

  const skills = [
    { name: "Svelte / SvelteKit", category: "Software" },
    { name: "JavaScript / Node.js", category: "Software" },
    { name: "C++", category: "Software" },
    { name: "Arduino / ESP32", category: "Hardware" },
    { name: "PLC Programming", category: "Hardware" },
    { name: "SCADA & DCS", category: "Control" },
    { name: "Fuzzy Logic / MRAC", category: "Control" },
    { name: "Robotics", category: "Hardware" },
    { name: "Full-Stack Dev", category: "Software" },
    { name: "IoT Integration", category: "Hardware" },
  ];
</script>

<section id="skills" class="skills-section">
  <div class="container">
    <SectionHeader title="Tech Stack" subtitle="My Arsenal" align="center" />
  </div>

  <div class="marquee-wrapper">
    <div class="marquee">
      {#each [...skills, ...skills] as skill}
        <div class="skill-pill">
          <span class="dot {skill.category.toLowerCase()}"></span>
          {skill.name}
        </div>
      {/each}
    </div>
    <div class="marquee marquee-reverse" style="margin-top: 2rem;">
      {#each [...skills, ...skills].reverse() as skill}
        <div class="skill-pill">
          <span class="dot {skill.category.toLowerCase()}"></span>
          {skill.name}
        </div>
      {/each}
    </div>
  </div>
</section>

<style>
  .skills-section {
    overflow: hidden;
    padding: 6rem 0;
    background-color: var(--bg-dark);
    transition: background-color 0.4s ease;
  }

  .marquee-wrapper {
    position: relative;
    width: 100%;
    display: flex;
    flex-direction: column;
    mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
    -webkit-mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
  }

  .marquee {
    display: flex;
    width: max-content;
    animation: scroll 40s linear infinite;
    gap: 2rem;
    padding: 0 1rem;
  }

  .marquee-reverse { animation: scroll-reverse 35s linear infinite; }
  .marquee:hover { animation-play-state: paused; }

  @keyframes scroll { to { transform: translateX(calc(-50% - 1rem)); } }
  @keyframes scroll-reverse {
    from { transform: translateX(calc(-50% - 1rem)); }
    to { transform: translateX(0); }
  }

  .skill-pill {
    background: var(--glass-bg);
    border: 1px solid var(--glass-border);
    backdrop-filter: blur(10px);
    padding: 0.9rem 2rem;
    border-radius: 50px;
    font-size: 1.1rem;
    font-weight: 500;
    color: var(--text-primary);
    display: flex;
    align-items: center;
    gap: 0.8rem;
    transition: all 0.3s ease;
    box-shadow: var(--card-shadow);
    white-space: nowrap;
  }

  .skill-pill:hover {
    border-color: var(--accent-blue);
    box-shadow: 0 0 20px var(--accent-blue-dim);
    transform: scale(1.05);
  }

  .dot {
    width: 10px; height: 10px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .dot.software { background: var(--accent-blue); box-shadow: 0 0 8px var(--accent-blue); }
  .dot.hardware { background: var(--accent-purple); box-shadow: 0 0 8px var(--accent-purple); }
  .dot.control { background: #00e676; box-shadow: 0 0 8px #00e676; }
</style>
