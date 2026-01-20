/**
 * Website Shimeji - Desktop Pet System
 * A draggable, interactive character for websites
 */

class Shimeji {
    constructor() {
        console.log('Shimeji constructor started'); // Debug
        this.element = this.createElement();
        this.x = Math.random() * (window.innerWidth - 90);
        this.y = Math.random() * (window.innerHeight - 100) + 50;
        this.vx = (Math.random() - 0.5) * 2;
        this.vy = 0;
        this.gravity = 0.5;
        this.bounce = -0.7;
        this.speed = 1;
        this.state = 'walking';
        this.stateTimer = 120;
        this.direction = Math.random() > 0.5 ? 1 : -1;

        // Calculate ground position considering taskbar height
        this.taskbarHeight = 47; // Adjust this based on your website's taskbar
        this.groundY = window.innerHeight - 90 - this.taskbarHeight;
        this.gravityEnabled = true;

        // Falling state tracking
        this.wasFalling = false;
        this.fallingThreshold = 2; // Minimum vertical velocity to be considered falling

        // Sleep system
        this.lastInteractionTime = Date.now();
        this.sleepDelay = 120000; // 2 minutes in milliseconds
        this.isSleeping = false;

        // Dragging properties
        this.isDragging = false;
        this.justFinishedDragging = false;
        this.dragOffset = { x: 0, y: 0 };
        this.lastDragTime = 0;
        this.dragStartTime = 0;
        this.lastMousePos = { x: 0, y: 0 };
        this.dragVelocity = { x: 0, y: 0 };
        this.swayIntensity = 0;

        this.updatePosition();
        this.setupEvents();
        document.body.appendChild(this.element);
        console.log('Shimeji added to DOM'); // Debug

        this.animate();
        console.log('Shimeji animation started'); // Debug
    }

    createElement() {
        const shimeji = document.createElement('div');
        shimeji.className = 'shimeji';

        shimeji.innerHTML = `
            <div class="sprite"></div>
        `;

        return shimeji;
    }

