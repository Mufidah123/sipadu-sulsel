import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
        './resources/**/*.blade.php', './resources/js/**/*.{js,jsx}'
    ],

    theme: {
        extend: {
            colors: {
                primary: '#173B65',
                secondary: '#245B83',
                accent: '#159A91',
                canvas: '#F4F7FA',
                success: '#16A34A',
                warning: '#D97706',
                danger: '#DC2626',
                neutral: '#64748B',
            },
            fontFamily: {
                sans: ['Figtree', ...defaultTheme.fontFamily.sans],
            },
        },
    },

    plugins: [require('@tailwindcss/forms')],
};
