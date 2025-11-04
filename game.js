// Canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game constants
const GRAVITY = 0.5;
const FRICTION = 0.98;
const BOUNCE = 0.7;
const SLIME_RADIUS = 40;
const BALL_RADIUS = 15;
const GROUND_Y = canvas.height - 20;
const NET_WIDTH = 10;
const NET_HEIGHT = 100;
const MOVE_SPEED = 2;
const JUMP_POWER = 12;
const MAX_SCORE = 5;

// Game state
let gameState = 'waiting'; // waiting, playing, gameOver
let scores = [0, 0];

// Net
const net = {
    x: canvas.width / 2 - NET_WIDTH / 2,
    y: GROUND_Y - NET_HEIGHT,
    width: NET_WIDTH,
    height: NET_HEIGHT
};

// Ball
let ball = {
    x: canvas.width / 2,
    y: 100,
    vx: 0,
    vy: 0,
    radius: BALL_RADIUS
};

// Slimes
let slime1 = {
    x: canvas.width / 4,
    y: GROUND_Y - SLIME_RADIUS,
    vx: 0,
    vy: 0,
    radius: SLIME_RADIUS,
    onGround: false,
    color: '#4169E1'
};

let slime2 = {
    x: canvas.width * 3 / 4,
    y: GROUND_Y - SLIME_RADIUS,
    vx: 0,
    vy: 0,
    radius: SLIME_RADIUS,
    onGround: false,
    color: '#DC143C'
};

// Keyboard input
const keys = {};

window.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;

    if (e.key === ' ') {
        if (gameState === 'waiting' || gameState === 'gameOver') {
            startGame();
        }
    }
});

window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
});

// Initialize game
function startGame() {
    gameState = 'playing';

    // Reset positions
    slime1.x = canvas.width / 4;
    slime1.y = GROUND_Y - SLIME_RADIUS;
    slime1.vx = 0;
    slime1.vy = 0;
    slime1.onGround = true;

    slime2.x = canvas.width * 3 / 4;
    slime2.y = GROUND_Y - SLIME_RADIUS;
    slime2.vx = 0;
    slime2.vy = 0;
    slime2.onGround = true;

    ball.x = canvas.width / 2;
    ball.y = 100;
    ball.vx = (Math.random() - 0.5) * 4;
    ball.vy = 0;

    document.getElementById('gameMessage').style.display = 'none';
}

// Handle player input
function handleInput() {
    if (gameState !== 'playing') return;

    // Player 1 controls (A/D/W)
    if (keys['a']) {
        slime1.vx -= MOVE_SPEED;
    }
    if (keys['d']) {
        slime1.vx += MOVE_SPEED;
    }
    if (keys['w'] && slime1.onGround) {
        slime1.vy = -JUMP_POWER;
        slime1.onGround = false;
    }

    // Player 2 controls (Arrow keys)
    if (keys['arrowleft']) {
        slime2.vx -= MOVE_SPEED;
    }
    if (keys['arrowright']) {
        slime2.vx += MOVE_SPEED;
    }
    if (keys['arrowup'] && slime2.onGround) {
        slime2.vy = -JUMP_POWER;
        slime2.onGround = false;
    }
}

// Update slime physics
function updateSlime(slime) {
    // Apply gravity
    slime.vy += GRAVITY;

    // Apply friction
    slime.vx *= FRICTION;

    // Update position
    slime.x += slime.vx;
    slime.y += slime.vy;

    // Ground collision
    if (slime.y + slime.radius > GROUND_Y) {
        slime.y = GROUND_Y - slime.radius;
        slime.vy = 0;
        slime.onGround = true;
    } else {
        slime.onGround = false;
    }

    // Wall collision
    if (slime.x - slime.radius < 0) {
        slime.x = slime.radius;
        slime.vx = 0;
    }
    if (slime.x + slime.radius > canvas.width) {
        slime.x = canvas.width - slime.radius;
        slime.vx = 0;
    }

    // Net collision (keep slimes on their side)
    if (slime === slime1 && slime.x + slime.radius > net.x) {
        slime.x = net.x - slime.radius;
        slime.vx = 0;
    }
    if (slime === slime2 && slime.x - slime.radius < net.x + net.width) {
        slime.x = net.x + net.width + slime.radius;
        slime.vx = 0;
    }
}