    setupEvents() {
        // Click event
        this.element.addEventListener('click', (e) => {
            if (!this.isDragging && !this.justFinishedDragging) {
                this.makeHappy();
                this.recordInteraction();
            }
        });

        // Hover event
        this.element.addEventListener('mouseenter', () => {
            if (!this.isDragging && Math.random() > 0.7) {
                // Just a visual reaction, no speech bubble
                this.makeHappy();
                this.recordInteraction();
            }
        });

        // Drag events
        this.element.addEventListener('mousedown', (e) => {
            this.startDrag(e);
            this.recordInteraction();
        });

        document.addEventListener('mousemove', (e) => {
            if (this.isDragging) {
                this.drag(e);
            }
        });

        document.addEventListener('mouseup', () => {
            if (this.isDragging) {
                this.endDrag();
            }
        });

        // Touch events for mobile
        this.element.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            this.startDrag({ clientX: touch.clientX, clientY: touch.clientY });
            this.recordInteraction();
        });

        document.addEventListener('touchmove', (e) => {
            if (this.isDragging) {
                e.preventDefault();
                const touch = e.touches[0];
                this.drag({ clientX: touch.clientX, clientY: touch.clientY });
            }
        });

        document.addEventListener('touchend', () => {
            if (this.isDragging) {
                this.endDrag();
            }
        });
    }

    startDrag(e) {
        this.isDragging = true;
        this.dragStartTime = Date.now();
        this.element.classList.add('dragging');

        const rect = this.element.getBoundingClientRect();
        this.dragOffset.x = e.clientX - rect.left;
        this.dragOffset.y = e.clientY - rect.top;

        // Initialize drag tracking
        this.lastMousePos.x = e.clientX;
        this.lastMousePos.y = e.clientY;
        this.dragVelocity.x = 0;
        this.dragVelocity.y = 0;
        this.swayIntensity = 0;

        // Set to dragging state
        this.setState('dragging');

        // Stop current movement
        this.vx = 0;
        this.vy = 0;
        this.wasFalling = false; // Reset falling state when dragged
    }

    drag(e) {
        if (this.isDragging) {
            // Calculate drag velocity for realistic swaying
            const currentTime = Date.now();
            const deltaTime = Math.max(currentTime - this.lastDragTime, 1);

            const newX = e.clientX - this.dragOffset.x;
            const newY = e.clientY - this.dragOffset.y;

            // Calculate velocity (pixels per millisecond)
            this.dragVelocity.x = (e.clientX - this.lastMousePos.x) / deltaTime * 16; // Scale for 60fps
            this.dragVelocity.y = (e.clientY - this.lastMousePos.y) / deltaTime * 16;

            // Update position
            this.x = newX;
            this.y = newY;

            // Keep within bounds (considering taskbar)
            const shimejSize = this.element.offsetWidth;
            this.x = Math.max(0, Math.min(window.innerWidth - shimejSize, this.x));
            this.y = Math.max(0, Math.min(window.innerHeight - shimejSize - this.taskbarHeight, this.y));

            // Calculate sway based on drag movement
            this.updateDragSway();

            this.updatePosition();

            // Update tracking variables
            this.lastMousePos.x = e.clientX;
            this.lastMousePos.y = e.clientY;
            this.lastDragTime = currentTime;
        }
    }

    updateDragSway() {
        if (!this.isDragging) return;

        // Calculate sway based on drag velocity
        const velocityMagnitude = Math.sqrt(this.dragVelocity.x * this.dragVelocity.x + this.dragVelocity.y * this.dragVelocity.y);

        // Convert velocity to sway angle and intensity
        let swayAngle = Math.atan2(this.dragVelocity.x, this.dragVelocity.y) * (180 / Math.PI);

        // Limit sway angle to reasonable range
        swayAngle = Math.max(-45, Math.min(45, swayAngle));

        // Calculate intensity based on speed (0 to 1)
        this.swayIntensity = Math.min(velocityMagnitude / 10, 1);

        // Apply momentum - sway continues even when mouse stops
        this.swayIntensity *= 0.95; // Gradual decay

        // Calculate scale based on movement intensity
        const swayScale = 1.1 + (this.swayIntensity * 0.1);

        // Determine facing direction based on horizontal velocity
        const isMovingRight = this.dragVelocity.x > 0.5;
        const isMovingLeft = this.dragVelocity.x < -0.5;

        if (isMovingRight) {
            this.element.classList.add('facing-right');
        } else if (isMovingLeft) {
            this.element.classList.remove('facing-right');
        }

        // Apply the sway transform
        const sprite = this.element.querySelector('.sprite');
        if (sprite) {
            let transform = `scale(${swayScale}) rotate(${swayAngle}deg)`;

            // Add horizontal flip if facing right
            if (this.element.classList.contains('facing-right')) {
                transform = `scaleX(-1) scale(${swayScale}) rotate(${-swayAngle}deg)`;
            }

            sprite.style.transform = transform;
        }
    }

    endDrag() {
        if (this.isDragging) {
            this.isDragging = false;
            this.justFinishedDragging = true;
            this.element.classList.remove('dragging');

            // Reset the flag after a longer delay to prevent click interference
            setTimeout(() => {
                this.justFinishedDragging = false;
            }, 200);

            // Reset transform when drag ends
            const sprite = this.element.querySelector('.sprite');
            if (sprite) {
                sprite.style.transform = '';
            }

            const dragDuration = Date.now() - this.dragStartTime;

            // Record interaction to prevent sleep
            this.recordInteraction();

            // React based on how long they were dragged
            if (dragDuration > 2000) {
                // Long drag - dizzy reaction
                this.setState('dizzy');
                this.stateTimer = 180; // 3 seconds
            } else {
                // Short/medium drag - scared reaction
                this.setState('scared');
                this.stateTimer = 120; // 2 seconds
            }

            // Add some physics when dropped
            if (this.y < this.groundY - 10) {
                this.vy = 2; // Give it some downward velocity
            }
        }
    }

    tryGrabWindow() {
        // Find all visible windows
        const windows = document.querySelectorAll('.window:not(.closed):not(.minimizedWindow)');
        console.log('Found windows:', windows.length); // Debug

        if (windows.length === 0) {
            // No windows available, just be happy instead
            this.setState('happy');
            this.stateTimer = 120;
            return;
        }

        // Pick a random window
        const randomWindow = windows[Math.floor(Math.random() * windows.length)];
        this.targetWindow = randomWindow;
        console.log('Targeting window:', this.targetWindow.getAttribute('data-title')); // Debug

        // Set state to grabbing and immediately start moving towards window
        this.setState('grabbing');
        this.stateTimer = 300; // 5 seconds of grabbing behavior
        this.isGrabbingWindow = false; // Start by moving towards window
    }

    moveTowardsWindow() {
        if (!this.targetWindow) {
            console.log('No target window!'); // Debug
            this.setState('walking');
            return;
        }

        const windowRect = this.targetWindow.getBoundingClientRect();

        // Target the top-right corner of the window (like hanging off the edge)
        const targetX = windowRect.right - 45; // 45px from right edge
        const targetY = windowRect.top - 45; // Above the window

        // Calculate distance
        const deltaX = targetX - this.x;
        const deltaY = targetY - this.y;
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

        console.log('Moving to window, distance:', Math.round(distance)); // Debug

        if (distance < 30) {
            // Close enough, start actually grabbing the window
            console.log('Reached window, starting grab!'); // Debug
            this.startGrabbingWindow();
        } else {
            // Move towards the window
            const speed = 3; // Faster movement
            this.vx = (deltaX / distance) * speed;
            this.vy = (deltaY / distance) * speed;

            // Face the direction we're moving
            if (this.vx > 0) {
                this.direction = 1;
            } else if (this.vx < 0) {
                this.direction = -1;
            }
        }
    }

    startGrabbingWindow() {
        if (!this.targetWindow) return;

        console.log('Now grabbing window!'); // Debug
        this.isGrabbingWindow = true;

        // Position shimeji at the window edge
        const windowRect = this.targetWindow.getBoundingClientRect();
        this.x = windowRect.right - 45;
        this.y = windowRect.top - 45;

        // Face towards the window (left)
        this.direction = -1;

        // Reset grab timer
        this.grabTimer = 0;
        this.grabStartTime = Date.now();
    }

    moveWindowAround() {
        if (!this.targetWindow || !this.isGrabbingWindow) return;

        try {
            // Check if we've been grabbing for too long
            const grabDuration = Date.now() - this.grabStartTime;
            if (grabDuration > 5000) { // 5 seconds max
                console.log('Grab time limit reached, letting go'); // Debug
                this.stopGrabbingWindow();
                return;
            }

            // Check if window still exists and is visible
            if (!document.body.contains(this.targetWindow) ||
                this.targetWindow.classList.contains('closed') ||
                this.targetWindow.classList.contains('minimizedWindow')) {
                console.log('Target window closed, stopping grab'); // Debug
                this.stopGrabbingWindow();
                return;
            }

            this.grabTimer += 0.08;

            // Get current window position
            const style = this.targetWindow.style;
            const currentLeft = parseInt(style.left) || 0;
            const currentTop = parseInt(style.top) || 0;

            // Create pulling/shaking motion
            const pullX = Math.sin(this.grabTimer * 4) * 20;
            const pullY = Math.sin(this.grabTimer * 3) * 10;

            const newX = currentLeft + pullX;
            const newY = currentTop + pullY;

            // Keep window in reasonable bounds
            const maxX = window.innerWidth - this.targetWindow.offsetWidth;
            const maxY = window.innerHeight - this.targetWindow.offsetHeight - this.taskbarHeight;

            const boundedX = Math.max(10, Math.min(maxX - 10, newX));
            const boundedY = Math.max(10, Math.min(maxY - 10, newY));

            // Apply movement to window
            this.targetWindow.style.position = 'absolute';
            this.targetWindow.style.left = boundedX + 'px';
            this.targetWindow.style.top = boundedY + 'px';

            // Keep shimeji attached to window edge
            this.x = boundedX + this.targetWindow.offsetWidth - 45;
            this.y = boundedY - 45;

        } catch (error) {
            console.error('Error moving window:', error);
            this.stopGrabbingWindow();
        }
    }

    stopGrabbingWindow() {
        console.log('Stopping window grab'); // Debug
        this.isGrabbingWindow = false;
        this.targetWindow = null;
        this.grabTimer = 0;
        this.setState('happy');
        this.stateTimer = 60;
    }

    recordInteraction() {
        this.lastInteractionTime = Date.now();

        // Wake up if sleeping
        if (this.isSleeping) {
            this.wakeUp();
        }
    }

    checkForSleep() {
        const timeSinceInteraction = Date.now() - this.lastInteractionTime;

        // Only go to sleep if not already sleeping and enough time has passed
        if (!this.isSleeping && timeSinceInteraction > this.sleepDelay) {
            this.goToSleep();
        }
    }

    goToSleep() {
        this.isSleeping = true;
        this.setState('sleeping');
        this.stateTimer = Infinity; // Sleep indefinitely until woken up

        // Stop all movement
        this.vx = 0;
        this.vy = 0;

        // Make sure shimeji is on the ground
        this.y = this.groundY;
    }

    wakeUp() {
        this.isSleeping = false;
        this.setState('happy');
        this.stateTimer = 120; // Stay happy for 2 seconds after waking up
    }

    showSpeech(text) {
        // Speech bubbles removed - this function no longer does anything
        return;
    }

    makeHappy() {
        this.setState('happy');
        this.stateTimer = 120; // Happy for 2 seconds at 60fps
    }

    setState(newState) {
        this.element.className = this.element.className.replace(/walking|happy|dizzy|scared|dragging|sleeping|bouncing|falling/g, '');
        this.state = newState;
        this.element.classList.add(newState);

        // Preserve facing direction
        if (this.direction > 0) {
            this.element.classList.add('facing-right');
        }
    }

    updatePosition() {
        this.element.style.left = this.x + 'px';
        this.element.style.top = this.y + 'px';

        // Add or remove facing-right class based on direction
        if (this.direction > 0) {
            this.element.classList.add('facing-right');
        } else {
            this.element.classList.remove('facing-right');
        }
    }

    animate() {
        this.update();
        requestAnimationFrame(() => this.animate());
    }

    update() {
        // Don't update physics while being dragged or grabbing windows
        if (this.isDragging) {
            return;
        }

        // Handle window grabbing behavior
        if (this.isGrabbingWindow && this.targetWindow) {
            this.moveWindowAround();
            this.updatePosition();
            return;
        }

        // Check if grabbing state should end
        if (this.state === 'grabbing' && this.stateTimer <= 0) {
            console.log('Grabbing state ending'); // Debug
            if (this.isGrabbingWindow) {
                this.stopGrabbingWindow();
            } else {
                this.setState('walking');
                this.stateTimer = 120;
            }
        }

        this.stateTimer--;

        // Add periodic state logging
        if (this.stateTimer % 60 === 0) { // Every second at 60fps
            console.log('Current state:', this.state, 'Timer:', this.stateTimer); // Debug
        }

        // Check for falling state - shimeji is falling if:
        // 1. Not on the ground
        // 2. Has significant downward velocity
        // 3. Not in a special state that overrides falling
        const isFalling = this.y < this.groundY - 5 && // Not on ground (with small tolerance)
            this.vy > this.fallingThreshold && // Moving down fast enough
            !['dragging', 'grabbing', 'sleeping'].includes(this.state); // Not in override states

        // Handle falling state transitions
        if (isFalling && this.state !== 'falling') {
            console.log('Started falling, vy:', this.vy); // Debug
            this.setState('falling');
            this.wasFalling = true;
        } else if (!isFalling && this.state === 'falling') {
            // Just stopped falling, don't immediately change state
            // Let the ground collision logic handle the transition
        }

        // State management (only if not falling)
        if (!isFalling && this.stateTimer <= 0) {
            const rand = Math.random();
            if (rand < 0.4) {
                this.setState('walking');
                this.stateTimer = 120 + Math.random() * 240; // Shorter walking periods
            } else {
                this.setState('happy');
                this.stateTimer = 180 + Math.random() * 300; // Longer idle periods
            }
        }

        // Movement based on state
        if (this.state === 'walking') {
            this.vx = this.direction * this.speed;

            // Randomly change direction (less frequent)
            if (Math.random() < 0.005) {
                this.direction *= -1;
            }
        } else if (this.state === 'happy' || this.state === 'dizzy' || this.state === 'scared') {
            this.vx *= 0.9;
        } else if (this.state === 'bouncing') {
            // Slow down horizontal movement while bouncing
            this.vx *= 0.8;
        } else if (this.state === 'falling') {
            // Allow some air control during falling
            this.vx *= 0.98;
        }

        // Apply gravity
        if (this.gravityEnabled) {
            this.vy += this.gravity;
        }

        // Update position
        this.x += this.vx;
        this.y += this.vy;

        // Update direction based on velocity for horizontal flipping
        if (this.vx > 0.1) {
            this.direction = 1; // Moving right
        } else if (this.vx < -0.1) {
            this.direction = -1; // Moving left
        }

        // Boundary collision
        const shimejSize = this.element.offsetWidth;
        if (this.x <= 0 || this.x >= window.innerWidth - shimejSize) {
            this.x = Math.max(0, Math.min(window.innerWidth - shimejSize, this.x));
            this.direction *= -1;
            this.vx *= -0.5;
        }

        // Ground collision
        if (this.y >= this.groundY) {
            this.y = this.groundY;

            // Check if this was a significant fall (dropped from height)
            if (this.vy > 3 || this.wasFalling) { // Trigger on hard impacts OR if was falling
                console.log('Hit ground after falling, starting bounce animation'); // Debug
                this.setState('bouncing');
                this.stateTimer = 90; // 1.5 seconds of bouncing animation
                this.vy *= this.bounce;
                this.wasFalling = false; // Reset falling flag
            } else {
                this.vy *= this.bounce;
                if (Math.abs(this.vy) < 1) this.vy = 0;
            }
        }

        // Ceiling collision
        if (this.y <= 0) {
            this.y = 0;
            this.vy *= -0.5;
        }
        this.updatePosition();

        this.checkForSleep();

        // Update ground level on window resize (considering taskbar)
        this.groundY = window.innerHeight - shimejSize - this.taskbarHeight;
    }

    remove() {
        this.element.remove();
    }
}


