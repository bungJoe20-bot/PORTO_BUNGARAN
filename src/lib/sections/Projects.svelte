<script>
	import SectionHeader from "../components/SectionHeader.svelte";
	import TiltCard from "../components/TiltCard.svelte";
	const projects = [
		{
	title: "YESC (Yogyakarta Emerging Scientist Competition) 2026",

	description:
		"Bronze Award — Essay & Business Plan Essay Competition.",

	tags: [
		"Essay Competition",
		"Business Plan",
		"Bronze Award"
	],

	details:
		"Earned the Bronze Award at the Yogyakarta Emerging Scientist Competition (YESC) 2026, an Essay & Business Plan Essay Competition held offline on 12 December 2026 under the Chamber ES-A1, representing Institut Teknologi PLN.",

	status: "BRONZE AWARD — YESC 2026",

	media: [
		{
			type: "image",
			src: "/projects/YESC/AWARDING.jpeg",
			label: "Awarding Ceremony",
			featured: true
		},
		{
			type: "image",
			src: "/projects/YESC/CERTIFICATE.jpg",
			label: "Bronze Award Certificate"
		}
	],

	links: [
		{
			label: "View on Instagram",
			href: "https://www.instagram.com/p/Dg9A8xnm2Qu/?img_index=2"
		}
	]
},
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

	status: "TOP 10 FINALIST — STARTUP COMPETITION",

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
	title: "YSPC (Youth Solar Policy Competition) 2026",

	description:
		"Finalist — solar energy policy competition under the IndoSolar 2026 series.",

	tags: [
		"Solar Policy",
		"Energy Policy",
		"Competition",
		"Renewable Energy"
	],

	details:
		"Recognized as a Finalist of the Youth Solar Policy Competition (YSPC) 2026, held on 20 August 2026 at Fairmont Hotel, Jakarta, as part of the IndoSolar 2026 series — organized in collaboration with AESI, PwC, ISEW, Kementerian PPN/Bappenas, Kementerian ESDM, and GIZ.",

	status: "FINALIST — YSPC 2026",

	media: [
		{
			type: "image",
			src: "/projects/YSPC/YSPC1.jpeg",
			label: "YSPC 2026 Session",
			featured: true
		},
		{
			type: "image",
			src: "/projects/YSPC/CERTIFICATE_FINALIST.jpg",
			label: "Certificate of Finalist"
		}
	],

	links: [
		{
			label: "View Full Project",
			href: "https://cerdasyspc2026.netlify.app/"
		}
	]
},
		{
	title: "Speaker — PLC Training Bootcamp",

	description:
		"Delivered hands-on PLC training covering CX-Programmer, HMI, and Factory IO simulation.",

	tags: [
		"PLC",
		"CX-Programmer",
		"HMI",
		"Factory IO",
		"Automation"
	],

	details:
		"Served as a speaker/trainer for a PLC training bootcamp, teaching industrial-scale programming using CX-Programmer (PLC), HMI design, and Factory IO simulation. Covered Water Level Control (WLC) programming and conveyor system programming with integrated PLC, HMI, and Factory IO simulation.",

	media: [
		{
			type: "image",
			src: "/projects/SPEAKER/BOOTCAMP.jpeg",
			label: "WLC Programming Simulation",
			featured: true
		},
		{
			type: "image",
			src: "/projects/SPEAKER/BOOTCAMPZ.jpeg",
			label: "Conveyor System Simulation"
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
