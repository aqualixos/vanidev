/*################################################################################
##################################################################################
##########                                                             ###########
##########                                                             ###########
##########        Windows Template by                                  ###########
##########            https://html5-templates.com/                      ###########
##########                                                             ###########
##########        All rights reserved.                                 ###########
##########                                                             ###########
##########                                                             ###########
##################################################################################
################################################################################*/

console.log('Starting POLLYGON Desktop (Enhanced Vanilla JS)...');

class DesktopLogo {
    constructor() {
        this.logo = null;

        // Configuration
        this.config = {
            logoSize: { width: 200, height: 100 },
            position: { bottom: 70, right: 20 } // Above taskbar
        };

        this.init();
    }

    init() {
        this.createLogo();
        this.setupResponsiveFeatures();
    }

    createLogo() {
        // Check if desktop.js already created a logo
        const existingLogo = document.getElementById('desktop-logo-element');
        if (existingLogo) {
            console.log('Desktop logo already exists from desktop.js, skipping creation');
            return;
        }

        this.logo = document.createElement('div');
        this.logo.id = 'desktop-logo';
        this.logo.innerHTML = `<img src="newpollygon2.png" alt="POLLYGON Logo" onerror="this.src='https://via.placeholder.com/200x100/4a90e2/ffffff?text=POLLYGON'" />`;

        Object.assign(this.logo.style, {
            position: 'fixed',
            bottom: this.config.position.bottom + 'px',
            right: this.config.position.right + 'px',
            width: this.config.logoSize.width + 'px',
            height: this.config.logoSize.height + 'px',
            zIndex: '500',
            opacity: '0.8',
            pointerEvents: 'none',
            userSelect: 'none'
        });

        const img = this.logo.querySelector('img');
        Object.assign(img.style, {
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.3))'
        });

        const desktop = document.getElementById('desktop');
        if (desktop) {
            desktop.appendChild(this.logo);
        } else {
            document.body.appendChild(this.logo);
        }
        console.log('Desktop logo created');
    }

    setupResponsiveFeatures() {
        // Adjust logo size based on screen size
        window.addEventListener('resize', () => {
            this.adjustLogoForScreen();
        });

        // Initial adjustment
        this.adjustLogoForScreen();
    }

    adjustLogoForScreen() {
        if (!this.logo) return;

        const screenWidth = window.innerWidth;
        let newLogoSize, newLogoPosition;

        if (screenWidth <= 479) {
            // Mobile
            newLogoSize = { width: 120, height: 60 };
            newLogoPosition = { bottom: 60, right: 10 };
        } else if (screenWidth <= 767) {
            // Tablet
            newLogoSize = { width: 160, height: 80 };
            newLogoPosition = { bottom: 60, right: 15 };
        } else {
            // Desktop
            newLogoSize = { width: 200, height: 100 };
            newLogoPosition = { bottom: 70, right: 20 };
        }

        // Update logo size and position
        Object.assign(this.logo.style, {
            width: newLogoSize.width + 'px',
            height: newLogoSize.height + 'px',
            bottom: newLogoPosition.bottom + 'px',
            right: newLogoPosition.right + 'px'
        });
    }

    destroy() {
        if (this.logo && this.logo.parentNode) {
            this.logo.parentNode.removeChild(this.logo);
        }
    }
}

// Enhanced Window Manager
class WindowManager {
    constructor() {
        this.windowIndex = 0;
        this.minimizedStates = new Map();
        this.windowStates = new Map();
        this.activeWindow = null;
        this.startMenuOpen = false;
        this.desktopLogo = null;

        this.elements = {
            taskbar: null,
            startButton: null,
            startMenu: null,
            timeDisplay: null
        };

        this.config = {
            zIndexBase: 1000,
            animationDuration: 200,
            clockUpdateInterval: 1000
        };

        this.init();
    }

    init() {
        try {
            this.cacheElements();
            this.initializeClock();
            this.adjustResponsiveWindows();
            this.setupKeyboardShortcuts();

            // Initialize desktop logo only if desktop.js hasn't already
            if (!window.desktopLogoManager) {
                this.desktopLogo = new DesktopLogo();
            } else {
                console.log('Using desktop.js logo manager instead');
            }

            console.log('Enhanced WindowManager initialized successfully');
        } catch (error) {
            console.error('WindowManager initialization failed:', error);
        }
    }

