// Crawfish Crossin' Game - Main Application Logic
class CrawfishCrossin {
    constructor() {
        this.currentScreen = 'loading-screen';
        this.gameState = 'menu';
        this.score = 0;
        this.gameCanvas = null;
        this.ctx = null;
        this.gameLoop = null;
        
        // Player data from provided JSON
        this.playerData = {
            loyalty_points: 85,
            daily_plays: 2,
            max_daily_plays: 5,
            current_streak: 1,
            high_score: 34,
            total_games: 12,
            owned_skins: ['default'],
            achievements_unlocked: [1]
        };

        // Game mechanics
        this.player = {
            x: 175, // Center of 375px wide canvas
            y: 550, // Near bottom
            size: 20,
            color: '#FF4500',
            direction: 'up',
            isMoving: false,
            animationFrame: 0
        };

        this.terrain = [];
        this.obstacles = [];
        this.gameSpeed = 1;
        this.cameraY = 0;
        this.terrainTypes = [
            { type: 'bayou', obstacles: ['log', 'gator'], background: '#2F5233', difficulty: 2 },
            { type: 'field', obstacles: ['mud'], background: '#8B4513', difficulty: 1 },
            { type: 'gravel_road', obstacles: ['car', 'truck'], background: '#696969', difficulty: 3 },
            { type: 'paved_road', obstacles: ['fast_car', 'semi'], background: '#2F2F2F', difficulty: 4 }
        ];

        // Game settings
        this.settings = {
            music_enabled: true,
            sound_effects: true,
            haptic_feedback: true,
            controls: 'tap'
        };

        // Rewards data
        this.rewards = [
            {id: 1, name: "Appetizer Discount", cost: 50, description: "10% off any appetizer"},
            {id: 2, name: "Priority Seating", cost: 100, description: "Skip the wait line"},
            {id: 3, name: "Mardi Gras Clawd Skin", cost: 75, description: "Purple, gold & green costume"},
            {id: 4, name: "Boil Master Skin", cost: 90, description: "Chef hat and apron"},
            {id: 5, name: "Free Crawfish Pound", cost: 200, description: "1 lb boiled crawfish"}
        ];

        // Initialize game
        this.init();
    }

    init() {
        this.loadPlayerData();
        this.updateUI();
        this.startLoadingSequence();
        
        // Setup event listeners after a short delay to ensure DOM is ready
        setTimeout(() => {
            this.setupEventListeners();
        }, 100);
    }

    startLoadingSequence() {
        // Simulate loading time
        setTimeout(() => {
            this.showScreen('main-menu');
        }, 3000);
    }

