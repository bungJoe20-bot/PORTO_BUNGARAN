import adapter from '@sveltejs/adapter-vercel';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	kit: {
		adapter: adapter({
			runtime: 'nodejs22.x'
		}),
		typescript: {
			config: (config) => {
				if (config.compilerOptions?.types) {
					config.compilerOptions.types = config.compilerOptions.types.filter((t) => t !== 'node');
				}
				return config;
			}
		}
	}
};

export default config;