    cacheElements() {
        this.elements.taskbar = document.getElementById('taskbar');
        this.elements.startButton = document.getElementById('startButton');
        this.elements.startMenu = document.getElementById('startMenu');
        this.elements.timeDisplay = document.getElementById('time');

        if (!this.elements.taskbar) {
            console.warn('Taskbar element not found');
        }
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Alt + Tab to switch windows
            if (e.altKey && e.key === 'Tab') {
                e.preventDefault();
                this.switchToNextWindow();
            }

            // Escape to close start menu
            if (e.key === 'Escape' && this.startMenuOpen) {
                this.closeStartMenu();
            }

            // Ctrl + Shift + M to minimize all windows
            if (e.ctrlKey && e.shiftKey && e.key === 'M') {
                e.preventDefault();
                this.minimizeAllWindows();
            }
        });
    }

    switchToNextWindow() {
        const availableWindows = Array.from(this.windowStates.entries())
            .filter(([id, state]) => !state.element.classList.contains('closed'))
            .map(([id]) => id);

        if (availableWindows.length === 0) return;

        const currentIndex = availableWindows.indexOf(this.activeWindow);
        const nextIndex = (currentIndex + 1) % availableWindows.length;
        const nextWindowId = availableWindows[nextIndex];

        this.setActiveWindow(nextWindowId);
    }

    minimizeAllWindows() {
        document.querySelectorAll('.window:not(.closed):not(.minimizedWindow)').forEach(window => {
            const windowId = parseInt(window.getAttribute('data-id'));
            if (!isNaN(windowId)) {
                this.minimizeWindow(windowId);
            }
        });
    }

    setActiveWindow(windowId) {
        if (windowId === null || windowId === undefined) return;

        try {
            // Remove active class from all windows and lower z-index
            document.querySelectorAll('.window').forEach(win => {
                win.classList.remove('activeWindow');
                const currentZ = parseInt(win.style.zIndex) || this.config.zIndexBase;
                if (currentZ > 0) {
                    win.style.zIndex = currentZ - 1;
                }
            });

            // Remove active class from all taskbar panels
            document.querySelectorAll('.taskbarPanel').forEach(panel => {
                panel.classList.remove('activeTab');
            });

            // Activate target window and panel
            const activeWindow = document.getElementById(`window${windowId}`);
            const activePanel = document.getElementById(`minimPanel${windowId}`);

            if (activeWindow) {
                activeWindow.classList.add('activeWindow');
                activeWindow.style.zIndex = this.config.zIndexBase;
                this.activeWindow = windowId;
            }

            if (activePanel) {
                activePanel.classList.add('activeTab');
            }
        } catch (error) {
            console.error(`Failed to set active window ${windowId}:`, error);
        }
    }

    toggleStartMenu() {
        if (this.startMenuOpen) {
            this.closeStartMenu();
        } else {
            this.openStartMenu();
        }
    }

    openStartMenu() {
        if (!this.elements.startMenu || !this.elements.startButton) return;

        this.elements.startMenu.classList.add('active');
        this.elements.startButton.classList.add('active');
        this.startMenuOpen = true;
    }

    closeStartMenu() {
        if (!this.elements.startMenu || !this.elements.startButton) return;

        this.elements.startMenu.classList.remove('active');
        this.elements.startButton.classList.remove('active');
        this.startMenuOpen = false;
    }

    minimizeWindow(windowId) {
        const targetWindow = document.getElementById('window' + windowId);
        const targetPanel = document.getElementById('minimPanel' + windowId);

        if (!targetWindow) return;

        // Store current position
        const computedStyle = window.getComputedStyle(targetWindow);
        this.minimizedStates.set(windowId, {
            top: computedStyle.top,
            left: computedStyle.left
        });

        // Animate to taskbar
        this.animateToTaskbar(targetWindow, () => {
            targetWindow.classList.add('minimizedWindow');
            if (targetPanel) {
                targetPanel.classList.add('minimizedTab');
                targetPanel.classList.remove('activeTab');
            }
        });

        if (this.activeWindow === windowId) {
            this.switchToNextWindow();
        }
    }

    restoreMinimizedWindow(windowId) {
        const targetWindow = document.getElementById('window' + windowId);
        const targetPanel = document.getElementById('minimPanel' + windowId);
        const minimizedState = this.minimizedStates.get(windowId);

        if (!targetWindow || !minimizedState) return;

        targetWindow.classList.remove('minimizedWindow');
        if (targetPanel) {
            targetPanel.classList.remove('minimizedTab');
        }

        this.animateFromTaskbar(targetWindow, minimizedState.top, minimizedState.left);
        this.setActiveWindow(windowId);
    }

    animateToTaskbar(element, callback) {
        const taskbarRect = this.elements.taskbar?.getBoundingClientRect();
        if (!taskbarRect) {
            callback();
            return;
        }

        element.style.transition = `all ${this.config.animationDuration}ms ease-in-out`;
        element.style.top = `${taskbarRect.top}px`;
        element.style.left = '0px';

        setTimeout(() => {
            element.style.transition = '';
            callback();
        }, this.config.animationDuration);
    }

    animateFromTaskbar(element, top, left) {
        element.style.transition = `all ${this.config.animationDuration}ms ease-in-out`;
        element.style.top = top;
        element.style.left = left;

        setTimeout(() => {
            element.style.transition = '';
        }, this.config.animationDuration);
    }

    adjustResponsiveWindows() {
        const fullSizeWindows = document.querySelectorAll('.fullSizeWindow .wincontent');
        fullSizeWindows.forEach(content => {
            this.adjustFullScreenSize(content);
        });
    }

    adjustFullScreenSize(contentElement) {
        if (!contentElement) return;

        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;
        const taskbarHeight = this.elements.taskbar?.offsetHeight || 45;

        contentElement.style.width = `${windowWidth - 32}px`;
        contentElement.style.height = `${windowHeight - 98 - taskbarHeight}px`;
    }

    initializeClock() {
        this.updateClock();
        this.clockInterval = setInterval(() => this.updateClock(), this.config.clockUpdateInterval);
    }

    updateClock() {
        if (!this.elements.timeDisplay) return;

        try {
            const now = new Date();
            const hours = now.getHours();
            const minutes = now.getMinutes();
            const ampm = hours >= 12 ? 'PM' : 'AM';
            const hour12 = hours % 12 || 12;
            const timeString = `${hour12}:${minutes.toString().padStart(2, '0')}${ampm}`;

            this.elements.timeDisplay.textContent = timeString;
        } catch (error) {
            console.error('Clock update failed:', error);
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    destroy() {
        if (this.clockInterval) {
            clearInterval(this.clockInterval);
        }
        if (this.desktopLogo) {
            this.desktopLogo.destroy();
        }
        this.windowStates.clear();
        this.minimizedStates.clear();
    }
}

// Wait for DOM to be ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeDesktop);
} else {
    initializeDesktop();
}

