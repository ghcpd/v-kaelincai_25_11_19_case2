// Baseline JavaScript - Minimal functionality

function toggleActions() {
    const menu = document.getElementById('actionsMenu');
    if (menu.style.display === 'none') {
        menu.style.display = 'block';
    } else {
        menu.style.display = 'none';
    }
}

// Close dropdown when clicking outside
window.onclick = function(event) {
    if (!event.target.matches('.actions-dropdown button')) {
        const menu = document.getElementById('actionsMenu');
        if (menu && menu.style.display === 'block') {
            menu.style.display = 'none';
        }
    }
}

// No async loading
// No error handling
// No performance optimization
// No mobile support
