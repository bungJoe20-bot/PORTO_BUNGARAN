<script>
  import theme, { toggleTheme } from '$lib/stores/theme.js';
</script>

<button
  class="theme-toggle"
  on:click={toggleTheme}
  aria-label={$theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
>
  {#if $theme === 'dark'}
    ☀️
  {:else}
    🌙
  {/if}
</button>

<style>
  .theme-toggle {
    background: none;
    border: 1px solid var(--glass-border);
    color: var(--text-primary);
    font-size: 1.2rem;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
    backdrop-filter: blur(10px);
    background: var(--glass-bg);
  }

  .theme-toggle:hover {
    border-color: var(--accent-blue);
    transform: scale(1.1);
  }
</style>