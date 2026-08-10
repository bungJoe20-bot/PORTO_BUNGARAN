<script>
  import ThemeToggle from '$lib/components/ThemeToggle.svelte';
  import '../app.css';
</script>

<nav class="navbar">
  <a href="/" class="nav-brand">Joe<span class="accent">.</span></a>
  <ThemeToggle />
</nav>

<slot />

<style>
.navbar {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 100;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1rem 2rem;
    background: transparent;
    border-bottom: none;
    backdrop-filter: none;
  }

  .nav-brand {
    font-size: 1.3rem;
    font-weight: 700;
    color: var(--text-primary);
    text-decoration: none;
  }

  .accent {
    color: var(--accent-blue);
  }
</style>