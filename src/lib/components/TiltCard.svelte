<script>
	import { spring } from "svelte/motion";

	export let project;

	let card;
	let selectedMedia = null;

	const rotateX = spring(0, {
		stiffness: 0.1,
		damping: 0.25
	});

	const rotateY = spring(0, {
		stiffness: 0.1,
		damping: 0.25
	});

	const glareX = spring(50, {
		stiffness: 0.1,
		damping: 0.25
	});

	const glareY = spring(50, {
		stiffness: 0.1,
		damping: 0.25
	});

	const glareOpacity = spring(0, {
		stiffness: 0.1,
		damping: 0.25
	});

	function handleMouseMove(e) {
		if (!card) return;

		const rect = card.getBoundingClientRect();

		const rx =
			((e.clientY - rect.top) / rect.height - 0.5) * -6;

		const ry =
			((e.clientX - rect.left) / rect.width - 0.5) * 6;

		rotateX.set(rx);
		rotateY.set(ry);

		glareX.set(
			((e.clientX - rect.left) / rect.width) * 100
		);

		glareY.set(
			((e.clientY - rect.top) / rect.height) * 100
		);
	}

	function handleMouseEnter() {
		glareOpacity.set(0.08);
	}

	function handleMouseLeave() {
		rotateX.set(0);
		rotateY.set(0);
		glareOpacity.set(0);
	}

	function openMedia(media) {
		selectedMedia = media;
	}

	function closeMedia() {
		selectedMedia = null;
	}
</script>

<svelte:window
	on:keydown={(event) => {
		if (event.key === "Escape") {
			closeMedia();
		}
	}}
/>

<div
	class="tilt-wrapper"
	bind:this={card}
	on:mousemove={handleMouseMove}
	on:mouseenter={handleMouseEnter}
	on:mouseleave={handleMouseLeave}
	style="transform: perspective(1200px) rotateX({$rotateX}deg) rotateY({$rotateY}deg);"
