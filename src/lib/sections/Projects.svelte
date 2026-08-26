<script>
	import SectionHeader from "../components/SectionHeader.svelte";
	import TiltCard from "../components/TiltCard.svelte";
	const projects = [
		{
	title: "WAVERA",
	description:
		"Dry-Powertrain Floating Wave Energy Converter designed to reduce subsea maintenance through surface-mounted power conversion.",

	tags: [
		"Wave Energy",
		"Mechanical Design",
		"Electrical Systems",
		"Renewable Energy"
	],

	details:
		"WAVERA is an ongoing engineering innovation project currently being developed for a competition. The concept places the main power-conversion system above the waterline while the wave-interaction mechanism operates at sea, aiming to improve accessibility and reduce subsea maintenance complexity.",

	status: "ONGOING COMPETITION PROJECT",

	media: [
		{
			type: "image",
			src: "/projects/WAVERA/PROTOTYPE.png",
			label: "WAVERA Prototype",
			featured: true
		}
	],

	links: [
		{
			label: "Watch Project Video",
			href: "https://youtu.be/rRBqYbO4dJM"
		},
		{
			label: "Follow WAVERA on Instagram",
			href: "https://www.instagram.com/waveraaenergy.id?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
		}
	]
},
	{
	title: "Technical PV System Design Workshop Using HelioScope",

	description:
		"A technical workshop focused on photovoltaic system design and simulation using HelioScope.",

	tags: [
		"HelioScope",
		"Solar PV",
		"System Design",
		"Technical Workshop",
		"Renewable Energy"
	],

	details:
		"Led the planning and execution of a technical PV system design workshop using HelioScope. Coordinated the organizing team and technical requirements throughout the event, while supporting the delivery of practical PV design and simulation activities.",

	media: [
		{
			type: "image",
			src: "/projects/HELIOSCOPE/PROJECT.jpeg",
			label: "PV System Design Project",
			featured: true
		},
		{
			type: "image",
			src: "/projects/HELIOSCOPE/FOTO BERSAMA.jpeg",
			label: "Workshop Documentation"
		},
		{
			type: "image",
			src: "/projects/HELIOSCOPE/FOTOKU.jpeg",
			label: "Workshop Organizer"
		},
		{
			type: "image",
			src: "/projects/HELIOSCOPE/CERTIFICATE_CHIEF ORGANIZER.jpeg",
			label: "Chief Organizer Certificate"
		},
		{
			type: "image",
			src: "/projects/HELIOSCOPE/CERTIFICATE.jpeg",
			label: "Workshop Certificate"
		}
	]
},
		{
	title: "SABER (Solar Based Delivery Car)",

	description:
		"An autonomous, solar-powered delivery robot designed for intelligent delivery applications.",

	tags: [
		"ESP32",
		"GPS",
		"IoT",
		"Robotics",
		"Solar Energy"
	],

	details:
		"Developed utilizing ESP32 microcontrollers and GPS tracking. SABER integrates a solar charging system to extend operational uptime for autonomous delivery tasks, with sensor-based control and embedded-system integration.",

	media: [
		{
			type: "image",
			src: "/projects/SABER/PROTOTYPE.jpeg",
			label: "SABER Prototype",
			featured: true
		}
	]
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

	<div class="projects-stack">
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
