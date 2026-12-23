<script>
  import SectionHeader from "../components/SectionHeader.svelte";

  const certificates = [
    { file: "SERTIFIKAT-JUARA-1-ROBOCLASH-MOTION", title: "1st Place — Robodrive Motion Clash", info: "Intelligent Robotic Club · Jan 2026" },
    { file: "32-2-1", title: "Bronze Award — YESC 2026", info: "Essay & Business Plan · Dec 2026" },
    { file: "Bungaran-Jeremi-Jonatan-Butar-Butar-2", title: "Finalist — Youth Solar Policy Competition", info: "IndoSolar · Aug 2026" },
    { file: "SERTIFIKAT_PGTC", title: "Energynovation Ideas Competition", info: "Pertamina Goes to Campus · 2026" },
    { file: "SERTIF-KOMPETISI-UGM", title: "EGSA Essay Competition", info: "Participant · Nov 2024" },
    { file: "SPEAKER_BUNGARAN-JEREMI-JBB", title: "Rookie Trainer Appreciation", info: "Markas Engineer.id · Oct 2026" },
    { file: "HELIOSCOPE_SERTIFIKAT-PANITIA", title: "Chief Organizer — HelioScope Workshop", info: "Jun 2026" },
    { file: "WLC_PLC_SERTIFIKAT-PANITIA-FINAL", title: "Committee — Basic PLC Workshop", info: "Water Level Control · Nov 2025" },
    { file: "Sertif-Magang-ICAL", title: "Laboratory Internship", info: "Intelligent Control & Automation Lab · 2025" },
    { file: "Sertif-pelatihan-Word-2019-Associate-1", title: "Microsoft Office Specialist — Word 2019", info: "Microsoft · Sep 2024" },
    { file: "MOS-Score", title: "Microsoft Word Exam Score Report", info: "Score 838 / 1000 · Sep 2024" },
    { file: "AI-Training-Certificate", title: "AI Training", info: "Generation Girl · Jul 2025" },
    { file: "bungaran-jeremi-jonatan-butar-butar-5", title: "Load Break Switch in Power Systems", info: "Markas Engineer.id · Feb 2026" },
    { file: "HELIOSCOPE_SERTIFIKAT-PESERTA-WORKSHOP", title: "HelioScope PV Design Workshop", info: "Participant · Jun 2026" },
    { file: "SERTIFIKAT-PESERTA-SEMINAR-ROBOCLASH-MOTION", title: "Robodrive Motion Clash Participation", info: "Intelligent Robotic Club · Jan 2026" },
    { file: "Sertif-AIOT", title: "Guest Lecture — AIoT & Renewable Energy", info: "IT PLN · Jul 2025" },
    { file: "Sertif-SPARK", title: "SPARK Renewable Energy Webinar", info: "SRE IT PLN · Nov 2024" },
    { file: "Sertif-Seminar-karir", title: "Career Seminar — Interpersonal Skills", info: "Career Day IT PLN · Nov 2024" },
    { file: "Bungaran-Jeremi-Jonatan-Butar-Butar-1", title: "Studium Generale #46", info: "IT PLN · May 2025" },
    { file: "Sertif-Kharisma", title: "Karisma Renaisans 2023", info: "BEM IT PLN · Sep 2023" },
    { file: "SERTIF-TOEFL", title: "TOEFL Prediction Test — 567", info: "Elskill English Course · Feb 2024" },
    { file: "Sertif-BEES", title: "Basic English (BEES) — 66/A2", info: "Language Development Center · Feb 2024" },
  ];

  const half = Math.ceil(certificates.length / 2);
  const rows = [certificates.slice(0, half), certificates.slice(half)];

  const full = (cert) => `/certificates/${cert.file}.jpg`;
  const thumb = (cert) => `/certificates/thumbs/${cert.file}.jpg`;

  let showAll = false;
  let active = null;

  function open(cert) {
    active = certificates.indexOf(cert);
  }

  function close() {
    active = null;
  }

  function step(direction) {
    active = (active + direction + certificates.length) % certificates.length;
  }

  function handleKey(event) {
    if (active === null) return;
    if (event.key === "Escape") close();
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  }
</script>

<svelte:window on:keydown={handleKey} />