    setupEventListeners() {
        console.log('Setting up event listeners...');
        
        // Screen navigation buttons
        const playBtn = document.getElementById('play-btn');
        const rewardsBtn = document.getElementById('rewards-btn');
        const leaderboardBtn = document.getElementById('leaderboard-btn');
        const achievementsBtn = document.getElementById('achievements-btn');
        const settingsBtn = document.getElementById('settings-btn');

        if (playBtn) {
            playBtn.addEventListener('click', (e) => {
                console.log('Play button clicked');
                e.preventDefault();
                this.startGame();
            });
        }

        if (rewardsBtn) {
            rewardsBtn.addEventListener('click', (e) => {
                console.log('Rewards button clicked');
                e.preventDefault();
                this.showScreen('rewards-screen');
            });
        }

        if (leaderboardBtn) {
            leaderboardBtn.addEventListener('click', (e) => {
                console.log('Leaderboard button clicked');
                e.preventDefault();
                this.showScreen('leaderboard-screen');
            });
        }

        if (achievementsBtn) {
            achievementsBtn.addEventListener('click', (e) => {
                console.log('Achievements button clicked');
                e.preventDefault();
                this.showScreen('achievements-screen');
            });
        }

        if (settingsBtn) {
            settingsBtn.addEventListener('click', (e) => {
                console.log('Settings button clicked');
                e.preventDefault();
                this.showScreen('settings-screen');
            });
        }

        // Back buttons
        const rewardsBackBtn = document.getElementById('rewards-back-btn');
        const leaderboardBackBtn = document.getElementById('leaderboard-back-btn');
        const achievementsBackBtn = document.getElementById('achievements-back-btn');
        const settingsBackBtn = document.getElementById('settings-back-btn');

        if (rewardsBackBtn) {
            rewardsBackBtn.addEventListener('click', (e) => {
                console.log('Rewards back button clicked');
                e.preventDefault();
                this.showScreen('main-menu');
            });
        }

        if (leaderboardBackBtn) {
            leaderboardBackBtn.addEventListener('click', (e) => {
                console.log('Leaderboard back button clicked');
                e.preventDefault();
                this.showScreen('main-menu');
            });
        }

        if (achievementsBackBtn) {
            achievementsBackBtn.addEventListener('click', (e) => {
                console.log('Achievements back button clicked');
                e.preventDefault();
                this.showScreen('main-menu');
            });
        }

        if (settingsBackBtn) {
            settingsBackBtn.addEventListener('click', (e) => {
                console.log('Settings back button clicked');
                e.preventDefault();
                this.showScreen('main-menu');
            });
        }

        // Game over buttons
        const playAgainBtn = document.getElementById('play-again-btn');
        const homeBtn = document.getElementById('home-btn');

        if (playAgainBtn) {
            playAgainBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.startGame();
            });
        }

        if (homeBtn) {
            homeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showScreen('main-menu');
            });
        }

        // Game controls
        const pauseBtn = document.getElementById('pause-btn');
        if (pauseBtn) {
            pauseBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.pauseGame();
            });
        }

        // Settings toggles
        const musicToggle = document.getElementById('music-toggle');
        const sfxToggle = document.getElementById('sfx-toggle');
        const hapticToggle = document.getElementById('haptic-toggle');
        const controlsSelect = document.getElementById('controls-select');

        if (musicToggle) {
            musicToggle.addEventListener('change', (e) => {
                this.settings.music_enabled = e.target.checked;
                this.playSound('toggle');
                this.savePlayerData();
            });
        }

        if (sfxToggle) {
            sfxToggle.addEventListener('change', (e) => {
                this.settings.sound_effects = e.target.checked;
                this.savePlayerData();
            });
        }

        if (hapticToggle) {
            hapticToggle.addEventListener('change', (e) => {
                this.settings.haptic_feedback = e.target.checked;
                this.savePlayerData();
            });
        }

        if (controlsSelect) {
            controlsSelect.addEventListener('change', (e) => {
                this.settings.controls = e.target.value;
                this.playSound('select');
                this.savePlayerData();
            });
        }

        // Receipt scanning
        const receiptScanBtn = document.getElementById('receipt-scan-btn');
        const receiptCloseBtn = document.getElementById('receipt-close-btn');
        const receiptSimulateBtn = document.getElementById('receipt-simulate-btn');

        if (receiptScanBtn) {
            receiptScanBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showReceiptScanner();
            });
        }

        if (receiptCloseBtn) {
            receiptCloseBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.hideReceiptScanner();
            });
        }

        if (receiptSimulateBtn) {
            receiptSimulateBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.simulateReceiptScan();
            });
        }

        // Reward purchases - Use event delegation
        document.addEventListener('click', (e) => {
            if (e.target.matches('.reward-item button')) {
                e.preventDefault();
                this.purchaseReward(e);
            }
        });

        // Daily bonus notification click
        const dailyBonus = document.getElementById('daily-bonus');
        if (dailyBonus) {
            dailyBonus.addEventListener('click', (e) => {
                e.preventDefault();
                this.showScreen('rewards-screen');
            });
        }

        // Touch/click controls for game
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        // Modal overlay clicks
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-overlay')) {
                this.hideReceiptScanner();
            }
        });

        // Prevent context menu on long press
        document.addEventListener('contextmenu', (e) => e.preventDefault());

        console.log('Event listeners setup complete');
    }

    showScreen(screenId) {
        console.log(`Showing screen: ${screenId}`);
        
        // Hide all screens
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });

        // Show target screen
        const targetScreen = document.getElementById(screenId);
        if (targetScreen) {
            targetScreen.classList.add('active');
            this.currentScreen = screenId;

            // Initialize screen-specific logic
            if (screenId === 'game-screen') {
                setTimeout(() => this.initializeGame(), 100);
            }

            this.playSound('screen_transition');
        } else {
            console.error(`Screen not found: ${screenId}`);
        }
    }

    startGame() {
        if (this.playerData.daily_plays >= this.playerData.max_daily_plays) {
            this.showNotification('Daily play limit reached! Come back tomorrow or scan a receipt for bonus plays.');
            return;
        }

        console.log('Starting game...');
        this.showScreen('game-screen');
        this.gameState = 'playing';
        this.score = 0;
        this.resetPlayer();
        this.generateInitialTerrain();
        
        setTimeout(() => {
            this.startGameLoop();
            this.setupGameControls();
        }, 200);
        
        this.playSound('game_start');
    }

    initializeGame() {
        console.log('Initializing game...');
        this.gameCanvas = document.getElementById('game-canvas');
        if (!this.gameCanvas) {
            console.error('Game canvas not found');
            return;
        }
        
        this.ctx = this.gameCanvas.getContext('2d');
        
        // Set up game canvas
        this.gameCanvas.width = 375;
        this.gameCanvas.height = 600;
        
        // Initial render
        this.renderGame();
    }

    setupGameControls() {
        if (!this.gameCanvas) return;

        // Remove existing listeners
        this.gameCanvas.removeEventListener('click', this.gameClickHandler);
        this.gameCanvas.removeEventListener('touchstart', this.gameTouchHandler);

        // Create bound handlers
        this.gameClickHandler = (e) => this.handleGameClick(e);
        this.gameTouchHandler = (e) => this.handleGameTouch(e);

        // Add new listeners
        this.gameCanvas.addEventListener('click', this.gameClickHandler);
        this.gameCanvas.addEventListener('touchstart', this.gameTouchHandler);
    }

    handleGameClick(e) {
        if (this.gameState === 'playing') {
            e.preventDefault();
            this.movePlayer('up');
        }
    }

    handleGameTouch(e) {
        if (this.gameState === 'playing') {
            e.preventDefault();
            
            if (this.settings.controls === 'swipe') {
                // Add swipe detection logic here
                this.handleSwipeStart(e);
            } else {
                this.movePlayer('up');
            }
        }
    }

    resetPlayer() {
        this.player = {
            x: 175,
            y: 550,
            size: 20,
            color: '#FF4500',
            direction: 'up',
            isMoving: false,
            animationFrame: 0,
            idleTime: 0
        };
        this.cameraY = 0;
        this.gameSpeed = 1;
    }

    generateInitialTerrain() {
        this.terrain = [];
        this.obstacles = [];

        // Generate starting safe zone
        for (let i = 0; i < 3; i++) {
            this.terrain.push({
                y: 580 - (i * 40),
                type: 'safe',
                background: '#90EE90',
                obstacles: []
            });
        }

        // Generate gameplay terrain
        for (let i = 3; i < 20; i++) {
            this.generateTerrainRow(580 - (i * 40));
        }
    }

    generateTerrainRow(y) {
        const terrainType = this.terrainTypes[Math.floor(Math.random() * this.terrainTypes.length)];
        const row = {
            y: y,
            type: terrainType.type,
            background: terrainType.background,
            obstacles: []
        };

        // Generate obstacles for this row
        if (terrainType.type === 'bayou') {
            this.generateBayouObstacles(row);
        } else if (terrainType.type === 'field') {
            this.generateFieldObstacles(row);
        } else if (terrainType.type.includes('road')) {
            this.generateRoadObstacles(row, terrainType.difficulty);
        }

        this.terrain.push(row);
    }

    generateBayouObstacles(row) {
        // Floating logs (safe platforms)
        for (let i = 0; i < Math.random() * 3 + 1; i++) {
            row.obstacles.push({
                x: Math.random() * 300 + 25,
                y: row.y,
                width: 60 + Math.random() * 40,
                height: 20,
                type: 'log',
                safe: true,
                speed: (Math.random() - 0.5) * 2
            });
        }

        // Alligators (deadly)
        if (Math.random() > 0.7) {
            row.obstacles.push({
                x: Math.random() * 300 + 25,
                y: row.y,
                width: 40,
                height: 15,
                type: 'gator',
                safe: false,
                speed: (Math.random() - 0.5) * 1.5
            });
        }
    }

    generateFieldObstacles(row) {
        // Mud patches (slow player)
        for (let i = 0; i < Math.random() * 2 + 1; i++) {
            row.obstacles.push({
                x: Math.random() * 200 + 50,
                y: row.y,
                width: 50 + Math.random() * 30,
                height: 40,
                type: 'mud',
                safe: true,
                speed: 0,
                effect: 'slow'
            });
        }
    }

    generateRoadObstacles(row, difficulty) {
        // Cars and trucks
        const vehicleCount = Math.floor(Math.random() * difficulty) + 1;
        for (let i = 0; i < vehicleCount; i++) {
            const vehicleTypes = difficulty >= 3 ? ['car', 'truck', 'fast_car'] : ['car', 'truck'];
            const vehicleType = vehicleTypes[Math.floor(Math.random() * vehicleTypes.length)];
            
            row.obstacles.push({
                x: Math.random() * 400 - 50, // Start off-screen
                y: row.y,
                width: vehicleType === 'truck' ? 60 : 40,
                height: 20,
                type: vehicleType,
                safe: false,
                speed: (Math.random() > 0.5 ? 1 : -1) * (2 + difficulty + Math.random() * 2)
            });
        }
    }

    startGameLoop() {
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
        }
        
        this.gameLoop = setInterval(() => {
            this.updateGame();
            this.renderGame();
        }, 1000 / 60); // 60 FPS
    }

    updateGame() {
        if (this.gameState !== 'playing') return;

        // Update player animation
        this.player.animationFrame += 0.1;

        // Update camera position
        if (this.player.y < 300) {
            this.cameraY = 300 - this.player.y;
        }

        // Generate new terrain as player progresses
        const topTerrain = this.terrain[this.terrain.length - 1];
        if (topTerrain && topTerrain.y > this.player.y - this.cameraY - 300) {
            this.generateTerrainRow(topTerrain.y - 40);
        }

        // Update obstacles
        this.terrain.forEach(row => {
            row.obstacles.forEach(obstacle => {
                if (obstacle.speed) {
                    obstacle.x += obstacle.speed;
                    
                    // Wrap vehicles around screen
                    if (obstacle.x > 400) obstacle.x = -obstacle.width;
                    if (obstacle.x < -obstacle.width) obstacle.x = 400;
                }
            });
        });

        // Check collisions
        this.checkCollisions();

        // Eagle timer (inspired by Crossy Road)
        this.updateEagleTimer();

        // Update UI
        document.getElementById('current-score').textContent = this.score;
    }

    checkCollisions() {
        const currentRow = this.getCurrentTerrain();
        if (!currentRow) return;

        let playerSafe = currentRow.type !== 'bayou'; // Safe by default except in bayou

        currentRow.obstacles.forEach(obstacle => {
            if (this.isColliding(this.player, obstacle)) {
                if (obstacle.safe) {
                    if (obstacle.effect === 'slow') {
                        // Player is in mud, slow movement
                        this.player.mudEffect = true;
                    } else if (obstacle.type === 'log') {
                        // Player is on a floating log, move with it
                        this.player.x += obstacle.speed;
                        playerSafe = true;
                    }
                } else {
                    // Collision with deadly obstacle
                    this.gameOver('collision');
                    return;
                }
            }
        });

        // Check if player fell in water (bayou without log)
        if (currentRow.type === 'bayou' && !playerSafe) {
            this.gameOver('drowned');
            return;
        }

        // Keep player in bounds
        this.player.x = Math.max(10, Math.min(365, this.player.x));
    }

    getCurrentTerrain() {
        return this.terrain.find(row => 
            Math.abs(row.y - this.player.y) < 20
        );
    }

    isColliding(obj1, obj2) {
        return obj1.x < obj2.x + obj2.width &&
               obj1.x + obj1.size > obj2.x &&
               obj1.y < obj2.y + obj2.height &&
               obj1.y + obj1.size > obj2.y;
    }

    updateEagleTimer() {
        // Simplified eagle timer - if player doesn't move for too long
        if (!this.player.isMoving) {
            this.player.idleTime = (this.player.idleTime || 0) + 1;
            if (this.player.idleTime > 300) { // 5 seconds at 60fps
                this.gameOver('eagle');
            }
        } else {
            this.player.idleTime = 0;
        }
    }

    renderGame() {
        if (!this.ctx) return;

        // Clear canvas
        this.ctx.clearRect(0, 0, 375, 600);

        // Draw sky gradient
        const gradient = this.ctx.createLinearGradient(0, 0, 0, 600);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(1, '#2F5233');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, 375, 600);

        // Draw terrain
        this.terrain.forEach(row => {
            this.drawTerrainRow(row);
        });

        // Draw player (Clawd)
        this.drawPlayer();

        // Draw UI elements
        this.drawGameUI();
    }

    drawTerrainRow(row) {
        const screenY = row.y + this.cameraY;
        if (screenY < -50 || screenY > 650) return; // Culling

        // Draw terrain background
        this.ctx.fillStyle = row.background;
        this.ctx.fillRect(0, screenY, 375, 40);

        // Draw terrain pattern
        if (row.type === 'bayou') {
            this.drawBayouPattern(screenY);
        } else if (row.type.includes('road')) {
            this.drawRoadPattern(screenY, row.type);
        }

        // Draw obstacles
        row.obstacles.forEach(obstacle => {
            this.drawObstacle(obstacle, screenY);
        });
    }

    drawBayouPattern(y) {
        // Draw water effects
        this.ctx.fillStyle = 'rgba(64, 164, 223, 0.3)';
        for (let i = 0; i < 375; i += 20) {
            this.ctx.fillRect(i, y + 10, 10, 20);
        }
    }

    drawRoadPattern(y, roadType) {
        // Draw road markings
        this.ctx.strokeStyle = '#FFFF00';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([10, 10]);
        this.ctx.beginPath();
        this.ctx.moveTo(0, y + 20);
        this.ctx.lineTo(375, y + 20);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }

    drawObstacle(obstacle, rowY) {
        const y = rowY + (40 - obstacle.height) / 2;

        this.ctx.fillStyle = this.getObstacleColor(obstacle.type);
        this.ctx.fillRect(obstacle.x, y, obstacle.width, obstacle.height);

        // Add obstacle details
        if (obstacle.type === 'gator') {
            // Alligator eyes
            this.ctx.fillStyle = '#FF0000';
            this.ctx.fillRect(obstacle.x + 5, y + 3, 3, 3);
            this.ctx.fillRect(obstacle.x + obstacle.width - 8, y + 3, 3, 3);
        } else if (obstacle.type === 'log') {
            // Log texture
            this.ctx.strokeStyle = '#654321';
            this.ctx.lineWidth = 2;
            for (let i = 0; i < 3; i++) {
                this.ctx.beginPath();
                this.ctx.moveTo(obstacle.x, y + i * 6 + 5);
                this.ctx.lineTo(obstacle.x + obstacle.width, y + i * 6 + 5);
                this.ctx.stroke();
            }
        } else if (obstacle.type.includes('car') || obstacle.type.includes('truck')) {
            // Vehicle windows
            this.ctx.fillStyle = '#87CEEB';
            this.ctx.fillRect(obstacle.x + 8, y + 4, obstacle.width - 16, 8);
        }
    }

    getObstacleColor(type) {
        const colors = {
            'gator': '#228B22',
            'log': '#8B4513',
            'mud': '#A0522D',
            'car': '#FF0000',
            'fast_car': '#FF69B4',
            'truck': '#4169E1',
            'semi': '#2F2F2F'
        };
        return colors[type] || '#888888';
    }

    drawPlayer() {
        const screenY = this.player.y + this.cameraY;
        
        // Draw Clawd the Crawfish
        this.ctx.save();
        this.ctx.translate(this.player.x + this.player.size/2, screenY + this.player.size/2);
        
        // Wiggle animation
        const wiggle = Math.sin(this.player.animationFrame) * 2;
        this.ctx.rotate(wiggle * Math.PI / 180);

        // Body
        this.ctx.fillStyle = this.player.color;
        this.ctx.fillRect(-this.player.size/2, -this.player.size/2, this.player.size, this.player.size);

        // Eyes
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.fillRect(-6, -8, 4, 4);
        this.ctx.fillRect(2, -8, 4, 4);
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(-5, -7, 2, 2);
        this.ctx.fillRect(3, -7, 2, 2);

        // Claws
        this.ctx.fillStyle = '#DC143C';
        this.ctx.fillRect(-10, -2, 6, 3);
        this.ctx.fillRect(this.player.size/2 + 2, -2, 6, 3);

        // Tail
        this.ctx.fillStyle = this.player.color;
        this.ctx.fillRect(-this.player.size/4, this.player.size/2, this.player.size/2, 8);

        this.ctx.restore();
    }

    drawGameUI() {
        // Score progress indicator
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        this.ctx.fillRect(10, 10, 355, 4);
        this.ctx.fillStyle = '#32CD32';
        this.ctx.fillRect(10, 10, Math.min(355, this.score * 3), 4);
    }

    handleKeyPress(e) {
        if (this.gameState !== 'playing') return;

        switch(e.code) {
            case 'ArrowUp':
            case 'KeyW':
            case 'Space':
                e.preventDefault();
                this.movePlayer('up');
                break;
            case 'ArrowLeft':
            case 'KeyA':
                e.preventDefault();
                this.movePlayer('left');
                break;
            case 'ArrowRight':
            case 'KeyD':
                e.preventDefault();
                this.movePlayer('right');
                break;
            case 'ArrowDown':
            case 'KeyS':
                e.preventDefault();
                this.movePlayer('down');
                break;
        }
    }

    movePlayer(direction) {
        if (this.gameState !== 'playing') return;

        const moveDistance = this.player.mudEffect ? 10 : 20; // Slower in mud
        this.player.isMoving = true;
        this.player.mudEffect = false; // Reset mud effect

        switch(direction) {
            case 'up':
                this.player.y -= 40;
                this.score++;
                break;
            case 'down':
                this.player.y += 20;
                break;
            case 'left':
                this.player.x -= moveDistance;
                break;
            case 'right':
                this.player.x += moveDistance;
                break;
        }

        // Haptic feedback
        if (this.settings.haptic_feedback && navigator.vibrate) {
            navigator.vibrate(50);
        }

        // Sound effect
        this.playSound('move');

        // Reset moving flag after animation
        setTimeout(() => {
            this.player.isMoving = false;
        }, 200);
    }

    gameOver(reason) {
        console.log(`Game over: ${reason}`);
        this.gameState = 'game_over';
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
            this.gameLoop = null;
        }

        // Update player stats
        this.playerData.total_games++;
        this.playerData.daily_plays++;
        
        if (this.score > this.playerData.high_score) {
            this.playerData.high_score = this.score;
            this.showNotification('New High Score! 🎉');
        }

        // Award loyalty points
        const pointsEarned = Math.min(5, Math.floor(this.score / 5) + 1);
        this.playerData.loyalty_points += pointsEarned;

        // Check for achievements
        this.checkAchievements();

        // Update UI and show game over
        this.updateGameOverScreen(pointsEarned);
        this.savePlayerData();
        this.playSound('game_over');

        setTimeout(() => {
            this.showScreen('game-over');
        }, 1000);
    }

    updateGameOverScreen(pointsEarned) {
        document.getElementById('final-score-value').textContent = this.score;
        document.getElementById('points-earned').textContent = `+${pointsEarned}`;
        document.getElementById('best-score').textContent = this.playerData.high_score;

        // Update character reaction based on performance
        const reaction = document.querySelector('.clawd-reaction');
        if (this.score > this.playerData.high_score / 2) {
            document.getElementById('game-over-title').textContent = 'Great Job!';
            if (reaction) reaction.style.animation = 'bounce 1s infinite';
        } else {
            document.getElementById('game-over-title').textContent = 'Try Again!';
            if (reaction) reaction.style.animation = 'sad-wiggle 2s infinite';
        }
    }

    checkAchievements() {
        const achievements = [
            { id: 1, condition: () => this.playerData.total_games >= 1, name: "First Steps" },
            { id: 2, condition: () => this.score >= 50, name: "Speed Demon" },
            { id: 3, condition: () => this.playerData.current_streak >= 3, name: "Loyalty Master" }
        ];

        achievements.forEach(achievement => {
            if (!this.playerData.achievements_unlocked.includes(achievement.id) && 
                achievement.condition()) {
                this.unlockAchievement(achievement);
            }
        });
    }

    unlockAchievement(achievement) {
        this.playerData.achievements_unlocked.push(achievement.id);
        this.showNotification(`🏅 Achievement Unlocked: ${achievement.name}!`);
        this.playSound('achievement');
    }

    pauseGame() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
            if (this.gameLoop) {
                clearInterval(this.gameLoop);
                this.gameLoop = null;
            }
            this.showNotification('Game Paused');
        } else if (this.gameState === 'paused') {
            this.gameState = 'playing';
            this.startGameLoop();
        }
    }

    purchaseReward(e) {
        const rewardItem = e.target.closest('.reward-item');
        if (!rewardItem) return;
        
        const cost = parseInt(rewardItem.dataset.cost);
        const rewardId = parseInt(rewardItem.dataset.id);

        console.log(`Attempting to purchase reward ${rewardId} for ${cost} points`);

        if (this.playerData.loyalty_points >= cost) {
            this.playerData.loyalty_points -= cost;
            this.showNotification('🎉 Reward purchased successfully!');
            this.playSound('purchase');
            this.updateUI();
            this.savePlayerData();
            
            // Disable button
            e.target.textContent = 'Purchased';
            e.target.disabled = true;
        } else {
            this.showNotification('❌ Not enough loyalty points!');
            this.playSound('error');
        }
    }

    showReceiptScanner() {
        const modal = document.getElementById('receipt-modal');
        if (modal) {
            modal.classList.remove('hidden');
        }
    }

    hideReceiptScanner() {
        const modal = document.getElementById('receipt-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    }

    simulateReceiptScan() {
        // Simulate successful receipt scan
        const bonusPlays = 2;
        this.playerData.max_daily_plays += bonusPlays;
        this.showNotification(`📱 Receipt verified! +${bonusPlays} bonus plays awarded!`);
        this.hideReceiptScanner();
        this.updateUI();
        this.playSound('bonus');
    }

    showNotification(message) {
        const toast = document.getElementById('notification-toast');
        const messageElement = toast.querySelector('.toast-message');
        
        if (messageElement && toast) {
            messageElement.textContent = message;
            toast.classList.remove('hidden');
            toast.classList.add('show');

            setTimeout(() => {
                toast.classList.remove('show');
                setTimeout(() => {
                    toast.classList.add('hidden');
                }, 300);
            }, 3000);
        }

        // Also log to console for debugging
        console.log(`Notification: ${message}`);
    }

    playSound(soundType) {
        if (!this.settings.sound_effects) return;

        // Simulate sound effects with console logs and optional audio API
        console.log(`🔊 Playing sound: ${soundType}`);
        
        // Create simple beep sounds using Web Audio API
        try {
            if (window.AudioContext || window.webkitAudioContext) {
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();

                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);

                // Different frequencies for different sounds
                const frequencies = {
                    'move': 800,
                    'game_start': 400,
                    'game_over': 200,
                    'achievement': 1000,
                    'purchase': 600,
                    'bonus': 1200,
                    'error': 150,
                    'toggle': 500,
                    'select': 700,
                    'screen_transition': 350
                };

                oscillator.frequency.setValueAtTime(frequencies[soundType] || 400, audioContext.currentTime);
                oscillator.type = 'sine';

                gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.1);
            }
        } catch (e) {
            console.log('Audio playback not available');
        }
    }

    updateUI() {
        // Update loyalty points display
        const elements = [
            'loyalty-points',
            'shop-points', 
            'game-points'
        ];

        elements.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = this.playerData.loyalty_points;
            }
        });

        // Update daily plays
        const dailyPlaysEl = document.getElementById('daily-plays');
        if (dailyPlaysEl) {
            dailyPlaysEl.textContent = this.playerData.daily_plays;
        }

        // Update streak
        const streakEl = document.getElementById('streak-counter');
        if (streakEl) {
            streakEl.textContent = this.playerData.current_streak;
        }

        // Update reward buttons availability
        document.querySelectorAll('.reward-item').forEach(item => {
            const cost = parseInt(item.dataset.cost);
            const button = item.querySelector('button');
            
            if (button && this.playerData.loyalty_points < cost) {
                button.disabled = true;
                button.style.opacity = '0.5';
            } else if (button) {
                button.disabled = false;
                button.style.opacity = '1';
            }
        });

        // Update achievements display
        this.updateAchievementsDisplay();
    }

    updateAchievementsDisplay() {
        const achievementElements = document.querySelectorAll('.achievement-item');
        achievementElements.forEach((element, index) => {
            const achievementId = index + 1;
            if (this.playerData.achievements_unlocked.includes(achievementId)) {
                element.classList.remove('locked');
                element.classList.add('unlocked');
            }
        });
    }

    loadPlayerData() {
        try {
            const saved = localStorage.getItem('crawfish-crossin-data');
            if (saved) {
                this.playerData = { ...this.playerData, ...JSON.parse(saved) };
            }

            const savedSettings = localStorage.getItem('crawfish-crossin-settings');
            if (savedSettings) {
                this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
            }
        } catch (e) {
            console.log('Error loading saved data, using defaults');
        }

        // Check for daily reset
        this.checkDailyReset();
        
        // Update settings UI after loading
        setTimeout(() => this.updateSettingsUI(), 100);
    }

    savePlayerData() {
        try {
            localStorage.setItem('crawfish-crossin-data', JSON.stringify(this.playerData));
            localStorage.setItem('crawfish-crossin-settings', JSON.stringify(this.settings));
        } catch (e) {
            console.log('Error saving data:', e);
        }
    }

    updateSettingsUI() {
        const elements = [
            { id: 'music-toggle', value: this.settings.music_enabled },
            { id: 'sfx-toggle', value: this.settings.sound_effects },
            { id: 'haptic-toggle', value: this.settings.haptic_feedback }
        ];

        elements.forEach(({ id, value }) => {
            const element = document.getElementById(id);
            if (element) {
                element.checked = value;
            }
        });

        const controlsSelect = document.getElementById('controls-select');
        if (controlsSelect) {
            controlsSelect.value = this.settings.controls;
        }
    }

    checkDailyReset() {
        const today = new Date().toDateString();
        const lastPlayed = localStorage.getItem('last-played-date');
        
        if (lastPlayed !== today) {
            // Reset daily plays
            this.playerData.daily_plays = 0;
            this.playerData.max_daily_plays = 5;
            
            // Update streak
            if (lastPlayed) {
                const lastDate = new Date(lastPlayed);
                const todayDate = new Date(today);
                const diffTime = Math.abs(todayDate - lastDate);
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                
                if (diffDays === 1) {
                    this.playerData.current_streak++;
                } else if (diffDays > 1) {
                    this.playerData.current_streak = 1;
                }
            } else {
                this.playerData.current_streak = 1;
            }
            
            localStorage.setItem('last-played-date', today);
            this.savePlayerData();
        }
    }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing game...');
    window.game = new CrawfishCrossin();
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (window.game && document.hidden) {
        window.game.pauseGame();
    }
});

// Handle window beforeunload
window.addEventListener('beforeunload', () => {
    if (window.game) {
        window.game.savePlayerData();
    }
});