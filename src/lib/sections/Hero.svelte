<script>
	import { onMount } from 'svelte';
	import Button from '../components/Button.svelte';

	let canvas;
	let ctx;
	let particles = [];
	let mouse = { x: null, y: null, radius: 150 };

	const titles = ["Software Engineer", "IoT & Robotics Developer", "Control Systems Specialist"];
	let currentTitleIndex = 0;
	let displayedTitle = "";
	let isDeleting = false;
	let typingSpeed = 100;

	onMount(() => {
		// Typing Effect
		const type = () => {
			const fullTitle = titles[currentTitleIndex];
			
			if (isDeleting) {
				displayedTitle = fullTitle.substring(0, displayedTitle.length - 1);
				typingSpeed = 50;
			} else {
				displayedTitle = fullTitle.substring(0, displayedTitle.length + 1);
				typingSpeed = 100;
			}

			if (!isDeleting && displayedTitle === fullTitle) {
				typingSpeed = 2000; // Pause at end
				isDeleting = true;
			} else if (isDeleting && displayedTitle === "") {
				isDeleting = false;
				currentTitleIndex = (currentTitleIndex + 1) % titles.length;
				typingSpeed = 500; // Pause before new word
			}

			setTimeout(type, typingSpeed);
		};
		setTimeout(type, 1000);

		// Particle System
		ctx = canvas.getContext('2d');
		let animationFrameId;

		const resize = () => {
			canvas.width = window.innerWidth;
			canvas.height = window.innerHeight;
			initParticles();
		};

		window.addEventListener('resize', resize);
		
		const handleMouseMove = (e) => {
			mouse.x = e.x;
			mouse.y = e.y;
		};
		window.addEventListener('mousemove', handleMouseMove);

		class Particle {
			constructor(x, y, dx, dy, size) {
				this.x = x;
				this.y = y;
				this.dx = dx;
				this.dy = dy;
				this.size = size;
				this.baseX = this.x;
				this.baseY = this.y;
				this.density = (Math.random() * 30) + 1;
			}

			draw() {
				ctx.beginPath();
				ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
				ctx.closePath();
				ctx.fillStyle = 'rgba(0, 240, 255, 0.5)';
				ctx.fill();
			}

			update() {
				// Mouse interaction
				let dx = mouse.x - this.x;
				let dy = mouse.y - this.y;
				let distance = Math.sqrt(dx * dx + dy * dy);
				let forceDirectionX = dx / distance;
				let forceDirectionY = dy / distance;
				let maxDistance = mouse.radius;
				let force = (maxDistance - distance) / maxDistance;
				let directionX = forceDirectionX * force * this.density;
				let directionY = forceDirectionY * force * this.density;

				if (distance < mouse.radius) {
					this.x -= directionX;
					this.y -= directionY;
				} else {
					if (this.x !== this.baseX) {
						let dx = this.x - this.baseX;
						this.x -= dx / 10;
					}
					if (this.y !== this.baseY) {
						let dy = this.y - this.baseY;
						this.y -= dy / 10;
					}
				}

				// Ambient movement
				this.baseX += this.dx;
				this.baseY += this.dy;

				if (this.baseX < 0 || this.baseX > canvas.width) this.dx = -this.dx;
				if (this.baseY < 0 || this.baseY > canvas.height) this.dy = -this.dy;

				this.draw();
			}
		}

		const initParticles = () => {
			particles = [];
			let numberOfParticles = (canvas.width * canvas.height) / 9000;
			for (let i = 0; i < numberOfParticles; i++) {
				let size = (Math.random() * 2) + 1;
				let x = (Math.random() * ((innerWidth - size * 2) - (size * 2)) + size * 2);
				let y = (Math.random() * ((innerHeight - size * 2) - (size * 2)) + size * 2);
				let dx = (Math.random() - 0.5) * 0.5;
				let dy = (Math.random() - 0.5) * 0.5;
				particles.push(new Particle(x, y, dx, dy, size));
			}
		};

		const animate = () => {
			requestAnimationFrame(animate);
			ctx.clearRect(0, 0, innerWidth, innerHeight);
			
			for (let i = 0; i < particles.length; i++) {
				particles[i].update();
			}
			connect();
		};

		const connect = () => {
			let opacityValue = 1;
			for (let a = 0; a < particles.length; a++) {
				for (let b = a; b < particles.length; b++) {
					let distance = ((particles[a].x - particles[b].x) * (particles[a].x - particles[b].x))
					+ ((particles[a].y - particles[b].y) * (particles[a].y - particles[b].y));
					
					if (distance < (canvas.width / 7) * (canvas.height / 7)) {
						opacityValue = 1 - (distance / 20000);
						ctx.strokeStyle = `rgba(157, 0, 255, ${opacityValue})`;
						ctx.lineWidth = 1;
						ctx.beginPath();
						ctx.moveTo(particles[a].x, particles[a].y);
						ctx.lineTo(particles[b].x, particles[b].y);
						ctx.stroke();
					}
				}
			}
		};

		resize();
		animate();

		return () => {
			window.removeEventListener('resize', resize);
			window.removeEventListener('mousemove', handleMouseMove);
			cancelAnimationFrame(animationFrameId);
		};
	});