// Global shimeji management
let shimejis = [];
let gravityEnabled = true;

function addShimeji() {
    console.log('addShimeji called'); // Debug
    if (shimejis.length < 10) { // Limit to prevent performance issues
        console.log('Creating new shimeji...'); // Debug
        shimejis.push(new Shimeji());
        console.log('Shimeji created, total:', shimejis.length); // Debug
    }
}

function removeShimeji() {
    if (shimejis.length > 0) {
        const shimeji = shimejis.pop();
        shimeji.remove();
    }
}

function toggleGravity() {
    gravityEnabled = !gravityEnabled;
    shimejis.forEach(shimeji => {
        shimeji.gravityEnabled = gravityEnabled;
    });
}

function makeAllHappy() {
    shimejis.forEach(shimeji => {
        shimeji.makeHappy();
    });
}

// Handle window resize
window.addEventListener('resize', () => {
    shimejis.forEach(shimeji => {
        if (shimeji.x > window.innerWidth - 90) {
            shimeji.x = window.innerWidth - 90;
        }
        shimeji.groundY = window.innerHeight - 90 - shimeji.taskbarHeight;
    });
});

// Wait for your site's loader to finish, then initialize shimeji
function initializeShimejiAfterLoader() {
    // Check if loader exists and is hidden
    const loader = document.getElementById('loader');

    if (loader) {
        // If loader exists, wait for it to be hidden
        const checkLoader = () => {
            if (loader.classList.contains('hidden') || loader.style.display === 'none') {
                // Loader is done, wait a bit more then spawn shimeji
                setTimeout(() => {
                    addShimeji();
                }, 500); // Small delay after loader disappears
            } else {
                // Check again in 100ms
                setTimeout(checkLoader, 100);
            }
        };
        checkLoader();
    } else {
        // No loader found, initialize immediately
        addShimeji();
    }
}

// Auto-initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing shimeji...'); // Debug
    initializeShimejiAfterLoader();
});

// Export functions for global access
window.ShimejiSystem = {
    addShimeji,
    removeShimeji,
    toggleGravity,
    makeAllHappy,
    shimejis
};