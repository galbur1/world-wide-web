document.addEventListener('DOMContentLoaded', function() {
    let currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    const buttonImages = {
        'yellow.html': { default: 'top-button.png', active: 'top-button-click.png' },
        'index.html': { default: 'trunk-button.png', active: 'trunk-button-click.png' },
        'blue.html': { default: 'roots-button.png', active: 'roots-button-click.png' }
    };
    
    document.querySelectorAll('#navButtons button').forEach(button => {
        const target = button.getAttribute('data-target');
        const img = button.querySelector('img');
        
        if (img && target) {
            if (target === currentPage) {
                img.src = buttonImages[target].active;
                button.classList.add('active');
            } else {
                img.src = buttonImages[target].default;
            }
        }
        
        button.addEventListener('click', () => window.location.href = target);
    });
});