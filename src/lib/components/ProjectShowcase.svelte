<script>
  export let project;

  let selectedMedia = null;
  let selectedIndex = 0;

  $: galleryMedia = (project.media || []).filter(
    (media) =>
      ["image", "certificate", "document"].includes(media.kind) &&
      media.src
  );

  function openMedia(media) {
    const index = galleryMedia.findIndex((item) => item === media);

    if (index === -1) return;

    selectedIndex = index;
    selectedMedia = galleryMedia[index];
    document.body.style.overflow = "hidden";
  }

  function closeMedia() {
    selectedMedia = null;
    document.body.style.overflow = "";
  }

  function nextMedia() {
    if (!galleryMedia.length) return;

    selectedIndex =
      (selectedIndex + 1) % galleryMedia.length;

    selectedMedia = galleryMedia[selectedIndex];
  }

  function previousMedia() {
    if (!galleryMedia.length) return;

    selectedIndex =
      (selectedIndex - 1 + galleryMedia.length) %
      galleryMedia.length;

    selectedMedia = galleryMedia[selectedIndex];
  }

  function handleKeydown(event) {
    if (!selectedMedia) return;

    if (event.key === "Escape") {
      closeMedia();
    }

    if (event.key === "ArrowRight") {
      nextMedia();
    }

    if (event.key === "ArrowLeft") {
      previousMedia();
    }
  }

  function openExternal(media) {
    if (media.href) {
      window.open(
        media.href,
        "_blank",
        "noopener,noreferrer"
      );
    }
  }
</script>

<svelte:window on:keydown={handleKeydown} />

