// Game Base - Foundation for mini-games
// No external libraries

const GameBase = {
    // Language support
    lang: 'ru',
    texts: {
        ru: {
            title: 'Название игры',
            start: 'Начать',
            endTitle: 'Игра окончена',
            finalScore: 'Счёт: {score}',
            restart: 'Ещё раз',
            score: 'Счёт: {score}'
        },
        en: {
            title: 'Game Title',
            start: 'Start',
            endTitle: 'Game Over',
            finalScore: 'Score: {score}',
            restart: 'Play Again',
            score: 'Score: {score}'
        }
    },
    
    // Sound
    audioContext: null,
    soundEnabled: true,
    
    // Game state
    isRunning: false,
    score: 0,
    canvas: null,
    ctx: null,
    animationId: null,
    
    // Input
    keys: {},
    touchStart: null,
    
    // Player (simple moving object for demo)
    player: {
        x: 0,
        y: 0,
        size: 30,
        speed: 5
    },
    
    init() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.setupCanvas();
        this.setupEventListeners();
        this.setupLanguage();
        this.setupSound();
        this.updateTexts();
    },
    
    setupCanvas() {
        this.resizeCanvas = () => {
            const container = document.getElementById('game-container');
            this.canvas.width = Math.min(container.clientWidth - 40, 800);
            this.canvas.height = Math.min(container.clientHeight - 100, 600);
            this.player.x = this.canvas.width / 2;
            this.player.y = this.canvas.height / 2;
        };
        window.addEventListener('resize', this.resizeCanvas);
    },
    
    setupEventListeners() {
        // Start button
        document.getElementById('start-btn').addEventListener('click', () => this.start());
        
        // Restart button
        document.getElementById('restart-btn').addEventListener('click', () => this.start());
        
        // Keyboard
        document.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            if (e.key === ' ' && !this.isRunning) {
                this.start();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });
        
        // Touch controls
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const rect = this.canvas.getBoundingClientRect();
            this.touchStart = {
                x: touch.clientX - rect.left,
                y: touch.clientY - rect.top
            };
        });
        
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (!this.touchStart) return;
            
            const touch = e.touches[0];
            const rect = this.canvas.getBoundingClientRect();
            const touchX = touch.clientX - rect.left;
            const touchY = touch.clientY - rect.top;
            
            // Move player towards touch
            const dx = touchX - this.player.x;
            const dy = touchY - this.player.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist > 5) {
                this.player.x += (dx / dist) * this.player.speed;
                this.player.y += (dy / dist) * this.player.speed;
            }
            
            this.touchStart = { x: touchX, y: touchY };
        });
        
        this.canvas.addEventListener('touchend', () => {
            this.touchStart = null;
        });
        
        // Mouse controls for desktop
        this.canvas.addEventListener('mousedown', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.touchStart = {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top
            };
        });
        
        this.canvas.addEventListener('mousemove', (e) => {
            if (!this.touchStart) return;
            
            const rect = this.canvas.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            
            const dx = mouseX - this.player.x;
            const dy = mouseY - this.player.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist > 5) {
                this.player.x += (dx / dist) * this.player.speed;
                this.player.y += (dy / dist) * this.player.speed;
            }
        });
        
        this.canvas.addEventListener('mouseup', () => {
            this.touchStart = null;
        });
    },
    
    setupLanguage() {
        const ruBtn = document.getElementById('lang-ru');
        const enBtn = document.getElementById('lang-en');
        
        ruBtn.addEventListener('click', () => {
            this.lang = 'ru';
            ruBtn.classList.add('active');
            enBtn.classList.remove('active');
            this.updateTexts();
        });
        
        enBtn.addEventListener('click', () => {
            this.lang = 'en';
            enBtn.classList.add('active');
            ruBtn.classList.remove('active');
            this.updateTexts();
        });
    },
    
    setupSound() {
        // Initialize audio context on first user interaction
        const initAudio = () => {
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }
        };
        
        document.addEventListener('click', initAudio, { once: true });
        document.addEventListener('touchstart', initAudio, { once: true });
        
        // Sound toggle
        const soundBtn = document.getElementById('sound-toggle');
        soundBtn.addEventListener('click', () => {
            this.soundEnabled = !this.soundEnabled;
            soundBtn.textContent = this.soundEnabled ? '🔊' : '🔇';
            soundBtn.classList.toggle('muted', !this.soundEnabled);
        });
    },
    
    playSound(frequency = 440, duration = 0.1, type = 'sine') {
        if (!this.soundEnabled || !this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.value = frequency;
        oscillator.type = type;
        
        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    },
    
    updateTexts() {
        const t = this.texts[this.lang];
        
        document.getElementById('title').textContent = t.title;
        document.getElementById('start-btn').textContent = t.start;
        document.getElementById('end-title').textContent = t.endTitle;
        document.getElementById('restart-btn').textContent = t.restart;
        
        this.updateScore();
    },
    
    updateScore() {
        const t = this.texts[this.lang];
        const scoreText = t.score.replace('{score}', this.score);
        
        document.getElementById('score').textContent = scoreText;
        document.getElementById('final-score').textContent = 
            t.finalScore.replace('{score}', this.score);
    },
    
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(screenId).classList.add('active');
    },
    
    start() {
        this.isRunning = true;
        this.score = 0;
        this.startTime = Date.now();
        this.updateScore();
        
        // Show game screen first, then resize canvas
        this.showScreen('game-screen');
        this.resizeCanvas();
        this.player.x = this.canvas.width / 2;
        this.player.y = this.canvas.height / 2;
        
        this.playSound(440, 0.1, 'sine');
        this.gameLoop();
    },
    
    gameLoop() {
        if (!this.isRunning) return;
        
        this.update();
        this.render();
        
        this.animationId = requestAnimationFrame(() => this.gameLoop());
    },
    
    update() {
        // Keyboard movement
        if (this.keys['ArrowUp'] || this.keys['w'] || this.keys['ц']) {
            this.player.y = Math.max(this.player.size / 2, this.player.y - this.player.speed);
        }
        if (this.keys['ArrowDown'] || this.keys['s'] || this.keys['ы']) {
            this.player.y = Math.min(this.canvas.height - this.player.size / 2, this.player.y + this.player.speed);
        }
        if (this.keys['ArrowLeft'] || this.keys['a'] || this.keys['ф']) {
            this.player.x = Math.max(this.player.size / 2, this.player.x - this.player.speed);
        }
        if (this.keys['ArrowRight'] || this.keys['d'] || this.keys['в']) {
            this.player.x = Math.min(this.canvas.width - this.player.size / 2, this.player.x + this.player.speed);
        }
        
        // Increase score over time (every 200ms)
        const elapsed = Date.now() - this.startTime;
        const expectedScore = Math.floor(elapsed / 200);
        if (expectedScore > this.score) {
            this.score = expectedScore;
            this.updateScore();
            this.playSound(880, 0.05, 'sine');
        }
        
        // End game after 10 seconds (demo)
        if (Date.now() - this.startTime > 10000) {
            this.end();
        }
    },
    
    render() {
        // Clear canvas
        this.ctx.fillStyle = '#16213e';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw player (simple circle)
        this.ctx.fillStyle = '#6c5ce7';
        this.ctx.beginPath();
        this.ctx.arc(this.player.x, this.player.y, this.player.size / 2, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Draw border
        this.ctx.strokeStyle = '#4a4a6a';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(0, 0, this.canvas.width, this.canvas.height);
    },
    
    end() {
        this.isRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        this.updateScore();
        this.showScreen('end-screen');
        this.playSound(330, 0.3, 'triangle');
    }
};

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => GameBase.init());
} else {
    GameBase.init();
}