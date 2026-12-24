// js/theme.js

document.addEventListener('DOMContentLoaded', () => {
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
    const body = document.body;

    const applyTheme = (theme) => {
        body.classList.toggle('dark-theme', theme === 'dark');
        body.classList.toggle('light-theme', theme !== 'dark');

        // Keep the browser / status bar the same colour as the page
        const pageColor = getComputedStyle(body).getPropertyValue('--bg-color').trim();
        if (themeColorMeta && pageColor) themeColorMeta.setAttribute('content', pageColor);
    };

    // 1. A saved choice wins; otherwise follow the device setting
    // (index.html already set the class before first paint, this syncs the rest)
    applyTheme(localStorage.getItem('theme') || (systemDark.matches ? 'dark' : 'light'));

    systemDark.addEventListener('change', (e) => {
        if (!localStorage.getItem('theme')) applyTheme(e.matches ? 'dark' : 'light');
    });

    // 2. Listen for clicks on the theme toggle button
    themeToggleBtn.addEventListener('click', () => {
        const nextTheme = body.classList.contains('dark-theme') ? 'light' : 'dark';
        localStorage.setItem('theme', nextTheme);
        applyTheme(nextTheme);
    });
});
