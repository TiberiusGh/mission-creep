import { cloudflare } from '@cloudflare/vite-plugin';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const isTesting = process.env.VITEST !== undefined;

export default defineConfig({
	plugins: isTesting ? [react()] : [react(), cloudflare()]
});
