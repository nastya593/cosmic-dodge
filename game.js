const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('scoreValue');
const highScoreElement = document.getElementById('highScoreValue');
const livesElement = document.getElementById('livesValue');
const gameOverScreen = document.getElementById('gameOverScreen');
const finalScoreElement = document.getElementById('finalScore');
const finalHighScoreElement = document.getElementById('finalHighScore');
const restartButton = document.getElementById('restartButton');

const W = 900;
const H = 650;

let score = 0;
let lives = 3;
let highScore = localStorage.getItem('cosmicHighScore') || 0;
let gameRunning = true;
let paused = false;

highScoreElement.textContent = highScore;

const keys = {
    ArrowLeft: false, ArrowRight: false,
    KeyA: false, KeyD: false,
    Space: false
};

document.addEventListener('keydown', (e) => {
    if (keys.hasOwnProperty(e.code)) {
        keys[e.code] = true;
        e.preventDefault();
    }
    if (e.code === 'Space' && gameRunning) {
        paused = !paused;
        e.preventDefault();
    }
});

document.addEventListener('keyup', (e) => {
    if (keys.hasOwnProperty(e.code)) {
        keys[e.code] = false;
        e.preventDefault();
    }
});

restartButton.addEventListener('click', () => {
    gameRunning = true;
    paused = false;
    score = 0;
    lives = 3;
    enemies = [];
    meteors = [];
    bonuses = [];
    particles = [];
    damageEffects = [];
    enemySpawnCounter = 0;
    meteorSpawnCounter = 0;
    bonusSpawnCounter = 0;
    player.x = W / 2 - player.w / 2;
    player.invulnerable = false;
    player.invulnerableTimer = 0;
    scoreElement.textContent = score;
    livesElement.textContent = lives;
    gameOverScreen.classList.add('hidden');
});

const player = {
    x: W / 2 - 32,
    y: H - 90,
    w: 64,
    h: 64,
    speed: 7,
    invulnerable: false,
    invulnerableTimer: 0
};

const ENEMY_TYPES = [
    { image: 'enemyRed.png', size: 40, speed: 2.5, score: 10 },
    { image: 'enemyBlue.png', size: 35, speed: 3, score: 15 },
    { image: 'enemyGreen.png', size: 45, speed: 2, score: 20 },
    { image: 'enemyBlack.png', size: 38, speed: 3.5, score: 25 }
];

const METEOR_TYPES = [
    { image: 'meteorBrown_small.png', size: 30, speed: 3, score: 15 },
    { image: 'meteorBrown_big.png', size: 55, speed: 1.8, score: 30 },
    { image: 'meteorGrey_big.png', size: 55, speed: 2, score: 35 },
    { image: 'meteorBrown_small.png', size: 30, speed: 3.5, score: 20 }
];

const BONUS_TYPES = [
    { symbol: '⭐', color1: '#ffd700', color2: '#ffaa00', scoreBonus: 50, lifeBonus: 0 },
    { symbol: '💎', color1: '#44ddff', color2: '#2288aa', scoreBonus: 100, lifeBonus: 0 },
    { symbol: '❤️', color1: '#ff6688', color2: '#cc3355', scoreBonus: 0, lifeBonus: 1 }
];

let enemies = [];
let meteors = [];
let bonuses = [];
let particles = [];
let damageEffects = [];

let enemySpawnCounter = 0;
let meteorSpawnCounter = 0;
let bonusSpawnCounter = 0;
const ENEMY_SPAWN_DELAY = 55;
const METEOR_SPAWN_DELAY = 70;
const BONUS_SPAWN_DELAY = 140;

const imageCache = {};

function loadImage(name) {
    if (!imageCache[name]) {
        const img = new Image();
        img.src = 'assets/' + name;
        imageCache[name] = img;
    }
    return imageCache[name];
}

