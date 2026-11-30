import { stylex } from '@octanejs/stylex/vite';
import { octane } from '@octanejs/vite-plugin';
import { defineConfig } from 'vite';
export default defineConfig({ plugins: [octane(), stylex({ useCSSLayers: true })] });
