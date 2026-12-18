
import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { initializeTheme } from './hooks/use-appearance';

const appName = import.meta.env.VITE_APP_NAME || 'JobFinder';

// Membaca halaman React dari folder utama dan folder modul HMVC.
const pages = import.meta.glob([
    './pages/**/*.tsx',
    './pages/**/*.jsx',
    '../../Modules/*/resources/js/pages/**/*.tsx',
    '../../Modules/*/resources/js/pages/**/*.jsx',
]);

createInertiaApp({
    title: (title) => `${title} - ${appName}`,

    resolve: async (name) => {
    let candidates: string[];

    // Halaman dari modul HMVC
    if (name.startsWith('Lowongan/') || name.startsWith('Lamaran/')) {
        const [moduleName, ...pageParts] = name.split('/');
        const pageName = pageParts.join('/');

        candidates = [
            `../../Modules/${moduleName}/resources/js/pages/${pageName}.tsx`,
            `../../Modules/${moduleName}/resources/js/pages/${pageName}.jsx`,
        ];
    } else {
        // Halaman bawaan Laravel
        candidates = [
            `./pages/${name}.tsx`,
            `./pages/${name}.jsx`,
        ];
    }

    const pagePath = candidates.find((path) => path in pages);

    if (!pagePath) {
        throw new Error(`Halaman Inertia "${name}" tidak ditemukan.`);
    }

    return resolvePageComponent(pagePath, pages);
},

    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(<App {...props} />);
    },

    progress: {
        color: '#4B5563',
    },
});

initializeTheme();
