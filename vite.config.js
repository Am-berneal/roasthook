import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
	plugins: [react()],
	server: {
		proxy: {
			// During `npm run dev`, forward API calls to `wrangler pages dev`
			// running separately on 8788 (see README). Vite alone can't run
			// Cloudflare Pages Functions.
			'/api': 'http://localhost:8788',
			'/badge': 'http://localhost:8788'
		}
	}
});
