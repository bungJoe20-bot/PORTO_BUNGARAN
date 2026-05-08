<script>
	import Hero from "$lib/sections/Hero.svelte";
	import About from "$lib/sections/About.svelte";
	import Skills from "$lib/sections/Skills.svelte";
	import Projects from "$lib/sections/Projects.svelte";
	import Contact from "$lib/sections/Contact.svelte";
	import { onMount } from "svelte";

	let sections = [];
</script>

<main class="portfolio-container">
	<Hero />
	<About />
	<Skills />
	<Projects />
	<Contact />
</main>

<style>
	/* Memastikan website bisa di-scroll dengan lancar dan backgroundnya gelap premium */
	:global(html, body) {
		margin: 0;
		padding: 0;
		overflow-x: hidden;
		background-color: #0a0a0a; /* Hitam pekat premium */
		color: #ffffff;
		scroll-behavior: smooth; /* Biar efek scrollnya mulus */
	}

	.portfolio-container {
		display: flex;
		flex-direction: column;
		width: 100%;
		overflow: hidden;
	}
</style>