// Update ball physics
function updateBall() {
    // Apply gravity
    ball.vy += GRAVITY;

    // Update position
    ball.x += ball.vx;
    ball.y += ball.vy;

    // Ground collision
    if (ball.y + ball.radius > GROUND_Y) {
        ball.y = GROUND_Y - ball.radius;
        ball.vy *= -BOUNCE;
        ball.vx *= FRICTION;

        // Stop small bounces
        if (Math.abs(ball.vy) < 1) {
            ball.vy = 0;
        }
    }

    // Wall collision
    if (ball.x - ball.radius < 0 || ball.x + ball.radius > canvas.width) {
        if (ball.x - ball.radius < 0) {
            ball.x = ball.radius;
        } else {
            ball.x = canvas.width - ball.radius;
        }
        ball.vx *= -BOUNCE;
    }

    // Ceiling collision
    if (ball.y - ball.radius < 0) {
        ball.y = ball.radius;
        ball.vy *= -BOUNCE;
    }

    // Net collision
    if (ball.y + ball.radius > net.y) {
        if (ball.x + ball.radius > net.x && ball.x - ball.radius < net.x + net.width) {
            // Hit the top of the net
            if (ball.y - ball.radius < net.y && ball.vy > 0) {
                ball.y = net.y - ball.radius;
                ball.vy *= -BOUNCE;
            }
            // Hit the sides of the net
            else {
                if (ball.x < canvas.width / 2) {
                    ball.x = net.x - ball.radius;
                } else {
                    ball.x = net.x + net.width + ball.radius;
                }
                ball.vx *= -BOUNCE;
            }
        }
    }
}

// Collision detection between ball and slime
function checkBallSlimeCollision(slime) {
    const dx = ball.x - slime.x;
    const dy = ball.y - slime.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < ball.radius + slime.radius) {
        // Calculate collision angle
        const angle = Math.atan2(dy, dx);

        // Separate ball from slime
        const overlap = ball.radius + slime.radius - distance;
        ball.x += Math.cos(angle) * overlap;
        ball.y += Math.sin(angle) * overlap;

        // Calculate new velocity
        const speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
        const slimeSpeed = Math.sqrt(slime.vx * slime.vx + slime.vy * slime.vy);

        // Transfer momentum
        ball.vx = Math.cos(angle) * (speed + slimeSpeed * 0.5) * 1.2;
        ball.vy = Math.sin(angle) * (speed + slimeSpeed * 0.5) * 1.2;

        // Add slime's velocity contribution
        ball.vx += slime.vx * 0.3;
        ball.vy += slime.vy * 0.3;
    }
}

// Check for goals
function checkGoal() {
    if (ball.y + ball.radius >= GROUND_Y) {
        // Goal on left side (Player 2 scores)
        if (ball.x < canvas.width / 2) {
            scores[1]++;
            updateScore();
            resetRound(2);
        }
        // Goal on right side (Player 1 scores)
        else if (ball.x > canvas.width / 2) {
            scores[0]++;
            updateScore();
            resetRound(1);
        }
    }
}

// Reset round after goal
function resetRound(scorer) {
    if (scores[0] >= MAX_SCORE || scores[1] >= MAX_SCORE) {
        gameOver();
        return;
    }

    showMessage(scorer === 1 ? 'Player 1 Scores!' : 'Player 2 Scores!');

    setTimeout(() => {
        startGame();
    }, 1500);
}

// Game over
function gameOver() {
    gameState = 'gameOver';
    const winner = scores[0] >= MAX_SCORE ? 1 : 2;
    showMessage(`Player ${winner} Wins! Press SPACE to play again`);

    setTimeout(() => {
        scores = [0, 0];
        updateScore();
    }, 3000);
}

