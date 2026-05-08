<script>
	export let href = null;
	export let type = 'button';
	export let variant = 'primary'; // 'primary' or 'outline'
</script>

{#if href}
	<a {href} class="btn {variant}" target={href.startsWith('http') ? '_blank' : null} rel={href.startsWith('http') ? 'noopener noreferrer' : null}>
		<span class="btn-content">
			<slot />
		</span>
	</a>
{:else}
	<button {type} class="btn {variant}">
		<span class="btn-content">
			<slot />
		</span>
	</button>
{/if}

<style>
	.btn {
		display: inline-block;
		padding: 0.8rem 2rem;
		border-radius: 30px;
		font-family: var(--font-primary);
		font-weight: 600;
		font-size: 1rem;
		cursor: pointer;
		transition: all 0.3s ease;
		position: relative;
		overflow: hidden;
		z-index: 1;
		border: none;
		outline: none;
		text-align: center;
	}

	.btn-content {
		position: relative;
		z-index: 2;
	}

	/* Primary Variant */
	.btn.primary {
		background: linear-gradient(90deg, var(--accent-blue), var(--accent-purple));
		color: #fff;
		box-shadow: var(--glow-blue);
	}

	.btn.primary::before {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		background: linear-gradient(90deg, var(--accent-purple), var(--accent-blue));
		z-index: 1;
		opacity: 0;
		transition: opacity 0.3s ease;
	}

	.btn.primary:hover::before {
		opacity: 1;
	}

	.btn.primary:hover {
		transform: translateY(-2px);
		box-shadow: 0 0 30px var(--accent-purple-dim);
	}

	/* Outline Variant */
	.btn.outline {
		background: transparent;
		color: var(--text-primary);
		border: 1px solid var(--glass-border);
		backdrop-filter: blur(10px);
	}

	.btn.outline::before {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		background: var(--glass-bg);
		z-index: 1;
		opacity: 0;
		transition: opacity 0.3s ease;
	}

	.btn.outline:hover::before {
		opacity: 1;
	}

	.btn.outline:hover {
		border-color: var(--accent-blue);
		box-shadow: inset 0 0 10px var(--accent-blue-dim), 0 0 15px var(--accent-blue-dim);
		transform: translateY(-2px);
	}
</style>
