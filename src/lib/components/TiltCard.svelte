<script>
	import { spring } from 'svelte/motion';
	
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
		const width = rect.width;
		const height = rect.height;
		
		const mouseX = e.clientX - rect.left;
		const mouseY = e.clientY - rect.top;
		
		const rx = ((mouseY / height) - 0.5) * -20; // max rotation 20deg
		const ry = ((mouseX / width) - 0.5) * 20;

		rotateX.set(rx);
		rotateY.set(ry);
		
		glareX.set((mouseX / width) * 100);
		glareY.set((mouseY / height) * 100);
	}

	function handleMouseEnter() {
		isHovered = true;
		glareOpacity.set(0.2);
	}

	function handleMouseLeave() {
		isHovered = false;
		rotateX.set(0);
		rotateY.set(0);
		glareOpacity.set(0);
	}
</script>

<div 
	class="tilt-card-wrapper"
	bind:this={card}
	on:mousemove={handleMouseMove}
	on:mouseenter={handleMouseEnter}
	on:mouseleave={handleMouseLeave}
	style="transform: perspective(1000px) rotateX({$rotateX}deg) rotateY({$rotateY}deg);"
>
	<div class="tilt-card-content">
		<div 
			class="glare" 
			style="background: radial-gradient(circle at {$glareX}% {$glareY}%, rgba(255,255,255,0.8), transparent); opacity: {$glareOpacity};"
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
				<div class="overlay-content">
					<p class="details">{project.details}</p>
				</div>
			</div>
		</div>
	</div>
</div>

<style>
	.tilt-card-wrapper {
		width: 100%;
		height: 350px;
		border-radius: 20px;
		transform-style: preserve-3d;
		transition: transform 0.1s ease-out;
		cursor: pointer;
	}

	.tilt-card-content {
		position: relative;
		width: 100%;
		height: 100%;
		background: var(--glass-bg);
		backdrop-filter: blur(10px);
		border: 1px solid var(--glass-border);
		border-radius: 20px;
		overflow: hidden;
		box-shadow: 0 10px 30px rgba(0,0,0,0.5);
	}

	.glare {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
		z-index: 10;
		transition: opacity 0.3s ease;
	}

	.card-inner {
		padding: 2.5rem;
		height: 100%;
		display: flex;
		flex-direction: column;
		transform: translateZ(30px);
		z-index: 2;
	}

	.title {
		font-size: 1.5rem;
		margin-bottom: 1rem;
		font-weight: 600;
	}

	.description {
		color: var(--text-secondary);
		font-size: 0.95rem;
		flex-grow: 1;
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: 1.5rem;
	}

	.tag {
		font-size: 0.75rem;
		padding: 0.3rem 0.8rem;
		background: rgba(0, 240, 255, 0.1);
		color: var(--accent-blue);
		border-radius: 20px;
		border: 1px solid rgba(0, 240, 255, 0.2);
	}

	.overlay {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		background: rgba(10, 10, 15, 0.95);
		backdrop-filter: blur(5px);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 2rem;
		opacity: 0;
		transform: translateY(100%);
		transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
		z-index: 5;
	}

	.overlay.visible {
		opacity: 1;
		transform: translateY(0);
	}

	.overlay-content {
		transform: translateZ(50px);
	}

	.details {
		color: var(--text-primary);
		text-align: center;
		font-size: 0.9rem;
		line-height: 1.6;
	}
</style>
