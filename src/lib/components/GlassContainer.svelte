<script>
	export let padding = '2rem';
	export let borderRadius = '20px';
	export let className = '';
</script>

<div 
	class="glass-container {className}" 
	style="padding: {padding}; border-radius: {borderRadius};"
>
	<slot />
</div>

<style>
	.glass-container {
		background: var(--glass-bg);
		backdrop-filter: blur(12px);
		-webkit-backdrop-filter: blur(12px);
		border: 1px solid var(--glass-border);
		box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.3);
		position: relative;
		overflow: hidden;
		transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
	}

	.glass-container::before {
		content: '';
		position: absolute;
		top: 0;
		left: -100%;
		width: 50%;
		height: 100%;
		background: linear-gradient(to right, rgba(255,255,255,0) 0%, rgba(255,255,255,0.05) 50%, rgba(255,255,255,0) 100%);
		transform: skewX(-25deg);
		transition: left 0.5s ease;
		z-index: 0;
		pointer-events: none;
	}

	.glass-container:hover::before {
		left: 200%;
	}
	
	.glass-container:hover {
		border-color: rgba(255,255,255,0.1);
	}
</style>