function spawnEnemy() {
    const type = ENEMY_TYPES[Math.floor(Math.random() * ENEMY_TYPES.length)];
    enemies.push({
        x: Math.random() * (W - type.size),
        y: -type.size,
        w: type.size,
        h: type.size,
        type: type
    });
}

function spawnMeteor() {
    const type = METEOR_TYPES[Math.floor(Math.random() * METEOR_TYPES.length)];
    meteors.push({
        x: Math.random() * (W - type.size),
        y: -type.size,
        w: type.size,
        h: type.size,
        type: type,
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 3
    });
}

function spawnBonus() {
    const type = BONUS_TYPES[Math.floor(Math.random() * BONUS_TYPES.length)];
    bonuses.push({
        x: Math.random() * (W - 30),
        y: -30,
        w: 30,
        h: 30,
        type: type
    });
}

function createDamageEffect(x, y) {
    const img = loadImage('damage.png');
    damageEffects.push({
        x: x,
        y: y,
        w: 80,
        h: 80,
        life: 1,
        alpha: 1
    });
}

function createParticles(x, y, color, count = 15) {
    for (let i = 0; i < count; i++) {
        particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 0.5) * 10 - 4,
            life: 1,
            color: color,
            size: Math.random() * 6 + 2
        });
    }
}

function updateParticles() {
    for (let i = 0; i < particles.length; i++) {
        particles[i].x += particles[i].vx;
        particles[i].y += particles[i].vy;
        particles[i].life -= 0.02;
        particles[i].vy += 0.15;
        if (particles[i].life <= 0) {
            particles.splice(i, 1);
            i--;
        }
    }
}

function updateDamageEffects() {
    for (let i = 0; i < damageEffects.length; i++) {
        damageEffects[i].life -= 0.03;
        damageEffects[i].alpha = damageEffects[i].life;
        if (damageEffects[i].life <= 0) {
            damageEffects.splice(i, 1);
            i--;
        }
    }
}

let stars = [];
for (let i = 0; i < 100; i++) {
    stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        size: Math.random() * 2 + 0.5,
        alpha: Math.random()
    });
}

let starTwinkle = 0;

