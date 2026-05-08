<script>
	import '../app.css';
	import { onMount } from 'svelte';
	
	let cursorX = 0;
	let cursorY = 0;

	onMount(() => {
		const updateCursor = (e) => {
			cursorX = e.clientX;
			cursorY = e.clientY;
		};
		window.addEventListener('mousemove', updateCursor);
		return () => window.removeEventListener('mousemove', updateCursor);
	});
</script>

<div class="app-container">
	<div 
		class="cursor-glow"
		style="transform: translate({cursorX}px, {cursorY}px);"
	></div>
	
	<main>
		<slot />
	</main>
</div>

<style>
	.app-container {
		position: relative;
		min-height: 100vh;
	}

	.cursor-glow {
		position: fixed;
		top: -150px;
		left: -150px;
		width: 300px;
		height: 300px;
		background: radial-gradient(circle, rgba(157,0,255,0.15) 0%, rgba(0,0,0,0) 70%);
		border-radius: 50%;
		pointer-events: none;
		z-index: 0;
		transition: transform 0.1s ease-out;
	}

	main {
		position: relative;
		z-index: 1;
	}
</style>
