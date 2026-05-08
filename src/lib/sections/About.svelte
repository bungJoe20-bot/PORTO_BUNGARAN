<script>
	import SectionHeader from '../components/SectionHeader.svelte';
	import GlassContainer from '../components/GlassContainer.svelte';
</script>

<section id="about" class="container">
	<SectionHeader title="About Me" subtitle="Introduction" align="center" />
	
	<div class="about-grid">
		<GlassContainer padding="3rem" className="about-content">
			<p>
				I am an Electrical Engineering student at ITPLN with a deep passion for the intersection of 
				<strong>Software Engineering</strong> and <strong>Industrial Control Systems</strong>.
			</p>
			<p>
				My journey began with a curiosity about how things work, leading me to dive deep into IoT, Robotics, and full-stack web development. I believe that the future lies in the seamless integration of intelligent hardware and scalable software platforms.
			</p>
			<p>
				Whether it's developing complex algorithms like Fuzzy Logic and MRAC for closed-loop control systems, or building responsive, high-performance web applications with modern frameworks like SvelteKit, I thrive on solving complex problems.
			</p>
			
			<div class="stats">
				<div class="stat-item">
					<span class="text-gradient stat-number">Full-Stack</span>
					<span class="stat-label">Web Dev</span>
				</div>
				<div class="stat-item">
					<span class="text-gradient stat-number">IoT & PLC</span>
					<span class="stat-label">Hardware Logic</span>
				</div>
				<div class="stat-item">
					<span class="text-gradient stat-number">Robotics</span>
					<span class="stat-label">Autonomous Sys</span>
				</div>
			</div>
		</GlassContainer>
		
		<div class="image-container">
			<div class="image-glow"></div>
			<!-- Placeholder for actual image -->
			<div class="image-placeholder">
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
					<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
					<circle cx="12" cy="7" r="4"></circle>
				</svg>
			</div>
		</div>
	</div>
</section>

<style>
	.about-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 4rem;
		align-items: center;
	}

	.about-content p {
		font-size: 1.1rem;
		color: var(--text-secondary);
		margin-bottom: 1.5rem;
		line-height: 1.8;
	}

	.about-content p strong {
		color: var(--text-primary);
		font-weight: 600;
	}

	.stats {
		display: flex;
		gap: 2rem;
		margin-top: 3rem;
		padding-top: 2rem;
		border-top: 1px solid var(--glass-border);
	}

	.stat-item {
		display: flex;
		flex-direction: column;
	}

	.stat-number {
		font-size: 1.5rem;
		font-weight: 700;
		margin-bottom: 0.2rem;
	}

	.stat-label {
		font-size: 0.85rem;
		color: var(--text-secondary);
		text-transform: uppercase;
		letter-spacing: 1px;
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
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		width: 100%;
		height: 100%;
		background: radial-gradient(circle, var(--accent-purple-dim) 0%, transparent 70%);
		filter: blur(40px);
		z-index: 0;
	}

	.image-placeholder {
		width: 80%;
		height: 80%;
		background: var(--glass-bg);
		border: 1px solid var(--glass-border);
		border-radius: 30px;
		backdrop-filter: blur(10px);
		position: relative;
		z-index: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		color: var(--text-secondary);
		box-shadow: 0 20px 40px rgba(0,0,0,0.4);
		transition: transform 0.3s ease;
	}

	.image-placeholder:hover {
		transform: translateY(-10px);
	}

	.image-placeholder svg {
		width: 100px;
		height: 100px;
		opacity: 0.5;
	}

	@media (max-width: 992px) {
		.about-grid {
			grid-template-columns: 1fr;
		}
		.image-container {
			max-width: 400px;
			margin: 0 auto;
		}
	}
</style>
