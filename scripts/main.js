// ============================================================
// MindGames — Main / Global Logic
// Navigation highlights, settings, shared behaviours
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
    highlightActiveNav();
});

function highlightActiveNav() {
    const currentPath = window.location.pathname;
    document.querySelectorAll('.navbar-links a').forEach(link => {
        const href = link.getAttribute('href');
        if (currentPath.endsWith(href) || (href === 'index.html' && (currentPath.endsWith('/') || currentPath.endsWith('/index.html')))) {
            link.classList.add('active');
        }
    });
}