function drawStars() {
    starTwinkle += 0.02;
    for (let star of stars) {
        const twinkle = 0.4 + Math.sin(starTwinkle + star.x * 0.02) * 0.6;
        ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha * twinkle})`;
        ctx.fillRect(star.x, star.y, star.size, star.size);
    }
}

function drawBackground() {
    const bgImage = loadImage('background.png');
    if (bgImage.complete && bgImage.naturalWidth > 0) {
        ctx.drawImage(bgImage, 0, 0, W, H);
    } else {
        const gradient = ctx.createLinearGradient(0, 0, 0, H);
        gradient.addColorStop(0, '#0a0a2e');
        gradient.addColorStop(1, '#1a1a3e');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, W, H);
    }
    drawStars();
}

function drawPlayer() {
    const img = loadImage('playerShip.png');
    
    if (player.invulnerable) {
        player.invulnerableTimer--;
        if (player.invulnerableTimer <= 0) {
            player.invulnerable = false;
        }
    }
    
    if (player.invulnerable && Math.floor(Date.now() / 100) % 2 === 0) {
        return;
    }
    
    if (img.complete && img.naturalWidth > 0) {
        ctx.save();
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#4CAF50';
        ctx.drawImage(img, player.x, player.y, player.w, player.h);
        ctx.restore();
    } else {
        ctx.save();
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#4CAF50';
        ctx.fillStyle = '#4CAF50';
        ctx.beginPath();
        ctx.moveTo(player.x + player.w / 2, player.y);
        ctx.lineTo(player.x + player.w - 8, player.y + player.h);
        ctx.lineTo(player.x + 8, player.y + player.h);
        ctx.fill();
        ctx.restore();
    }
}

function drawEnemy(enemy) {
    const img = loadImage(enemy.type.image);
    if (img.complete && img.naturalWidth > 0) {
        ctx.save();
        ctx.shadowBlur = 5;
        ctx.shadowColor = '#ff4444';
        ctx.drawImage(img, enemy.x, enemy.y, enemy.w, enemy.h);
        ctx.restore();
    } else {
        ctx.save();
        ctx.shadowBlur = 5;
        ctx.fillStyle = '#ff4444';
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const angle = (i * 72) * Math.PI / 180;
            const x = enemy.x + enemy.w / 2 + Math.cos(angle) * enemy.w / 2;
            const y = enemy.y + enemy.h / 2 + Math.sin(angle) * enemy.h / 2;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }
}

function drawMeteor(meteor) {
    const img = loadImage(meteor.type.image);
    meteor.rotation += meteor.rotSpeed;
    
    if (img.complete && img.naturalWidth > 0) {
        ctx.save();
        ctx.translate(meteor.x + meteor.w / 2, meteor.y + meteor.h / 2);
        ctx.rotate(meteor.rotation * Math.PI / 180);
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#ff6600';
        ctx.drawImage(img, -meteor.w / 2, -meteor.h / 2, meteor.w, meteor.h);
        ctx.restore();
    } else {
        ctx.save();
        ctx.translate(meteor.x + meteor.w / 2, meteor.y + meteor.h / 2);
        ctx.rotate(meteor.rotation * Math.PI / 180);
        ctx.shadowBlur = 8;
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        for (let i = 0; i < 7; i++) {
            const angle = (i * 51.4) * Math.PI / 180;
            const r = meteor.w / 2;
            const x = Math.cos(angle) * r;
            const y = Math.sin(angle) * r;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }
}

let bonusBob = 0;

function drawBonus(bonus) {
    ctx.save();
    const bobOffset = Math.sin(bonusBob + bonus.x) * 3;
    ctx.shadowBlur = 8;
    ctx.shadowColor = bonus.type.color1;
    
    const gradient = ctx.createLinearGradient(bonus.x, bonus.y + bobOffset, bonus.x + bonus.w, bonus.y + bonus.h + bobOffset);
    gradient.addColorStop(0, bonus.type.color1);
    gradient.addColorStop(1, bonus.type.color2);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.rect(bonus.x, bonus.y + bobOffset, bonus.w, bonus.h);
    ctx.fill();
    
    ctx.font = '22px Arial';
    ctx.fillStyle = 'white';
    ctx.shadowBlur = 3;
    ctx.fillText(bonus.type.symbol, bonus.x + 5, bonus.y + bobOffset + bonus.h - 6);
    
    ctx.restore();
}

function drawDamageEffects() {
    for (let effect of damageEffects) {
        const img = loadImage('damage.png');
        ctx.save();
        ctx.globalAlpha = effect.alpha;
        if (img.complete && img.naturalWidth > 0) {
            ctx.drawImage(img, effect.x - effect.w / 2, effect.y - effect.h / 2, effect.w, effect.h);
        } else {
            ctx.fillStyle = '#ff4444';
            ctx.beginPath();
            ctx.arc(effect.x, effect.y, effect.w / 2, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
}

function hurtPlayer() {
    if (player.invulnerable) return;
    
    createDamageEffect(player.x + player.w / 2, player.y + player.h / 2);
    createParticles(player.x + player.w / 2, player.y + player.h / 2, '#ff4444', 25);
    
    lives--;
    livesElement.textContent = lives;
    
    player.invulnerable = true;
    player.invulnerableTimer = 90;
    
    if (lives <= 0) {
        gameRunning = false;
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('cosmicHighScore', highScore);
        }
        finalScoreElement.textContent = score;
        finalHighScoreElement.textContent = highScore;
        gameOverScreen.classList.remove('hidden');
    }
}

function movePlayer() {
    if (!gameRunning || paused) return;
    let move = 0;
    if (keys.ArrowLeft || keys.KeyA) move = -1;
    if (keys.ArrowRight || keys.KeyD) move = 1;
    player.x += move * player.speed;
    if (player.x < 0) player.x = 0;
    if (player.x + player.w > W) player.x = W - player.w;
}

function moveEnemies() {
    for (let i = 0; i < enemies.length; i++) {
        enemies[i].y += enemies[i].type.speed;
        if (enemies[i].y > H) {
            enemies.splice(i, 1);
            i--;
        }
    }
}

function moveMeteors() {
    for (let i = 0; i < meteors.length; i++) {
        meteors[i].y += meteors[i].type.speed;
        if (meteors[i].y > H) {
            meteors.splice(i, 1);
            i--;
        }
    }
}

function moveBonuses() {
    for (let i = 0; i < bonuses.length; i++) {
        bonuses[i].y += 2;
        if (bonuses[i].y > H) {
            bonuses.splice(i, 1);
            i--;
        }
    }
}

function checkCollisions() {
    for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i];
        if (player.x < e.x + e.w && player.x + player.w > e.x &&
            player.y < e.y + e.h && player.y + player.h > e.y) {
            enemies.splice(i, 1);
            i--;
            hurtPlayer();
        }
    }
    
    for (let i = 0; i < meteors.length; i++) {
        const m = meteors[i];
        if (player.x < m.x + m.w && player.x + player.w > m.x &&
            player.y < m.y + m.h && player.y + player.h > m.y) {
            meteors.splice(i, 1);
            i--;
            hurtPlayer();
        }
    }
    
    for (let i = 0; i < bonuses.length; i++) {
        const b = bonuses[i];
        if (player.x < b.x + b.w && player.x + player.w > b.x &&
            player.y < b.y + b.h && player.y + player.h > b.y) {
            
            createParticles(b.x + b.w / 2, b.y + b.h / 2, b.type.color1, 12);
            score += b.type.scoreBonus;
            if (b.type.lifeBonus > 0) {
                lives += b.type.lifeBonus;
                livesElement.textContent = lives;
            }
            scoreElement.textContent = score;
            bonuses.splice(i, 1);
            i--;
        }
    }
}

function drawPause() {
    if (paused && gameRunning) {
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(0, 0, W, H);
        ctx.font = 'bold 48px monospace';
        ctx.fillStyle = '#ffd700';
        ctx.textAlign = 'center';
        ctx.fillText('ПАУЗА', W / 2, H / 2);
        ctx.font = '20px monospace';
        ctx.fillStyle = 'white';
        ctx.fillText('Нажми ПРОБЕЛ', W / 2, H / 2 + 60);
        ctx.textAlign = 'left';
    }
}

function draw() {
    drawBackground();
    
    for (let bonus of bonuses) drawBonus(bonus);
    for (let enemy of enemies) drawEnemy(enemy);
    for (let meteor of meteors) drawMeteor(meteor);
    drawDamageEffects();
    
    for (let p of particles) {
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    
    drawPlayer();
    drawPause();
    
    ctx.shadowBlur = 0;
}

function update() {
    if (!gameRunning || paused) return;
    
    movePlayer();
    moveEnemies();
    moveMeteors();
    moveBonuses();
    updateParticles();
    updateDamageEffects();
    checkCollisions();
    
    enemySpawnCounter++;
    if (enemySpawnCounter >= ENEMY_SPAWN_DELAY) {
        enemySpawnCounter = 0;
        spawnEnemy();
    }
    
    meteorSpawnCounter++;
    if (meteorSpawnCounter >= METEOR_SPAWN_DELAY) {
        meteorSpawnCounter = 0;
        spawnMeteor();
    }
    
    bonusSpawnCounter++;
    if (bonusSpawnCounter >= BONUS_SPAWN_DELAY) {
        bonusSpawnCounter = 0;
        spawnBonus();
    }
    
    bonusBob += 0.05;
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();