<section id="skills" class="skills-section">
  <div class="container">
    <SectionHeader title="Certificates" subtitle="My Achievements" align="center" />
  </div>

  {#if showAll}
    <div class="container cert-grid">
      {#each certificates as cert}
        <button type="button" class="cert-card" on:click={() => open(cert)}>
          <img src={thumb(cert)} alt={cert.title} loading="lazy" />
          <span class="cert-title">{cert.title}</span>
          <span class="cert-info">{cert.info}</span>
        </button>
      {/each}
    </div>
  {:else}
    <div class="marquee-wrapper">
      {#each rows as row, r}
        <div class="marquee" class:marquee-reverse={r === 1}>
          {#each [...row, ...row] as cert, i}
            <button
              type="button"
              class="cert-card"
              tabindex={i < row.length ? 0 : -1}
              aria-hidden={i >= row.length}
              on:click={() => open(cert)}
            >
              <img src={thumb(cert)} alt={cert.title} decoding="async" />
              <span class="cert-title">{cert.title}</span>
              <span class="cert-info">{cert.info}</span>
            </button>
          {/each}
        </div>
      {/each}
    </div>
  {/if}

  <div class="toggle-row">
    <button type="button" class="toggle" on:click={() => (showAll = !showAll)}>
      {showAll ? "Show less" : `View all ${certificates.length} certificates`}
    </button>
  </div>
</section>

{#if active !== null}
  <div
    class="lightbox"
    role="presentation"
    on:click={(event) => {
      if (event.target === event.currentTarget) close();
    }}
  >
    <button type="button" class="round close" aria-label="Close" on:click={close}>×</button>
    <button type="button" class="round prev" aria-label="Previous certificate" on:click={() => step(-1)}>‹</button>

    <figure>
      <img src={full(certificates[active])} alt={certificates[active].title} />
      <figcaption>
        <strong>{certificates[active].title}</strong>
        <span>{certificates[active].info} · {active + 1}/{certificates.length}</span>
      </figcaption>
    </figure>

    <button type="button" class="round next" aria-label="Next certificate" on:click={() => step(1)}>›</button>
  </div>
{/if}

<style>
  .skills-section {
    overflow: hidden;
    padding: 6rem 0;
    background-color: var(--bg-dark);
    transition: background-color 0.4s ease;
  }

  .marquee-wrapper {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 2rem;
    mask-image: linear-gradient(to right, transparent, black 8%, black 92%, transparent);
    -webkit-mask-image: linear-gradient(to right, transparent, black 8%, black 92%, transparent);
  }

  .marquee {
    display: flex;
    width: max-content;
    gap: 2rem;
    padding: 0.5rem 1rem;
    animation: scroll 70s linear infinite;
  }

  .marquee-reverse {
    animation: scroll-reverse 65s linear infinite;
  }

  .marquee:hover,
  .marquee:focus-within {
    animation-play-state: paused;
  }

  @keyframes scroll {
    to { transform: translateX(-50%); }
  }

  @keyframes scroll-reverse {
    from { transform: translateX(-50%); }
    to { transform: translateX(0); }
  }

  .cert-card {
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    width: 280px;
    padding: 0.7rem 0.7rem 0.9rem;
    text-align: left;
    font-family: inherit;
    background: var(--card-bg);
    border: 1px solid var(--glass-border);
    border-radius: 18px;
    cursor: pointer;
    transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
  }

  .cert-card:hover {
    transform: translateY(-5px);
    border-color: var(--accent-blue);
    box-shadow: var(--card-shadow);
  }

  .cert-card img {
    width: 100%;
    aspect-ratio: 1.414;
    object-fit: contain;
    background: #fff;
    border-radius: 10px;
  }

  .cert-title {
    margin-top: 0.75rem;
    font-size: 0.82rem;
    font-weight: 700;
    line-height: 1.35;
    color: var(--text-primary);
  }

  .cert-info {
    margin-top: 0.3rem;
    font-size: 0.7rem;
    color: var(--text-secondary);
  }

  .cert-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 1.25rem;
  }

  .cert-grid .cert-card {
    width: 100%;
  }

  .toggle-row {
    display: flex;
    justify-content: center;
    margin-top: 2.5rem;
  }

  .toggle {
    padding: 0.7rem 1.4rem;
    font-family: inherit;
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--accent-blue);
    background: var(--accent-blue-dim);
    border: 1px solid var(--glass-border);
    border-radius: 999px;
    cursor: pointer;
  }

  .toggle:hover {
    border-color: var(--accent-blue);
  }

  .lightbox {
    position: fixed;
    inset: 0;
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 4rem 1rem;
    background: rgba(0, 0, 0, 0.92);
    backdrop-filter: blur(12px);
  }

  figure {
    margin: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.9rem;
    color: #fff;
    text-align: center;
  }

  figure img {
    max-width: min(1100px, 84vw);
    max-height: 76vh;
    border-radius: 12px;
  }

  figcaption {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    font-size: 0.85rem;
  }

  figcaption span {
    font-size: 0.72rem;
    opacity: 0.7;
  }

  .round {
    position: absolute;
    width: 42px;
    height: 42px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.25);
    background: rgba(0, 0, 0, 0.5);
    color: #fff;
    font-size: 1.6rem;
    cursor: pointer;
  }

  .close { top: 1.25rem; right: 1.25rem; }
  .prev { left: 0.75rem; top: 50%; }
  .next { right: 0.75rem; top: 50%; }

  @media (max-width: 600px) {
    .cert-card { width: 220px; }
    .cert-grid { grid-template-columns: 1fr; }
    figure img { max-width: 94vw; }
    .prev, .next { top: auto; bottom: 1rem; }
  }

  @media (prefers-reduced-motion: reduce) {
    .marquee-wrapper { overflow-x: auto; }
    .marquee { animation: none; }
  }
</style>