>
	<div class="tilt-content">

		<div
			class="glare"
			style="background: radial-gradient(circle at {$glareX}% {$glareY}%, rgba(255,255,255,0.6), transparent 45%); opacity: {$glareOpacity};"
		></div>

		<div class="project-layout">

			<!-- LEFT SIDE -->
			<div class="project-info">

				<span class="section-label">
					FEATURED PROJECT
				</span>

				{#if project.status}
					<div class="status-badge">
						<span class="status-text">{project.status}</span>
					</div>
				{/if}

				<h3 class="title text-gradient">
					{project.title}
				</h3>

				<p class="description">
					{project.description}
				</p>

				{#if project.details}
					<div class="details-section">

						<span class="details-label">
							PROJECT OVERVIEW
						</span>

						<p class="details">
							{project.details}
						</p>

					</div>
				{/if}

				<div class="tags">
					{#each project.tags as tag}
						<span class="tag">
							{tag}
						</span>
					{/each}
				</div>

				<!-- PROJECT LINKS -->
				{#if project.links?.length}
					<div class="project-links">

						{#each project.links as link}
							<a
								href={link.href}
								target="_blank"
								rel="noopener noreferrer"
								class="project-link"
								on:click|stopPropagation
							>
								<span>
									{link.label}
								</span>

								<span class="link-arrow">
									↗
								</span>
							</a>
						{/each}

					</div>
				{/if}

				{#if project.video}
					<div class="video-section">

						<span class="details-label">
							PROJECT VIDEO
						</span>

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

					</div>
				{/if}

			</div>


			<!-- RIGHT SIDE -->
			<div class="project-evidence">

				<div class="evidence-header">

					<div>
						<span class="section-label">
							PROJECT EVIDENCE
						</span>

						<h4>
							Work, Prototype & Achievement
						</h4>
					</div>

					<span class="item-count">
						{project.media?.length || 0} ITEMS
					</span>

				</div>


				<div class="media-grid">

					{#if project.media?.length}

						{#each project.media as media}

							<button
								class="media-item"
								class:featured={media.featured}
								type="button"
								on:click={() => openMedia(media)}
							>

								<img
									src={media.src}
									alt={media.label || project.title}
									loading="lazy"
								/>

								<div class="media-label">

									<span>
										{media.label || "Project Evidence"}
									</span>

								</div>

							</button>

						{/each}

					{:else}

						<div class="empty-media">

							<div class="empty-icon">
								+
							</div>

							<strong>
								Project evidence coming soon
							</strong>

							<span>
								Add prototype photos, diagrams,
								certificates, documentation,
								or other project work.
							</span>

						</div>

					{/if}

				</div>

			</div>

		</div>

	</div>
</div>


<!-- LIGHTBOX -->

{#if selectedMedia}

	<div
		class="lightbox"
		role="presentation"
		on:click={(event) => {
			if (event.target === event.currentTarget) {
				closeMedia();
			}
		}}
	>

		<button
			class="close-button"
			type="button"
			aria-label="Close image"
			on:click={closeMedia}
		>
			×
		</button>

		<div class="lightbox-content">

			<img
				src={selectedMedia.src}
				alt={selectedMedia.label || project.title}
			/>

			<span>
				{selectedMedia.label || project.title}
			</span>

		</div>

	</div>

{/if}


<style>
	.tilt-wrapper {
		width: 100%;
		transform-style: preserve-3d;
	}

	.tilt-content {
		position: relative;
		width: 100%;
		background: var(--card-bg);
		backdrop-filter: blur(12px);
		border: 1px solid var(--glass-border);
		border-radius: 24px;
		overflow: hidden;
		box-shadow: var(--card-shadow);
		transition:
			background 0.4s ease,
			border-color 0.4s ease,
			box-shadow 0.4s ease;
	}

	.glare {
		position: absolute;
		inset: 0;
		pointer-events: none;
		z-index: 10;
		transition: opacity 0.3s;
	}

	.project-layout {
		display: grid;
		grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
		gap: 3rem;
		padding: 2.5rem;
		position: relative;
		z-index: 2;
	}

	/* LEFT */

	.project-info {
		display: flex;
		flex-direction: column;
		justify-content: center;
		min-width: 0;
	}

	.section-label {
		font-size: 0.68rem;
		font-weight: 700;
		letter-spacing: 0.16em;
		color: var(--accent-blue);
	}

	.title {
		font-size: clamp(1.5rem, 2.5vw, 2.25rem);
		margin: 0.75rem 0;
		font-weight: 700;
		line-height: 1.2;
	}

	.status-badge {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		margin-top: 0.75rem;
		padding: 0.4rem 0.95rem;
		width: fit-content;
		max-width: 100%;
		align-self: flex-start;
		border-radius: 999px;
		overflow: hidden;
		background: linear-gradient(
			115deg,
			#c9a227 0%,
			#d4af37 18%,
			#fff6d6 32%,
			#d4af37 45%,
			#d4af37 58%,
			#fff6d6 72%,
			#d4af37 86%,
			#c9a227 100%
		);
		background-size: 250% 100%;
		animation: shimmer 3.2s linear infinite;
		box-shadow:
			0 2px 10px rgba(212, 175, 55, 0.45),
			inset 0 1px 0 rgba(255, 255, 255, 0.6);
		border: 1px solid rgba(255, 223, 128, 0.6);
	}

	.status-text {
		position: relative;
		font-size: 0.68rem;
		font-weight: 800;
		letter-spacing: 0.08em;
		color: #3a2a00;
		text-shadow: 0 1px 0 rgba(255, 255, 255, 0.5);
		line-height: 1.4;
	}

	@keyframes shimmer {
		0% { background-position: 0% 50%; }
		100% { background-position: -250% 50%; }
	}

	.description {
		color: var(--text-secondary);
		font-size: 0.95rem;
		line-height: 1.7;
		margin: 0;
	}

	.details-section {
		margin-top: 1.5rem;
		padding-top: 1.25rem;
		border-top: 1px solid var(--glass-border);
	}

	.details-label {
		font-size: 0.65rem;
		font-weight: 700;
		letter-spacing: 0.14em;
		color: var(--accent-blue);
	}

	.details {
		color: var(--text-primary);
		font-size: 0.86rem;
		line-height: 1.7;
		margin: 0.6rem 0 0;
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: 1.5rem;
	}

	.tag {
		font-size: 0.72rem;
		padding: 0.3rem 0.75rem;
		background: var(--accent-blue-dim);
		color: var(--accent-blue);
		border-radius: 20px;
		border: 1px solid var(--accent-blue-dim);
		font-weight: 600;
		letter-spacing: 0.04em;
	}

	/* PROJECT LINKS */

	.project-links {
		display: flex;
		flex-wrap: wrap;
		gap: 0.7rem;
		margin-top: 1.25rem;
	}

	.project-link {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.45rem;

		padding: 0.65rem 0.9rem;

		border: 1px solid var(--glass-border);
		border-radius: 10px;

		background: rgba(255, 255, 255, 0.025);

		color: var(--text-primary);

		text-decoration: none;

		font-size: 0.72rem;
		font-weight: 600;

		transition:
			transform 0.2s ease,
			border-color 0.2s ease,
			background 0.2s ease,
			color 0.2s ease;
	}

	.project-link:hover {
		transform: translateY(-2px);
		border-color: var(--accent-blue);
		background: var(--accent-blue-dim);
		color: var(--accent-blue);
	}

	.link-arrow {
		font-size: 0.85rem;
		opacity: 0.75;
	}

	.video-section {
		margin-top: 1.5rem;
	}

	.video-frame {
		width: 100%;
		aspect-ratio: 16 / 9;
		margin-top: 0.65rem;
		border-radius: 14px;
		overflow: hidden;
		border: 1px solid var(--glass-border);
	}

	.video-frame iframe {
		width: 100%;
		height: 100%;
		border: 0;
		display: block;
	}

	/* RIGHT */

	.project-evidence {
		min-width: 0;
		padding-left: 2rem;
		border-left: 1px solid var(--glass-border);
	}

	.evidence-header {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem;
		margin-bottom: 1.25rem;
	}

	.evidence-header h4 {
		margin: 0.45rem 0 0;
		font-size: 1rem;
		color: var(--text-primary);
	}

	.item-count {
		font-size: 0.65rem;
		color: var(--text-secondary);
		white-space: nowrap;
		padding-top: 0.2rem;
	}

	.media-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.85rem;
	}

	.media-item {
		position: relative;
		width: 100%;
		aspect-ratio: 4 / 3;
		padding: 0;
		border: 1px solid var(--glass-border);
		border-radius: 16px;
		overflow: hidden;
		background: rgba(255, 255, 255, 0.03);
		cursor: pointer;
	}

	.media-item.featured {
		grid-column: 1 / -1;
		aspect-ratio: 16 / 9;
	}

	.media-item img {
		width: 100%;
		height: 100%;
		display: block;
		object-fit: cover;
		transition: transform 0.4s ease;
	}

	.media-item:hover img {
		transform: scale(1.05);
	}

	.media-label {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 2rem 0.75rem 0.65rem;
		background: linear-gradient(
			to top,
			rgba(0, 0, 0, 0.8),
			transparent
		);
		text-align: left;
		color: white;
	}

	.media-label span {
		font-size: 0.72rem;
		font-weight: 600;
	}

	.empty-media {
		grid-column: 1 / -1;
		min-height: 300px;
		border: 1px dashed var(--glass-border);
		border-radius: 18px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
		padding: 2rem;
		color: var(--text-secondary);
	}

	.empty-icon {
		width: 46px;
		height: 46px;
		border-radius: 50%;
		border: 1px solid var(--glass-border);
		display: grid;
		place-items: center;
		font-size: 1.5rem;
		color: var(--accent-blue);
		margin-bottom: 0.8rem;
	}

	.empty-media strong {
		color: var(--text-primary);
		font-size: 0.9rem;
	}

	.empty-media span {
		font-size: 0.75rem;
		line-height: 1.6;
		margin-top: 0.5rem;
		max-width: 260px;
	}

	/* LIGHTBOX */

	.lightbox {
		position: fixed;
		inset: 0;
		z-index: 9999;
		background: rgba(0, 0, 0, 0.9);
		backdrop-filter: blur(12px);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 2rem;
	}

	.lightbox-content {
		max-width: min(1000px, 90vw);
		max-height: 90vh;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		color: white;
	}

	.lightbox-content img {
		max-width: 100%;
		max-height: 80vh;
		object-fit: contain;
		border-radius: 14px;
	}

	.lightbox-content span {
		font-size: 0.8rem;
		color: rgba(255, 255, 255, 0.8);
	}

	.close-button {
		position: absolute;
		top: 1.25rem;
		right: 1.25rem;
		width: 42px;
		height: 42px;
		border-radius: 50%;
		border: 1px solid rgba(255, 255, 255, 0.2);
		background: rgba(255, 255, 255, 0.08);
		color: white;
		font-size: 1.8rem;
		cursor: pointer;
	}

	/* RESPONSIVE */

	@media (max-width: 900px) {
		.project-layout {
			grid-template-columns: 1fr;
			gap: 2rem;
		}

		.project-evidence {
			padding-left: 0;
			padding-top: 2rem;
			border-left: 0;
			border-top: 1px solid var(--glass-border);
		}
	}

	@media (max-width: 600px) {
		.project-layout {
			padding: 1.25rem;
		}

		.media-grid {
			grid-template-columns: 1fr;
		}

		.media-item,
		.media-item.featured {
			grid-column: 1 / -1;
			aspect-ratio: 16 / 10;
		}

		.evidence-header {
			flex-direction: column;
		}
	}
</style>