<article class="project-card" id={project.id}>
  <!-- =====================================================
       LEFT SIDE — PROJECT INFORMATION
  ====================================================== -->

  <div class="project-info">

    <div class="project-topline">
      <span class="project-index">
        {project.index}
      </span>

      <span class="project-type">
        {project.type}
      </span>
    </div>

    <div class="project-heading">
      <div>
        <h3 class="project-title text-gradient">
          {project.title}
        </h3>

        {#if project.period}
          <span class="project-period">
            {project.period}
          </span>
        {/if}
      </div>
    </div>

    {#if project.organization}
      <p class="project-org">
        {project.organization}
      </p>
    {/if}

    {#if project.description}
      <p class="project-description">
        {project.description}
      </p>
    {/if}

    {#if project.role}
      <div class="detail-block">
        <span class="detail-label">
          MY ROLE
        </span>

        <p>
          {project.role}
        </p>
      </div>
    {/if}

    {#if project.highlights?.length}
      <div class="detail-block">
        <span class="detail-label">
          KEY WORK
        </span>

        <div class="highlights">
          {#each project.highlights as item}
            <div class="highlight-row">
              <span class="highlight-dot"></span>

              <span>
                {item}
              </span>
            </div>
          {/each}
        </div>
      </div>
    {/if}

    {#if project.outcome}
      <div class="detail-block outcome-block">
        <span class="detail-label">
          OUTCOME
        </span>

        <p>
          {project.outcome}
        </p>
      </div>
    {/if}

    {#if project.tags?.length}
      <div class="detail-block">
        <span class="detail-label">
          TECHNOLOGIES
        </span>

        <div class="tags">
          {#each project.tags as tag}
            <span class="tag">
              {tag}
            </span>
          {/each}
        </div>
      </div>
    {/if}

    {#if project.links?.length}
      <div class="project-links">
        {#each project.links as link}
          <a
            href={link.href}
            target="_blank"
            rel="noreferrer"
            class="project-link"
          >
            {link.label}
            <span>↗</span>
          </a>
        {/each}
      </div>
    {/if}

  </div>


  <!-- =====================================================
       RIGHT SIDE — PROJECT EVIDENCE / GALLERY
  ====================================================== -->

  <div class="project-media">

    <div class="media-header">

      <div>
        <span class="media-eyebrow">
          PROJECT EVIDENCE
        </span>

        <h4>
          Build it. Show it. Prove it.
        </h4>
      </div>

      <span class="media-count">
        {project.media?.length || 0} items
      </span>

    </div>


    <div class="media-grid">

      {#each project.media || [] as media}

        <article
          class:featured={media.featured}
          class:clickable={
            (
              ["image", "certificate", "document"].includes(
                media.kind
              ) &&
              !!media.src
            ) ||
            !!media.href
          }
          class="
            media-tile
            {media.kind === 'video'
              ? 'video-tile'
              : ''}
            {media.kind === 'certificate'
              ? 'certificate-tile'
              : ''}
            {media.kind === 'document'
              ? 'document-tile'
              : ''}
          "
          role={
            (
              ["image", "certificate", "document"].includes(
                media.kind
              ) &&
              media.src
            ) ||
            media.href
              ? "button"
              : undefined
          }
          tabindex={
            (
              ["image", "certificate", "document"].includes(
                media.kind
              ) &&
              media.src
            ) ||
            media.href
              ? 0
              : undefined
          }
          on:click={() => {
            if (
              ["image", "certificate", "document"].includes(
                media.kind
              ) &&
              media.src
            ) {
              openMedia(media);
            } else if (media.href) {
              openExternal(media);
            }
          }}
          on:keydown={(event) => {
            if (
              event.key !== "Enter" &&
              event.key !== " "
            ) {
              return;
            }

            if (
              ["image", "certificate", "document"].includes(
                media.kind
              ) &&
              media.src
            ) {
              openMedia(media);
            } else if (media.href) {
              openExternal(media);
            }
          }}
        >

          <!-- IMAGE / CERTIFICATE / DOCUMENT -->

          {#if
            media.src &&
            ["image", "certificate", "document"].includes(
              media.kind
            )
          }

            <img
              src={media.src}
              alt={
                media.alt ||
                `${project.title} — ${
                  media.label || media.kind
                }`
              }
              loading="lazy"
              class:document-preview={
                media.kind === "document" ||
                media.kind === "certificate"
              }
            />


          <!-- VIDEO -->

          {:else if media.src && media.kind === "video"}

            <div class="video-frame">

              <iframe
                src={media.src}
                title={`${project.title} project video`}
                loading="lazy"
                frameborder="0"
                allow="
                  accelerometer;
                  autoplay;
                  clipboard-write;
                  encrypted-media;
                  gyroscope;
                  picture-in-picture;
                  web-share
                "
                referrerpolicy="strict-origin-when-cross-origin"
                allowfullscreen
              ></iframe>

            </div>


          <!-- EMPTY / PLACEHOLDER -->

          {:else}

            <div class="media-placeholder">

              <span class="placeholder-icon">

                {#if media.kind === "certificate"}
                  CERT
                {:else if media.kind === "document"}
                  DOC
                {:else if media.kind === "video"}
                  VIDEO
                {:else}
                  IMG
                {/if}

              </span>

              <span class="placeholder-title">
                {media.label || "Add project evidence"}
              </span>

              {#if media.hint}
                <span class="placeholder-hint">
                  {media.hint}
                </span>
              {/if}

            </div>

          {/if}


          <!-- MEDIA META -->

          <div class="media-meta">

            <div>

              <span>
                {media.label ||
                  (media.kind === "certificate"
                    ? "Certificate"
                    : "Project Media")}
              </span>

              {#if media.caption}
                <small>
                  {media.caption}
                </small>
              {/if}

            </div>

            {#if media.kind === "certificate"}

              <span class="media-badge">
                CREDENTIAL
              </span>

            {:else if media.kind === "document"}

              <span class="media-badge">
                DOCUMENT
              </span>

            {/if}

          </div>

        </article>

      {/each}


      {#if !project.media?.length}

        <div class="empty-media">

          <strong>
            No evidence added yet.
          </strong>

          <span>
            Add images, videos, certificates,
            documents, or diagrams in the
            project data.
          </span>

        </div>

      {/if}

    </div>
  </div>
</article>


<!-- =====================================================
     LIGHTBOX
====================================================== -->

{#if selectedMedia}

  <div
    class="lightbox"
    role="presentation"
    on:click={(event) =>
      event.target === event.currentTarget &&
      closeMedia()
    }
  >

    <button
      class="lightbox-close"
      type="button"
      aria-label="Close preview"
      on:click={closeMedia}
    >
      ×
    </button>


    {#if galleryMedia.length > 1}

      <button
        class="lightbox-nav prev"
        type="button"
        aria-label="Previous image"
        on:click={previousMedia}
      >
        ‹
      </button>

    {/if}


    <div class="lightbox-content">

      <img
        src={selectedMedia.src}
        alt={
          selectedMedia.alt ||
          selectedMedia.label ||
          project.title
        }
      />

      <div class="lightbox-caption">

        <strong>
          {selectedMedia.label ||
            "Project Evidence"}
        </strong>

        {#if selectedMedia.caption}
          <span>
            {selectedMedia.caption}
          </span>
        {/if}

        <small>
          {selectedIndex + 1}
          /
          {galleryMedia.length}
        </small>

      </div>

    </div>


    {#if galleryMedia.length > 1}

      <button
        class="lightbox-nav next"
        type="button"
        aria-label="Next image"
        on:click={nextMedia}
      >
        ›
      </button>

    {/if}

  </div>

{/if}


<style>
  /* =====================================================
     MAIN CARD
  ====================================================== */

  .project-card {
    display: grid;

    grid-template-columns:
      minmax(320px, 0.88fr)
      minmax(0, 1.42fr);

    gap:
      clamp(1.5rem, 3vw, 2.5rem);

    padding:
      clamp(1.25rem, 3vw, 2.25rem);

    border:
      1px solid
      var(--glass-border);

    border-radius: 28px;

    background:
      linear-gradient(
        145deg,
        var(--card-bg),
        rgba(255, 255, 255, 0.018)
      );

    box-shadow:
      var(--card-shadow);

    backdrop-filter:
      blur(18px);

    overflow: hidden;

    position: relative;

    isolation: isolate;
  }


  .project-card::before {
    content: "";

    position: absolute;

    inset:
      auto
      auto
      -45%
      -8%;

    width: 45%;

    aspect-ratio: 1;

    border-radius: 50%;

    background:
      var(--accent-purple-dim);

    filter:
      blur(80px);

    opacity: 0.4;

    z-index: -1;

    pointer-events: none;
  }


  .project-info,
  .project-media {
    min-width: 0;
  }


  /* =====================================================
     LEFT SIDE
  ====================================================== */

  .project-info {
    display: flex;

    flex-direction: column;

    justify-content: center;

    padding: 0.25rem;
  }


  .project-topline,
  .project-heading,
  .media-header,
  .project-links {
    display: flex;

    align-items: center;

    justify-content: space-between;

    gap: 1rem;
  }


  .project-topline {
    margin-bottom: 1rem;
  }


  .project-index {
    font-size: 0.78rem;

    color:
      var(--accent-blue);

    letter-spacing:
      0.16em;

    font-weight: 800;
  }


  .project-type,
  .media-eyebrow,
  .detail-label {
    font-size: 0.66rem;

    text-transform: uppercase;

    letter-spacing:
      0.15em;

    color:
      var(--text-secondary);
  }


  .project-heading {
    align-items:
      flex-start;
  }


  .project-title {
    font-size:
      clamp(
        1.55rem,
        3vw,
        2.25rem
      );

    line-height: 1.12;

    margin: 0;
  }


  .project-period {
    display: inline-block;

    margin-top: 0.45rem;

    color:
      var(--text-secondary);

    font-size: 0.74rem;
  }


  .project-org {
    color:
      var(--accent-blue);

    font-size: 0.84rem;

    margin:
      0.7rem
      0
      0;

    font-weight: 700;

    line-height: 1.5;
  }


  .project-description {
    color:
      var(--text-secondary);

    line-height: 1.8;

    margin:
      0.95rem
      0
      0;

    font-size: 0.93rem;
  }


  .detail-block {
    margin-top:
      1.35rem;
  }


  .detail-block > p {
    color:
      var(--text-primary);

    line-height: 1.65;

    font-size: 0.84rem;

    margin:
      0.5rem
      0
      0;
  }


  .highlights {
    display: grid;

    gap: 0.65rem;

    margin-top:
      0.55rem;
  }


  .highlight-row {
    display: grid;

    grid-template-columns:
      8px
      minmax(0, 1fr);

    gap:
      0.7rem;

    color:
      var(--text-primary);

    font-size: 0.82rem;

    line-height: 1.6;
  }


  .highlight-dot {
    width: 6px;

    height: 6px;

    border-radius: 50%;

    background:
      var(--accent-blue);

    box-shadow:
      0 0 10px
      var(--accent-blue-dim);

    margin-top:
      0.5rem;
  }


  .tags {
    display: flex;

    flex-wrap: wrap;

    gap: 0.45rem;

    margin-top:
      0.55rem;
  }


  .tag {
    font-size: 0.68rem;

    padding:
      0.3rem
      0.68rem;

    border-radius:
      999px;

    color:
      var(--accent-blue);

    background:
      var(--accent-blue-dim);

    border:
      1px solid
      var(--accent-blue-dim);

    font-weight: 700;

    letter-spacing:
      0.03em;
  }


  .outcome-block {
    padding:
      0.85rem
      0.95rem;

    border-left:
      2px solid
      var(--accent-blue);

    background:
      rgba(
        255,
        255,
        255,
        0.025
      );

    border-radius:
      0
      12px
      12px
      0;
  }


  .project-links {
    justify-content:
      flex-start;

    flex-wrap:
      wrap;

    margin-top:
      1.4rem;
  }


  .project-link {
    color:
      var(--text-primary);

    font-size: 0.82rem;

    font-weight: 700;

    border-bottom:
      1px solid
      var(--glass-border);

    padding-bottom:
      0.2rem;

    transition:
      color 0.25s ease,
      border-color 0.25s ease;
  }


  .project-link:hover {
    color:
      var(--accent-blue);

    border-color:
      var(--accent-blue);
  }


  /* =====================================================
     RIGHT SIDE / GALLERY
  ====================================================== */

  .project-media {
    display: flex;

    flex-direction: column;

    min-width: 0;
  }


  .media-header {
    align-items:
      flex-end;

    margin-bottom:
      1rem;
  }


  .media-header h4 {
    margin:
      0.35rem
      0
      0;

    font-size: 1rem;

    color:
      var(--text-primary);
  }


  .media-count {
    color:
      var(--text-secondary);

    font-size: 0.72rem;

    white-space:
      nowrap;
  }


  .media-grid {
    display: grid;

    grid-template-columns:
      repeat(
        2,
        minmax(0, 1fr)
      );

    gap: 0.9rem;

    align-items:
      stretch;
  }


  .media-tile {
    position: relative;

    min-width: 0;

    min-height:
      165px;

    aspect-ratio:
      4 / 3;

    overflow:
      hidden;

    border-radius:
      18px;

    border:
      1px solid
      var(--glass-border);

    background:
      rgba(
        255,
        255,
        255,
        0.025
      );

    outline: none;
  }


  .media-tile.featured {
    grid-column:
      1 / -1;

    aspect-ratio:
      16 / 8;
  }


  .media-tile.clickable {
    cursor:
      pointer;
  }


  .media-tile.clickable:focus-visible {
    box-shadow:
      0 0 0 2px
      var(--accent-blue);
  }


  .media-tile img,
  .video-frame,
  .video-frame iframe {
    width: 100%;

    height: 100%;

    display:
      block;
  }


  .media-tile img {
    object-fit:
      cover;

    transition:
      transform 0.45s ease;
  }


  .media-tile:hover img {
    transform:
      scale(1.035);
  }


  .media-tile img.document-preview {
    object-fit:
      contain;

    background:
      rgba(
        0,
        0,
        0,
        0.18
      );

    padding:
      0.65rem;
  }


  .video-frame {
    background:
      #000;
  }


  .video-frame iframe {
    border:
      0;
  }


  /* =====================================================
     EMPTY / PLACEHOLDER
  ====================================================== */

  .media-placeholder {
    position: absolute;

    inset: 0;

    display: flex;

    flex-direction: column;

    align-items: center;

    justify-content: center;

    text-align: center;

    padding: 1.1rem;

    background:
      radial-gradient(
        circle at 30% 20%,
        var(--accent-blue-dim),
        transparent 38%
      ),
      radial-gradient(
        circle at 70% 80%,
        var(--accent-purple-dim),
        transparent 40%
      ),
      rgba(
        255,
        255,
        255,
        0.02
      );
  }


  .placeholder-icon {
    display: inline-grid;

    place-items: center;

    min-width: 52px;

    height: 32px;

    padding:
      0
      0.65rem;

    border-radius:
      999px;

    border:
      1px solid
      var(--glass-border);

    color:
      var(--accent-blue);

    font-size: 0.65rem;

    font-weight: 800;

    letter-spacing:
      0.12em;

    margin-bottom:
      0.65rem;
  }


  .placeholder-title {
    color:
      var(--text-primary);

    font-size: 0.84rem;

    font-weight: 700;
  }


  .placeholder-hint {
    color:
      var(--text-secondary);

    font-size: 0.7rem;

    margin-top:
      0.35rem;

    line-height: 1.5;

    max-width:
      25rem;
  }


  /* =====================================================
     MEDIA META
  ====================================================== */

  .media-meta {
    position: absolute;

    left: 0;
    right: 0;
    bottom: 0;

    display: flex;

    align-items:
      flex-end;

    justify-content:
      space-between;

    gap: 0.6rem;

    padding:
      2.25rem
      0.85rem
      0.7rem;

    background:
      linear-gradient(
        to top,
        rgba(
          0,
          0,
          0,
          0.82
        ),
        transparent
      );

    color:
      white;

    pointer-events:
      none;
  }


  .media-meta > div {
    min-width: 0;
  }


  .media-meta span,
  .media-meta small {
    display:
      block;
  }


  .media-meta span {
    font-size: 0.7rem;

    font-weight: 700;
  }


  .media-meta small {
    font-size: 0.61rem;

    opacity: 0.72;

    margin-top:
      0.18rem;
  }


  .media-badge {
    flex-shrink: 0;

    font-size: 0.58rem !important;

    letter-spacing:
      0.08em;

    border:
      1px solid
      rgba(
        255,
        255,
        255,
        0.2
      );

    padding:
      0.22rem
      0.42rem;

    border-radius:
      999px;

    opacity: 0.85;
  }


  /* =====================================================
     EMPTY STATE
  ====================================================== */

  .empty-media {
    grid-column:
      1 / -1;

    min-height:
      220px;

    display: grid;

    place-items:
      center;

    text-align:
      center;

    color:
      var(--text-secondary);

    border:
      1px dashed
      var(--glass-border);

    border-radius:
      18px;

    padding:
      2rem;
  }


  .empty-media strong {
    color:
      var(--text-primary);

    margin-bottom:
      0.35rem;
  }


  /* =====================================================
     LIGHTBOX
  ====================================================== */

  .lightbox {
    position: fixed;

    inset: 0;

    z-index: 9999;

    display: grid;

    place-items:
      center;

    padding:
      1.5rem;

    background:
      rgba(
        3,
        3,
        8,
        0.9
      );

    backdrop-filter:
      blur(18px);
  }


  .lightbox-content {
    width:
      min(
        1100px,
        90vw
      );

    max-height:
      90vh;

    display:
      flex;

    flex-direction:
      column;

    align-items:
      center;

    gap:
      0.8rem;
  }


  .lightbox-content img {
    max-width:
      100%;

    max-height:
      78vh;

    width:
      auto;

    height:
      auto;

    object-fit:
      contain;

    border-radius:
      14px;

    box-shadow:
      0 24px 80px
      rgba(
        0,
        0,
        0,
        0.5
      );
  }


  .lightbox-caption {
    width:
      min(
        900px,
        90vw
      );

    color:
      white;

    display:
      flex;

    align-items:
      center;

    justify-content:
      space-between;

    gap:
      1rem;
  }


  .lightbox-caption span,
  .lightbox-caption small {
    color:
      rgba(
        255,
        255,
        255,
        0.65
      );

    font-size:
      0.74rem;
  }


  .lightbox-caption small {
    white-space:
      nowrap;
  }


  .lightbox-close,
  .lightbox-nav {
    position:
      absolute;

    display:
      grid;

    place-items:
      center;

    border:
      1px solid
      rgba(
        255,
        255,
        255,
        0.16
      );

    background:
      rgba(
        255,
        255,
        255,
        0.06
      );

    color:
      white;

    cursor:
      pointer;

    backdrop-filter:
      blur(10px);
  }


  .lightbox-close {
    top:
      1.2rem;

    right:
      1.2rem;

    width:
      42px;

    height:
      42px;

    border-radius:
      50%;

    font-size:
      1.7rem;

    line-height:
      1;
  }


  .lightbox-nav {
    top:
      50%;

    transform:
      translateY(-50%);

    width:
      48px;

    height:
      48px;

    border-radius:
      50%;

    font-size:
      2rem;
  }


  .lightbox-nav.prev {
    left:
      1.2rem;
  }


  .lightbox-nav.next {
    right:
      1.2rem;
  }


  /* =====================================================
     RESPONSIVE
  ====================================================== */

  @media (max-width: 980px) {
    .project-card {
      grid-template-columns:
        1fr;
    }
  }


  @media (max-width: 640px) {
    .project-card {
      padding:
        1.15rem;

      border-radius:
        22px;
    }


    .project-topline,
    .media-header {
      align-items:
        flex-start;
    }


    .project-heading {
      display:
        block;
    }


    .media-grid {
      grid-template-columns:
        1fr;
    }


    .media-tile,
    .media-tile.featured {
      grid-column:
        1 / -1;

      aspect-ratio:
        16 / 10;
    }


    .lightbox {
      padding:
        0.8rem;
    }


    .lightbox-nav {
      width:
        40px;

      height:
        40px;
    }


    .lightbox-nav.prev {
      left:
        0.65rem;
    }


    .lightbox-nav.next {
      right:
        0.65rem;
    }


    .lightbox-caption {
      flex-wrap:
        wrap;
    }
  }
</style>