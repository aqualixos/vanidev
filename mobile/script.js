// Menu toggle functionality
function toggleMenu() {
    const navMenu = document.getElementById('navMenu');
    const overlay = document.getElementById('overlay');

    navMenu.classList.toggle('active');
    overlay.classList.toggle('active');
}

// Section navigation
function showSection(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => {
        section.style.display = 'none';
    });

    // Show selected section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.style.display = 'block';
    }

    // Close menu if open
    if (document.getElementById('navMenu').classList.contains('active')) {
        toggleMenu();
    }

    // Scroll to top
    window.scrollTo(0, 0);
}

// Initialize everything after DOM is loaded
document.addEventListener('DOMContentLoaded', function () {
    // Initialize with welcome section
    showSection('welcome');

    // Add floating action buttons for quick access
    createFloatingButtons();
});

// Create floating action buttons for quick access
function createFloatingButtons() {
    const fabContainer = document.createElement('div');
    fabContainer.innerHTML = `
                <div style="position: fixed; bottom: 120px; right: 20px; z-index: 1000;">
                    <div style="display: flex; flex-direction: column; gap: 10px;">
                        <button onclick="toggleTheme()" style="
                            width: 50px; height: 50px; border-radius: 50%;
                            background: var(--color-pink); border: var(--border-standard);
                            box-shadow: var(--box-shadow-inset); cursor: pointer;
                            display: flex; align-items: center; justify-content: center;
                            font-size: 18px; color: var(--color-quicklink);
                        " id="fab-theme-toggle">
                            <i class="fas fa-moon"></i>
                        </button>
                        <button onclick="showSection('updates')" style="
                            width: 50px; height: 50px; border-radius: 50%;
                            background: var(--color-pink); border: var(--border-standard);
                            box-shadow: var(--box-shadow-inset); cursor: pointer;
                            display: flex; align-items: center; justify-content: center;
                            font-size: 18px; color: var(--color-quicklink);
                        ">
                            <i class="fas fa-bell"></i>
                        </button>
                    </div>
                </div>
            `;
    document.body.appendChild(fabContainer);
}

// Add touch gestures for better mobile experience
let touchStartX = 0;
let touchEndX = 0;

document.addEventListener('touchstart', function (e) {
    touchStartX = e.changedTouches[0].screenX;
});

document.addEventListener('touchend', function (e) {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
});

function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
            // Swipe left - open menu
            if (!document.getElementById('navMenu').classList.contains('active')) {
                toggleMenu();
            }
        } else {
            // Swipe right - close menu
            if (document.getElementById('navMenu').classList.contains('active')) {
                toggleMenu();
            }
        }
    }
}

let isDragging = false;
let dragOffset = { x: 0, y: 0 };

document.addEventListener('mousedown', function (e) {
    if (e.target.closest('.window-header')) {
        isDragging = true;
        const rect = e.target.closest('.window-card').getBoundingClientRect();
        dragOffset.x = e.clientX - rect.left;
        dragOffset.y = e.clientY - rect.top;
    }
});

document.addEventListener('mousemove', function (e) {
    if (isDragging) {
        e.preventDefault();
        // On mobile, we don't actually move windows, just provide visual feedback
        const windowCard = e.target.closest('.window-card');
        if (windowCard) {
            windowCard.style.transform = 'scale(0.98)';
        }
    }
});

document.addEventListener('mouseup', function () {
    if (isDragging) {
        isDragging = false;
        const windowCards = document.querySelectorAll('.window-card');
        windowCards.forEach(card => {
            card.style.transform = 'scale(1)';
        });
    }
});

// Add haptic feedback to buttons
document.addEventListener('click', function (e) {
    if (e.target.closest('button, .nav-item, .quick-link, .control-btn')) {
        hapticFeedback();
    }
});

