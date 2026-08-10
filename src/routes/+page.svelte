<script>
	import Hero from "$lib/sections/Hero.svelte";
	import About from "$lib/sections/About.svelte";
	import Skills from "$lib/sections/Skills.svelte";
	import Projects from "$lib/sections/Projects.svelte";
	import Contact from "$lib/sections/Contact.svelte";
</script>

<main class="portfolio-container">
	<Hero />
	<About />
	<Skills />
	<Projects />
	<Contact />
</main>

<style>
	.portfolio-container {
		display: flex;
		flex-direction: column;
		width: 100%;
		overflow: hidden;
	}
</style>