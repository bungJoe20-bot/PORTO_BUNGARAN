<script>
  import { spring } from "svelte/motion";
  export let project;

  let card;
  let isHovered = false;

  const rotateX = spring(0, { stiffness: 0.1, damping: 0.25 });
  const rotateY = spring(0, { stiffness: 0.1, damping: 0.25 });
  const glareX = spring(50, { stiffness: 0.1, damping: 0.25 });
  const glareY = spring(50, { stiffness: 0.1, damping: 0.25 });
  const glareOpacity = spring(0, { stiffness: 0.1, damping: 0.25 });

  function handleMouseMove(e) {
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -18;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 18;
    rotateX.set(rx); rotateY.set(ry);
    glareX.set(((e.clientX - rect.left) / rect.width) * 100);
    glareY.set(((e.clientY - rect.top) / rect.height) * 100);
  }

  function handleMouseEnter() { isHovered = true; glareOpacity.set(0.15); }
  function handleMouseLeave() {
    isHovered = false;
    rotateX.set(0); rotateY.set(0); glareOpacity.set(0);
  }
</script>

<div
  class="tilt-wrapper"
  bind:this={card}
  on:mousemove={handleMouseMove}
  on:mouseenter={handleMouseEnter}
  on:mouseleave={handleMouseLeave}
  role="article"
  style="transform: perspective(1000px) rotateX({$rotateX}deg) rotateY({$rotateY}deg);"
>
  <div class="tilt-content">
    <div
      class="glare"
      style="background: radial-gradient(circle at {$glareX}% {$glareY}%, rgba(255,255,255,0.7), transparent); opacity: {$glareOpacity};"
    ></div>

    <div class="card-inner">
      <h3 class="title text-gradient">{project.title}</h3>
      <p class="description">{project.description}</p>

      <div class="tags">
        {#each project.tags as tag}
          <span class="tag">{tag}</span>
        {/each}
      </div>

      <div class="overlay {isHovered ? 'visible' : ''}">
        {#if project.video}
          <div class="overlay-content video-overlay">
            <div class="video-frame">
              <iframe
                src={project.video}
                title={`${project.title} video`}
                frameborder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerpolicy="strict-origin-when-cross-origin"
                allowfullscreen
              ></iframe>
            </div>
            <p class="details">{project.details}</p>
          </div>
        {:else}
          <div class="overlay-content">
            <p class="details">{project.details}</p>
          </div>
        {/if}
      </div>
    </div>
  </div>
</div>

<style>
  .tilt-wrapper {
    width: 100%;
    height: 320px;
    border-radius: 20px;
    transform-style: preserve-3d;
    cursor: pointer;
  }

  .tilt-content {
    position: relative;
    width: 100%; height: 100%;
    background: var(--card-bg);
    backdrop-filter: blur(12px);
    border: 1px solid var(--glass-border);
    border-radius: 20px;
    overflow: hidden;
    box-shadow: var(--card-shadow);
    transition: background 0.4s ease, border-color 0.4s ease;
  }

  .glare {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 10;
    transition: opacity 0.3s;
    border-radius: 20px;
  }

  .card-inner {
    padding: 2.5rem;
    height: 100%;
    display: flex;
    flex-direction: column;
    position: relative;
    z-index: 2;
  }

  .title {
    font-size: 1.35rem;
    margin-bottom: 0.75rem;
    font-weight: 700;
    line-height: 1.3;
  }

  .description {
    color: var(--text-secondary);
    font-size: 0.9rem;
    flex-grow: 1;
    line-height: 1.6;
    transition: color 0.4s ease;
  }

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 1.5rem;
  }

  .tag {
    font-size: 0.72rem;
    padding: 0.25rem 0.75rem;
    background: var(--accent-blue-dim);
    color: var(--accent-blue);
    border-radius: 20px;
    border: 1px solid var(--accent-blue-dim);
    font-weight: 600;
    letter-spacing: 0.04em;
    transition: background 0.4s ease, color 0.4s ease;
  }

  .overlay {
    position: absolute;
    inset: 0;
    background: var(--overlay-bg);
    backdrop-filter: blur(8px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2rem;
    opacity: 0;
    transform: translateY(100%);
    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    z-index: 5;
    border-radius: 20px;
  }

  .overlay.visible { opacity: 1; transform: translateY(0); }

  .overlay-content {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1rem;
  }

  .video-overlay {
    height: 100%;
  }

  .video-frame {
    width: 100%;
    aspect-ratio: 16 / 9;
    border-radius: 14px;
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.15);
    background: rgba(0, 0, 0, 0.25);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.25);
  }

  .video-frame iframe {
    width: 100%;
    height: 100%;
    border: 0;
    display: block;
  }

  .details {
    color: var(--text-primary);
    text-align: center;
    font-size: 0.9rem;
    line-height: 1.7;
    transition: color 0.4s ease;
    margin: 0;
  }
</style>
