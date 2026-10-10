import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ isSsrBuild }) => ({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            refresh: true,
        }),
        react(),
        tailwindcss(),
    ],
    build: {
        chunkSizeWarningLimit: 1000,
        cssCodeSplit: true,
        sourcemap: false,
        minify: 'esbuild',
        target: 'es2020',
        reportCompressedSize: false,
        rollupOptions: {
            output: isSsrBuild
                ? {}  // SSR — no manual chunks (React is external)
                : {
                    manualChunks: {
                        'react-vendor': ['react', 'react-dom'],
                        'inertia-vendor': ['@inertiajs/react'],
                        'ui-vendor': ['lucide-react'],
                    },
                },
        },
    },
    server: {
        hmr: {
            overlay: false,
        },
    },
}));