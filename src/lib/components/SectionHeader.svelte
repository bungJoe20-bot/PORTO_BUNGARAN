<script>
	export let title = '';
	export let subtitle = '';
	export let align = 'left'; // 'left' or 'center'
</script>

<div class="header-container" style="text-align: {align};">
	{#if subtitle}
		<p class="subtitle text-gradient">{subtitle}</p>
	{/if}
	<h2 class="title">{title}</h2>
	<div class="underline" style="margin: {align === 'center' ? '1rem auto 0' : '1rem 0 0'};"></div>
</div>

<style>
	.header-container {
		margin-bottom: 3rem;
	}

	.subtitle {
		font-size: 1rem;
		text-transform: uppercase;
		letter-spacing: 2px;
		font-weight: 600;
		margin-bottom: 0.5rem;
	}

	.title {
		font-size: 2.5rem;
		font-weight: 700;
		color: var(--text-primary);
	}

	.underline {
		width: 60px;
		height: 4px;
		background: linear-gradient(90deg, var(--accent-blue), var(--accent-purple));
		border-radius: 2px;
	}

	@media (max-width: 768px) {
		.title {
			font-size: 2rem;
		}
	}
</style>