// Show message
function showMessage(text) {
    const messageEl = document.getElementById('gameMessage');
    messageEl.textContent = text;
    messageEl.style.display = 'block';

    if (!text.includes('SPACE')) {
        setTimeout(() => {
            messageEl.style.display = 'none';
        }, 1500);
    }
}

// Update score display
function updateScore() {
    document.getElementById('score1').textContent = scores[0];
    document.getElementById('score2').textContent = scores[1];
}

// Draw functions
function drawGround() {
    // Sky
    const skyGradient = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    skyGradient.addColorStop(0, '#87ceeb');
    skyGradient.addColorStop(1, '#98d8e8');
    ctx.fillStyle = skyGradient;
    ctx.fillRect(0, 0, canvas.width, GROUND_Y);

    // Ground
    const groundGradient = ctx.createLinearGradient(0, GROUND_Y, 0, canvas.height);
    groundGradient.addColorStop(0, '#7cb342');
    groundGradient.addColorStop(1, '#558b2f');
    ctx.fillStyle = groundGradient;
    ctx.fillRect(0, GROUND_Y, canvas.width, canvas.height - GROUND_Y);

    // Ground line
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.lineTo(canvas.width, GROUND_Y);
    ctx.stroke();

    // Center line
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, GROUND_Y);
    ctx.stroke();
    ctx.setLineDash([]);
}

function drawNet() {
    ctx.fillStyle = '#654321';
    ctx.fillRect(net.x, net.y, net.width, net.height);

    // Net pattern
    ctx.strokeStyle = '#8B4513';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
        const y = net.y + (i * net.height / 4);
        ctx.beginPath();
        ctx.moveTo(net.x, y);
        ctx.lineTo(net.x + net.width, y);
        ctx.stroke();
    }
}

function drawSlime(slime) {
    // Slime body
    ctx.fillStyle = slime.color;
    ctx.beginPath();
    ctx.arc(slime.x, slime.y, slime.radius, 0, Math.PI * 2);
    ctx.fill();

    // Slime shine
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.arc(slime.x - slime.radius * 0.3, slime.y - slime.radius * 0.3, slime.radius * 0.4, 0, Math.PI * 2);
    ctx.fill();

    // Slime outline
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(slime.x, slime.y, slime.radius, 0, Math.PI * 2);
    ctx.stroke();

    // Eyes
    const eyeOffset = slime.radius * 0.3;
    const eyeRadius = slime.radius * 0.15;

    // Left eye
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(slime.x - eyeOffset, slime.y - eyeOffset * 0.5, eyeRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(slime.x - eyeOffset, slime.y - eyeOffset * 0.5, eyeRadius * 0.5, 0, Math.PI * 2);
    ctx.fill();

    // Right eye
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(slime.x + eyeOffset, slime.y - eyeOffset * 0.5, eyeRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(slime.x + eyeOffset, slime.y - eyeOffset * 0.5, eyeRadius * 0.5, 0, Math.PI * 2);
    ctx.fill();
}

function drawBall() {
    // Ball body
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();

    // Ball shine
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.beginPath();
    ctx.arc(ball.x - ball.radius * 0.3, ball.y - ball.radius * 0.3, ball.radius * 0.4, 0, Math.PI * 2);
    ctx.fill();

    // Ball outline
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.stroke();
}

// Main game loop
function gameLoop() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background
    drawGround();
    drawNet();

    if (gameState === 'playing') {
        // Handle input
        handleInput();

        // Update physics
        updateSlime(slime1);
        updateSlime(slime2);
        updateBall();

        // Check collisions
        checkBallSlimeCollision(slime1);
        checkBallSlimeCollision(slime2);

        // Check for goals
        checkGoal();
    }

    // Draw game objects
    drawSlime(slime1);
    drawSlime(slime2);
    drawBall();

    requestAnimationFrame(gameLoop);
}

// Start the game loop
showMessage('Press SPACE to start!');
gameLoop();