function initializeDesktop() {
    console.log('Initializing POLLYGON Desktop...');

    // Global variables for legacy compatibility
    let windowIndex = 0;
    let minimizedWidth = [];
    let minimizedHeight = [];
    let windowTopPos = [];
    let windowLeftPos = [];
    let activeWindow = null;

    // Get all windows
    const windows = document.querySelectorAll('.window');
    const taskbar = document.getElementById('taskbar');

    console.log('Found', windows.length, 'windows');

    if (!taskbar) {
        console.error('Taskbar not found!');
        return;
    }

    // Initialize each window
    windows.forEach((windowElement, index) => {
        console.log('Initializing window:', windowElement.getAttribute('data-title'));

        // Set up window properties
        windowElement.style.zIndex = '1000';
        windowElement.setAttribute('data-id', index);
        windowElement.id = 'window' + index;

        // Store original dimensions and position
        const rect = windowElement.getBoundingClientRect();
        minimizedWidth[index] = rect.width || 640;
        minimizedHeight[index] = rect.height || 480;

        const computedStyle = window.getComputedStyle(windowElement);
        windowTopPos[index] = computedStyle.top;
        windowLeftPos[index] = computedStyle.left;

        // Get title
        const title = windowElement.getAttribute('data-title') || 'Window ' + index;

        // Create taskbar panel
        const panel = document.createElement('div');
        panel.className = 'taskbarPanel';
        panel.id = 'minimPanel' + index;
        panel.setAttribute('data-id', index);
        panel.textContent = title;

        if (windowElement.classList.contains('closed')) {
            panel.classList.add('closed');
        }

        taskbar.appendChild(panel);

        // Wrap content if not already wrapped
        if (!windowElement.querySelector('.wincontent')) {
            const content = windowElement.innerHTML;
            windowElement.innerHTML = '';

            // Create header
            const header = document.createElement('div');
            header.className = 'windowHeader';
            header.innerHTML = `
                <strong>${title}</strong>
                <span title="Minimize" class="winminimize"><span></span></span>
                <span title="Maximize" class="winmaximize"><span></span><span></span></span>
                <span title="Close" class="winclose">×</span>
            `;

            // Create content area
            const contentDiv = document.createElement('div');
            contentDiv.className = 'wincontent';
            contentDiv.innerHTML = content;

            windowElement.appendChild(header);
            windowElement.appendChild(contentDiv);
        }

        windowIndex++;
    });

    // Set the last window as active
    if (windowIndex > 0) {
        const lastPanel = document.getElementById('minimPanel' + (windowIndex - 1));
        const lastWindow = document.getElementById('window' + (windowIndex - 1));
        if (lastPanel) lastPanel.classList.add('activeTab');
        if (lastWindow) lastWindow.classList.add('activeWindow');
        activeWindow = windowIndex - 1;
    }

    // Legacy functions for backward compatibility
    function adjustFullScreenSize() {
        const fullSizeWindows = document.querySelectorAll('.fullSizeWindow .wincontent');
        fullSizeWindows.forEach(content => {
            content.style.width = (window.innerWidth - 32) + 'px';
            content.style.height = (window.innerHeight - 98) + 'px';
        });
    }

    function makeWindowActive(windowId) {
        console.log('Making window active:', windowId);

        // Remove active class from all windows and panels
        document.querySelectorAll('.window').forEach(win => {
            win.classList.remove('activeWindow');
            const currentZ = parseInt(win.style.zIndex) || 1000;
            if (currentZ > 0) {
                win.style.zIndex = currentZ - 1;
            }
        });

        document.querySelectorAll('.taskbarPanel').forEach(panel => {
            panel.classList.remove('activeTab');
        });

        // Activate target window
        const targetWindow = document.getElementById('window' + windowId);
        const targetPanel = document.getElementById('minimPanel' + windowId);

        if (targetWindow) {
            targetWindow.classList.add('activeWindow');
            targetWindow.style.zIndex = '1000';
            activeWindow = windowId;
        }

        if (targetPanel) {
            targetPanel.classList.add('activeTab');
        }
    }

    function openWindow(windowId) {
        console.log('Opening window:', windowId);
        const targetWindow = document.getElementById('window' + windowId);
        const targetPanel = document.getElementById('minimPanel' + windowId);

        if (!targetWindow) return;

        if (targetWindow.classList.contains('minimizedWindow')) {
            // Restore from minimized
            targetWindow.classList.remove('minimizedWindow');
            if (targetPanel) targetPanel.classList.remove('minimizedTab');
            makeWindowActive(windowId);

            // Animate back to position
            targetWindow.style.transition = 'all 0.2s ease';
            targetWindow.style.top = windowTopPos[windowId];
            targetWindow.style.left = windowLeftPos[windowId];
            setTimeout(() => {
                targetWindow.style.transition = '';
            }, 200);
        } else {
            // Just show and activate
            targetWindow.classList.remove('closed');
            if (targetPanel) targetPanel.classList.remove('closed');
            makeWindowActive(windowId);
        }
    }

    function closeWindow(windowId) {
        console.log('Closing window:', windowId);
        const targetWindow = document.getElementById('window' + windowId);
        const targetPanel = document.getElementById('minimPanel' + windowId);

        if (targetWindow) targetWindow.classList.add('closed');
        if (targetPanel) targetPanel.classList.add('closed');
    }

    // Legacy function name for backward compatibility
    function closeWindwow(windowId) {
        closeWindow(windowId);
    }

    function minimizeWindow(windowId) {
        console.log('Minimizing window:', windowId);
        const targetWindow = document.getElementById('window' + windowId);
        const targetPanel = document.getElementById('minimPanel' + windowId);

        if (!targetWindow) return;

        // Store current position
        const computedStyle = window.getComputedStyle(targetWindow);
        windowTopPos[windowId] = computedStyle.top;
        windowLeftPos[windowId] = computedStyle.left;

        // Animate to taskbar
        targetWindow.style.transition = 'all 0.2s ease';
        targetWindow.style.top = (window.innerHeight - 50) + 'px';
        targetWindow.style.left = '0px';

        setTimeout(() => {
            targetWindow.classList.add('minimizedWindow');
            if (targetPanel) {
                targetPanel.classList.add('minimizedTab');
                targetPanel.classList.remove('activeTab');
            }
            targetWindow.style.transition = '';
        }, 200);
    }

    function openMinimized(windowId) {
        const targetWindow = document.getElementById('window' + windowId);
        const targetPanel = document.getElementById('minimPanel' + windowId);

        if (!targetWindow) return;

        targetWindow.classList.remove('minimizedWindow');
        if (targetPanel) targetPanel.classList.remove('minimizedTab');
        makeWindowActive(windowId);

        targetWindow.style.transition = 'all 0.2s ease';
        targetWindow.style.top = windowTopPos[windowId];
        targetWindow.style.left = windowLeftPos[windowId];
        setTimeout(() => {
            targetWindow.style.transition = '';
        }, 200);
    }

    function toggleMaximize(windowId) {
        const targetWindow = document.getElementById('window' + windowId);
        if (!targetWindow) return;

        const content = targetWindow.querySelector('.wincontent');

        if (targetWindow.classList.contains('fullSizeWindow')) {
            // Restore
            targetWindow.classList.remove('fullSizeWindow');
            if (content) {
                content.style.width = minimizedWidth[windowId] + 'px';
                content.style.height = minimizedHeight[windowId] + 'px';
            }
        } else {
            // Maximize
            targetWindow.classList.add('fullSizeWindow');
            if (content) {
                minimizedWidth[windowId] = content.offsetWidth;
                minimizedHeight[windowId] = content.offsetHeight;
                adjustFullScreenSize();
            }
        }
    }

    // Event listeners
    document.addEventListener('click', (e) => {
        // Window activation
        const window = e.target.closest('.window');
        if (window) {
            const windowId = parseInt(window.getAttribute('data-id'));
            if (!isNaN(windowId)) {
                makeWindowActive(windowId);
            }
        }

        // Window controls
        if (e.target.classList.contains('winclose') || e.target.closest('.winclose')) {
            e.preventDefault();
            const window = e.target.closest('.window');
            if (window) {
                const windowId = parseInt(window.getAttribute('data-id'));
                if (!isNaN(windowId)) {
                    closeWindow(windowId);
                }
            }
        }

        if (e.target.classList.contains('winminimize') || e.target.closest('.winminimize')) {
            e.preventDefault();
            const window = e.target.closest('.window');
            if (window) {
                const windowId = parseInt(window.getAttribute('data-id'));
                if (!isNaN(windowId)) {
                    minimizeWindow(windowId);
                }
            }
        }

        if (e.target.classList.contains('winmaximize') || e.target.closest('.winmaximize')) {
            e.preventDefault();
            const window = e.target.closest('.window');
            if (window) {
                const windowId = parseInt(window.getAttribute('data-id'));
                if (!isNaN(windowId)) {
                    toggleMaximize(windowId);
                }
            }
        }

        // Taskbar panels
        if (e.target.classList.contains('taskbarPanel')) {
            e.preventDefault();
            const windowId = parseInt(e.target.getAttribute('data-id'));
            if (!isNaN(windowId)) {
                if (e.target.classList.contains('activeTab')) {
                    minimizeWindow(windowId);
                } else if (e.target.classList.contains('minimizedTab')) {
                    openMinimized(windowId);
                } else {
                    makeWindowActive(windowId);
                }
            }
        }

        // Desktop icons
        if (e.target.closest('.openWindow')) {
            e.preventDefault();
            const link = e.target.closest('.openWindow');
            const windowId = parseInt(link.getAttribute('data-id'));
            console.log('Icon clicked, window ID:', windowId);
            if (!isNaN(windowId)) {
                openWindow(windowId);
            }
        }

        // Start menu
        if (e.target.closest('#startButton')) {
            e.stopPropagation();
            const startButton = document.getElementById('startButton');
            const startMenu = document.getElementById('startMenu');
            if (startButton && startMenu) {
                startButton.classList.toggle('active');
                startMenu.classList.toggle('active');
            }
        }
    });

    // Close start menu when clicking outside
    document.addEventListener('click', (e) => {
        const startMenu = document.getElementById('startMenu');
        const startButton = document.getElementById('startButton');

        if (startMenu && startButton &&
            !startMenu.contains(e.target) &&
            !startButton.contains(e.target)) {
            startMenu.classList.remove('active');
            startButton.classList.remove('active');
        }
    });

    // Make windows draggable (enhanced implementation)
    let draggedWindow = null;
    let dragOffset = { x: 0, y: 0 };
    let isDragging = false;

    document.addEventListener('mousedown', (e) => {
        const header = e.target.closest('.windowHeader');
        if (header && !e.target.classList.contains('winclose') &&
            !e.target.classList.contains('winminimize') &&
            !e.target.classList.contains('winmaximize') &&
            !e.target.closest('.winclose') &&
            !e.target.closest('.winminimize') &&
            !e.target.closest('.winmaximize')) {

            draggedWindow = header.closest('.window');
            if (draggedWindow && !draggedWindow.classList.contains('fullSizeWindow')) {
                const rect = draggedWindow.getBoundingClientRect();
                dragOffset.x = e.clientX - rect.left;
                dragOffset.y = e.clientY - rect.top;
                draggedWindow.style.cursor = 'move';
                isDragging = true;
                e.preventDefault();

                // Bring to front
                const windowId = parseInt(draggedWindow.getAttribute('data-id'));
                if (!isNaN(windowId)) {
                    makeWindowActive(windowId);
                }
            }
        }
    });

    document.addEventListener('mousemove', (e) => {
        if (draggedWindow && isDragging) {
            const newX = e.clientX - dragOffset.x;
            const newY = e.clientY - dragOffset.y;

            // Keep window within bounds
            const maxX = window.innerWidth - draggedWindow.offsetWidth;
            const maxY = window.innerHeight - draggedWindow.offsetHeight - 45; // Account for taskbar

            draggedWindow.style.left = Math.max(0, Math.min(newX, maxX)) + 'px';
            draggedWindow.style.top = Math.max(0, Math.min(newY, maxY)) + 'px';
        }
    });

    document.addEventListener('mouseup', () => {
        if (draggedWindow) {
            draggedWindow.style.cursor = '';
            draggedWindow = null;
            isDragging = false;
        }
    });

    // Window resizing (basic implementation)
    let resizingWindow = null;
    let resizeStartPos = { x: 0, y: 0 };
    let resizeStartSize = { width: 0, height: 0 };

    // Add resize handles to windows
    windows.forEach(window => {
        if (!window.querySelector('.resize-handle')) {
            const resizeHandle = document.createElement('div');
            resizeHandle.className = 'resize-handle';
            resizeHandle.style.cssText = `
                position: absolute;
                bottom: 0;
                right: 0;
                width: 20px;
                height: 20px;
                cursor: nw-resize;
                background: transparent;
                z-index: 1001;
            `;
            window.appendChild(resizeHandle);
        }
    });

    document.addEventListener('mousedown', (e) => {
        if (e.target.classList.contains('resize-handle')) {
            resizingWindow = e.target.closest('.window');
            if (resizingWindow) {
                resizeStartPos.x = e.clientX;
                resizeStartPos.y = e.clientY;
                resizeStartSize.width = resizingWindow.offsetWidth;
                resizeStartSize.height = resizingWindow.offsetHeight;
                e.preventDefault();
            }
        }
    });

    document.addEventListener('mousemove', (e) => {
        if (resizingWindow) {
            const deltaX = e.clientX - resizeStartPos.x;
            const deltaY = e.clientY - resizeStartPos.y;

            const newWidth = Math.max(250, resizeStartSize.width + deltaX);
            const newHeight = Math.max(150, resizeStartSize.height + deltaY);

            resizingWindow.style.width = newWidth + 'px';
            resizingWindow.style.height = newHeight + 'px';

            const content = resizingWindow.querySelector('.wincontent');
            if (content) {
                content.style.width = (newWidth - 20) + 'px';
                content.style.height = (newHeight - 50) + 'px';
            }
        }
    });

    document.addEventListener('mouseup', () => {
        resizingWindow = null;
    });

    // Initialize enhanced window manager
    let windowManager;
    try {
        windowManager = new WindowManager();
        window.windowManager = windowManager;
    } catch (error) {
        console.warn('Enhanced WindowManager failed to initialize:', error);
        console.log('Continuing with basic functionality');
    }

    // Clock
    function updateClock() {
        const timeElement = document.getElementById('time');
        if (timeElement) {
            const now = new Date();
            const hours = now.getHours();
            const minutes = now.getMinutes();
            const ampm = hours >= 12 ? 'PM' : 'AM';
            const hour12 = hours % 12 || 12;
            const timeString = hour12 + ':' + (minutes < 10 ? '0' : '') + minutes + ampm;
            timeElement.textContent = timeString;
        }
    }

    setInterval(updateClock, 1000);
    updateClock();

    // Responsive adjustments
    function handleResize() {
        adjustFullScreenSize();

        // Adjust windows that are off-screen
        document.querySelectorAll('.window').forEach(window => {
            const rect = window.getBoundingClientRect();
            const maxX = window.innerWidth - window.offsetWidth;
            const maxY = window.innerHeight - window.offsetHeight - 45;

            if (rect.left > maxX) {
                window.style.left = Math.max(0, maxX) + 'px';
            }
            if (rect.top > maxY) {
                window.style.top = Math.max(0, maxY) + 'px';
            }
        });
    }

    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(handleResize, 250);
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Alt + Tab to switch windows
        if (e.altKey && e.key === 'Tab') {
            e.preventDefault();
            const visibleWindows = Array.from(document.querySelectorAll('.window:not(.closed):not(.minimizedWindow)'));
            if (visibleWindows.length > 1) {
                const currentActive = document.querySelector('.window.activeWindow');
                const currentIndex = visibleWindows.indexOf(currentActive);
                const nextIndex = (currentIndex + 1) % visibleWindows.length;
                const nextWindow = visibleWindows[nextIndex];
                const windowId = parseInt(nextWindow.getAttribute('data-id'));
                if (!isNaN(windowId)) {
                    makeWindowActive(windowId);
                }
            }
        }

        // Escape to close start menu
        if (e.key === 'Escape') {
            const startMenu = document.getElementById('startMenu');
            const startButton = document.getElementById('startButton');
            if (startMenu && startButton) {
                startMenu.classList.remove('active');
                startButton.classList.remove('active');
            }
        }

        // Ctrl + Shift + M to minimize all windows
        if (e.ctrlKey && e.shiftKey && e.key === 'M') {
            e.preventDefault();
            document.querySelectorAll('.window:not(.closed):not(.minimizedWindow)').forEach(window => {
                const windowId = parseInt(window.getAttribute('data-id'));
                if (!isNaN(windowId)) {
                    minimizeWindow(windowId);
                }
            });
        }

        // F11 to toggle fullscreen on active window
        if (e.key === 'F11') {
            e.preventDefault();
            const activeWin = document.querySelector('.window.activeWindow');
            if (activeWin) {
                const windowId = parseInt(activeWin.getAttribute('data-id'));
                if (!isNaN(windowId)) {
                    toggleMaximize(windowId);
                }
            }
        }
    });

    // Double-click title bar to maximize
    document.addEventListener('dblclick', (e) => {
        if (e.target.closest('.windowHeader')) {
            const window = e.target.closest('.window');
            if (window) {
                const windowId = parseInt(window.getAttribute('data-id'));
                if (!isNaN(windowId)) {
                    toggleMaximize(windowId);
                }
            }
        }
    });

    // Right-click context menu on taskbar panels
    document.addEventListener('contextmenu', (e) => {
        if (e.target.classList.contains('taskbarPanel')) {
            e.preventDefault();
            const windowId = parseInt(e.target.getAttribute('data-id'));
            if (!isNaN(windowId)) {
                // Simple context menu actions
                const action = confirm('Close this window?');
                if (action) {
                    closeWindow(windowId);
                }
            }
        }
    });

    // Window snapping (basic implementation)
    function snapWindow(window, direction) {
        if (!window) return;

        const taskbarHeight = 45;
        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight - taskbarHeight;

        switch (direction) {
            case 'left':
                window.style.left = '0px';
                window.style.top = '0px';
                window.style.width = (screenWidth / 2) + 'px';
                window.style.height = screenHeight + 'px';
                break;
            case 'right':
                window.style.left = (screenWidth / 2) + 'px';
                window.style.top = '0px';
                window.style.width = (screenWidth / 2) + 'px';
                window.style.height = screenHeight + 'px';
                break;
            case 'top':
                window.classList.add('fullSizeWindow');
                break;
        }

        const content = window.querySelector('.wincontent');
        if (content && !window.classList.contains('fullSizeWindow')) {
            content.style.width = (window.offsetWidth - 20) + 'px';
            content.style.height = (window.offsetHeight - 50) + 'px';
        }
    }

    // Window snapping with keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.metaKey || e.ctrlKey) { // Cmd on Mac, Ctrl on Windows
            const activeWin = document.querySelector('.window.activeWindow');
            if (activeWin) {
                switch (e.key) {
                    case 'ArrowLeft':
                        e.preventDefault();
                        snapWindow(activeWin, 'left');
                        break;
                    case 'ArrowRight':
                        e.preventDefault();
                        snapWindow(activeWin, 'right');
                        break;
                    case 'ArrowUp':
                        e.preventDefault();
                        snapWindow(activeWin, 'top');
                        break;
                }
            }
        }
    });

    // Advanced window stacking
    function bringAllWindowsToFront() {
        const windows = Array.from(document.querySelectorAll('.window:not(.closed):not(.minimizedWindow)'));
        windows.forEach((window, index) => {
            window.style.zIndex = 1000 + index;
        });
    }

    function cascadeWindows() {
        const windows = Array.from(document.querySelectorAll('.window:not(.closed):not(.minimizedWindow)'));
        windows.forEach((window, index) => {
            const offset = index * 30;
            window.style.left = (50 + offset) + 'px';
            window.style.top = (50 + offset) + 'px';
            window.style.zIndex = 1000 + index;
        });
    }

    function tileWindows() {
        const windows = Array.from(document.querySelectorAll('.window:not(.closed):not(.minimizedWindow)'));
        if (windows.length === 0) return;

        const cols = Math.ceil(Math.sqrt(windows.length));
        const rows = Math.ceil(windows.length / cols);
        const windowWidth = Math.floor(window.innerWidth / cols);
        const windowHeight = Math.floor((window.innerHeight - 45) / rows);

        windows.forEach((win, index) => {
            const col = index % cols;
            const row = Math.floor(index / cols);

            win.style.left = (col * windowWidth) + 'px';
            win.style.top = (row * windowHeight) + 'px';
            win.style.width = windowWidth + 'px';
            win.style.height = windowHeight + 'px';

            const content = win.querySelector('.wincontent');
            if (content) {
                content.style.width = (windowWidth - 20) + 'px';
                content.style.height = (windowHeight - 50) + 'px';
            }
        });
    }

    // Expose utility functions globally
    window.pollygonDesktop = {
        openWindow,
        closeWindow,
        minimizeWindow,
        makeWindowActive,
        toggleMaximize,
        adjustFullScreenSize,
        cascadeWindows,
        tileWindows,
        bringAllWindowsToFront,
        updateClock
    };

    console.log('✅ POLLYGON Desktop initialized successfully!');
    console.log('Initialized', windowIndex, 'windows');
    console.log('Available functions:', Object.keys(window.pollygonDesktop));

    // Auto-save window positions (optional)
    function saveWindowPositions() {
        const positions = {};
        document.querySelectorAll('.window').forEach(window => {
            const id = window.getAttribute('data-id');
            if (id) {
                positions[id] = {
                    left: window.style.left,
                    top: window.style.top,
                    width: window.style.width,
                    height: window.style.height,
                    minimized: window.classList.contains('minimizedWindow'),
                    closed: window.classList.contains('closed'),
                    maximized: window.classList.contains('fullSizeWindow')
                };
            }
        });
        try {
            localStorage.setItem('pollygon-window-positions', JSON.stringify(positions));
        } catch (e) {
            // localStorage not available, that's fine
        }
    }

    function loadWindowPositions() {
        try {
            const saved = localStorage.getItem('pollygon-window-positions');
            if (saved) {
                const positions = JSON.parse(saved);
                Object.entries(positions).forEach(([id, pos]) => {
                    const window = document.getElementById('window' + id);
                    if (window && pos) {
                        if (pos.left) window.style.left = pos.left;
                        if (pos.top) window.style.top = pos.top;
                        if (pos.width) window.style.width = pos.width;
                        if (pos.height) window.style.height = pos.height;

                        if (pos.minimized) window.classList.add('minimizedWindow');
                        if (pos.closed) window.classList.add('closed');
                        if (pos.maximized) window.classList.add('fullSizeWindow');
                    }
                });
            }
        } catch (e) {
            // Error loading positions, that's fine
        }
    }

    // Load saved positions
    loadWindowPositions();

    // Save positions periodically
    setInterval(saveWindowPositions, 30000); // Every 30 seconds

    // Save positions on page unload
    window.addEventListener('beforeunload', () => {
        saveWindowPositions();
        if (window.windowManager) {
            window.windowManager.destroy();
        }
    });
}