// Theme toggle functionality
function toggleTheme() {
    const body = document.body;
    const currentTheme = body.getAttribute('data-theme');
    const themeButton = document.querySelector('#theme-toggle');
    const fabThemeButton = document.querySelector('#fab-theme-toggle');

    if (currentTheme === 'dark') {
        body.removeAttribute('data-theme');
        if (themeButton) {
            themeButton.innerHTML = '<i class="fas fa-moon"></i>';
        }
        if (fabThemeButton) {
            fabThemeButton.innerHTML = '<i class="fas fa-moon"></i>';
        }
    } else {
        body.setAttribute('data-theme', 'dark');
        if (themeButton) {
            themeButton.innerHTML = '<i class="fas fa-sun"></i>';
        }
        if (fabThemeButton) {
            fabThemeButton.innerHTML = '<i class="fas fa-sun"></i>';
        }
    }
}

// Add theme toggle button
function addThemeToggle() {
    const themeButton = document.createElement('button');
    themeButton.id = 'theme-toggle';
    themeButton.innerHTML = '<i class="fas fa-moon"></i>';
    themeButton.onclick = toggleTheme;
    themeButton.style.cssText = `
                position: fixed; top: 10px; right: 10px; z-index: 2001;
                width: 35px; height: 35px; border-radius: 50%;
                background: var(--color-pink); border: 1px solid var(--color-purple);
                cursor: pointer; display: flex; align-items: center; justify-content: center;
                font-size: 14px; color: var(--color-purple);
            `;
    document.body.appendChild(themeButton);
}

// Get content for different sections
function getSectionContent(sectionId) {
    const contents = {
        updates: `
                    <div style="margin-bottom: 15px;">
                        <div style="background: var(--color-pink); border: 1px solid var(--color-purple); padding: 10px; margin: 10px 0;">
                            <strong>Latest Post: Mobile Design</strong><br>
                            <small style="color: #666;">Dec 29, 2024</small><br>
                            Creating a mobile version while keeping the retro feel...
                        </div>
                        <div style="background: var(--color-pink); border: 1px solid var(--color-purple); padding: 10px; margin: 10px 0;">
                            <strong>Recent Entries:</strong><br>
                            <small>"Love the retro aesthetic!" - Visitor123</small><br>
                            <small>"Great mobile version!" - RetroFan</small>
                        </div>
                    </div>
                `
    };
    return contents[sectionId] || '<p>Content loading...</p>';
}

// Error handling for missing elements
window.addEventListener('error', function (e) {
    console.log('Error caught:', e.message);
});

// Prevent zoom on double tap for better UX
let lastTouchEnd = 0;
document.addEventListener('touchend', function (event) {
    const now = (new Date()).getTime();
    if (now - lastTouchEnd <= 300) {
        event.preventDefault();
    }
    lastTouchEnd = now;
}, false);

// Add install prompt for PWA-like experience
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
    deferredPrompt = e;
    showInstallButton();
});

function showInstallButton() {
    const installButton = document.createElement('button');
    installButton.textContent = 'Install App';
    installButton.onclick = () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            deferredPrompt.userChoice.then((choiceResult) => {
                deferredPrompt = null;
                installButton.remove();
            });
        }
    };
    installButton.style.cssText = `
                position: fixed; bottom: 160px; left: 50%; transform: translateX(-50%);
                background: var(--color-pink); border: 1px solid var(--color-purple);
                padding: 10px 20px; cursor: pointer; font-family: inherit;
                z-index: 1000; border-radius: 20px;
            `;
    document.body.appendChild(installButton);
}

// Add some fun Easter eggs
let konamiCode = [];
const konamiSequence = [38, 38, 40, 40, 37, 39, 37, 39, 66, 65]; // ↑↑↓↓←→←→BA

document.addEventListener('keydown', function (e) {
    konamiCode.push(e.keyCode);
    if (konamiCode.length > konamiSequence.length) {
        konamiCode.shift();
    }

    if (konamiCode.join(',') === konamiSequence.join(',')) {
        // Easter egg activated!
        document.body.style.filter = 'hue-rotate(180deg)';
        setTimeout(() => {
            document.body.style.filter = 'none';
        }, 3000);
        konamiCode = [];
    }
});