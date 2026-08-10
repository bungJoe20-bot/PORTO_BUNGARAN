<script>
	import SectionHeader from "../components/SectionHeader.svelte";
	import TiltCard from "../components/TiltCard.svelte";

	const projects = [
		{
			title: "SABER (Solar Based Delivery Car)",
			description: "An autonomous, solar-powered delivery robot.",
			tags: ["ESP32", "GPS", "IoT", "Robotics"],
			video: "https://www.youtube.com/embed/Wvy7G7g_vXw?start=30&end=53",
			details:
				"Developed utilizing ESP32 microcontrollers and GPS tracking. SABER features an integrated solar charging system to extend operational uptime for autonomous delivery tasks.",
		},
		{
			title: "SCADA & Renewable Integration",
			description:
				"Technical analysis at Cirata Floating Solar Power Plant.",
			tags: ["SCADA", "Analysis", "Renewable Energy"],
			details:
				"Conducted in-depth research and technical analysis on SCADA systems and integrated control strategies to optimize energy output and monitoring at the Cirata Floating Solar Power Plant.",
		},
		{
			title: "Intelligent Feedback Control",
			description: "Comparing LFC and ANFIS methods at PLTGU Cilegon.",
			tags: ["Control Systems", "LFC", "ANFIS", "MATLAB"],
			details:
				"Performed a comprehensive technical analysis of Closed Loop Feedback Control systems. Compared Load Frequency Control (LFC) against Adaptive Neuro-Fuzzy Inference Systems (ANFIS) for enhanced stability.",
		},
		{
			title: "Industrial Automation",
			description: "PLC-based automated chicken coop feeding system.",
			tags: ["PLC", "Automation", "Sensors", "Hardware Logic"],
			details:
				"Design and logic implementation for a PLC-based automated chicken coop feeding system utilizing proximity sensors.",
		},
	];
</script>

<section id="projects" class="container">
	<SectionHeader
		title="Featured Projects"
		subtitle="My Work"
		align="center"
	/>

	<div class="projects-grid">
		{#each projects as project}
			<TiltCard {project} />
		{/each}
	</div>
</section>

<style>
	.projects-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
		gap: 2.5rem;
		margin-top: 3rem;
	}
</style>