</script>

<section id="hero" class="hero">
	<canvas bind:this={canvas} class="particles-canvas"></canvas>
	
	<div class="hero-content container">
		<p class="greeting text-gradient">Hello, I'm</p>
		<h1 class="name">Bungaran Jeremi<br/>Jonatan (Joe)</h1>
		
		<div class="typewriter-container">
			<h2 class="title">{displayedTitle}<span class="cursor">|</span></h2>
		</div>

		<p class="description">
			Bridging the gap between sophisticated software engineering and complex hardware control systems.
		</p>

		<div class="cta-group">
			<Button href="#projects" variant="primary">View My Work</Button>
			<Button href="#contact" variant="outline">Contact Me</Button>
		</div>
	</div>
	
	<div class="scroll-indicator">
		<div class="mouse"></div>
	</div>
</section>

<style>
	.hero {
		min-height: 100vh;
		display: flex;
		align-items: center;
		justify-content: center;
		position: relative;
		overflow: hidden;
		padding: 0;
	}

	.particles-canvas {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		z-index: 0;
		opacity: 0.6;
	}

	.hero-content {
		position: relative;
		z-index: 1;
		text-align: center;
		max-width: 800px;
	}

	.greeting {
		font-size: 1.2rem;
		letter-spacing: 2px;
		font-weight: 600;
		margin-bottom: 1rem;
		text-transform: uppercase;
	}

	.name {
		font-size: 4.5rem;
		font-weight: 700;
		line-height: 1.1;
		margin-bottom: 1.5rem;
		color: var(--text-primary);
		text-shadow: 0 0 40px rgba(255,255,255,0.1);
	}

	.typewriter-container {
		height: 3rem;
		margin-bottom: 2rem;
	}

	.title {
		font-size: 1.8rem;
		font-weight: 400;
		color: var(--text-secondary);
	}

	.cursor {
		display: inline-block;
		width: 3px;
		background-color: var(--accent-blue);
		animation: blink 1s step-end infinite;
		color: transparent;
	}

	@keyframes blink {
		50% { background-color: transparent; }
	}

	.description {
		font-size: 1.1rem;
		color: var(--text-secondary);
		margin-bottom: 3rem;
		max-width: 600px;
		margin-left: auto;
		margin-right: auto;
	}

	.cta-group {
		display: flex;
		gap: 1.5rem;
		justify-content: center;
	}

	.scroll-indicator {
		position: absolute;
		bottom: 2rem;
		left: 50%;
		transform: translateX(-50%);
		z-index: 1;
	}

	.mouse {
		width: 30px;
		height: 50px;
		border: 2px solid var(--text-secondary);
		border-radius: 15px;
		position: relative;
	}

	.mouse::before {
		content: '';
		position: absolute;
		top: 10px;
		left: 50%;
		transform: translateX(-50%);
		width: 4px;
		height: 8px;
		background: var(--accent-blue);
		border-radius: 2px;
		animation: scroll 2s infinite;
	}

	@keyframes scroll {
		0% { transform: translate(-50%, 0); opacity: 1; }
		100% { transform: translate(-50%, 20px); opacity: 0; }
	}

	@media (max-width: 768px) {
		.name { font-size: 3rem; }
		.title { font-size: 1.2rem; }
		.cta-group { flex-direction: column; }
	}
</style>
