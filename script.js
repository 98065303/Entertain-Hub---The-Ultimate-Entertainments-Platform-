// ===== GLOBAL VARIABLES AND INITIALIZATION =====
let currentUser = null;
let currentTheme = 'dark';

// ===== THEME MANAGEMENT =====
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);
    
    // Add theme toggle button if not exists
    if (!document.querySelector('.theme-toggle')) {
        const themeBtn = document.createElement('button');
        themeBtn.className = 'theme-toggle';
        themeBtn.innerHTML = currentTheme === 'dark' ? '☀️' : '🌙';
        themeBtn.onclick = toggleTheme;
        document.body.appendChild(themeBtn);
    }
}

function setTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    
    const themeBtn = document.querySelector('.theme-toggle');
    if (themeBtn) {
        themeBtn.innerHTML = theme === 'dark' ? '☀️' : '🌙';
    }
}

function toggleTheme() {
    setTheme(currentTheme === 'dark' ? 'light' : 'dark');
}

// ===== USER MANAGEMENT =====
function initializeUsers() {
    if (!localStorage.getItem('users')) {
        const defaultUsers = [
            {
                id: 1,
                name: "Admin",
                email: "admin@entertainhub.com",
                password: "admin123",
                role: "admin",
                createdAt: new Date().toISOString(),
                avatar: "👑"
            }
        ];
        localStorage.setItem('users', JSON.stringify(defaultUsers));
    }
}

function getUsers() {
    try {
        return JSON.parse(localStorage.getItem('users')) || [];
    } catch (e) {
        return [];
    }
}

function saveUser(user) {
    const users = getUsers();
    // Check if user already exists
    if (users.find(u => u.email === user.email)) {
        return { success: false, message: "Email already registered" };
    }
    
    user.id = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
    user.createdAt = new Date().toISOString();
    user.avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=8B5CF6&color=fff`;
    
    users.push(user);
    localStorage.setItem('users', JSON.stringify(users));
    return { success: true, user: user };
}

function findUserByEmail(email) {
    const users = getUsers();
    return users.find(user => user.email.toLowerCase() === email.toLowerCase());
}

function authenticateUser(email, password) {
    const user = findUserByEmail(email);
    if (user && user.password === password) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        return user;
    }
    return null;
}

// ===== CONTENT MANAGEMENT =====
function initializeContent() {
    if (!localStorage.getItem('posts')) {
        const defaultPosts = [
            {
                id: 1,
                userId: 1,
                title: "Welcome to EntertainHub!",
                content: "This is your ultimate entertainment destination. Enjoy games, connect with friends, and have fun!",
                type: "announcement",
                createdAt: new Date().toISOString(),
                status: "approved"
            }
        ];
        localStorage.setItem('posts', JSON.stringify(defaultPosts));
    }
}

function getPosts() {
    return JSON.parse(localStorage.getItem('posts') || '[]');
}

function savePost(post) {
    const posts = getPosts();
    post.id = posts.length > 0 ? Math.max(...posts.map(p => p.id)) + 1 : 1;
    post.createdAt = new Date().toISOString();
    post.status = post.userId === 1 ? 'approved' : 'pending';
    posts.push(post);
    localStorage.setItem('posts', JSON.stringify(posts));
    return post;
}

// ===== COMMON UTILITIES =====
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">×</button>
    `;
    
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 100px;
                right: 20px;
                padding: 1rem;
                border-radius: 8px;
                color: white;
                z-index: 10000;
                max-width: 300px;
                animation: slideIn 0.3s ease;
            }
            .notification.success { background: #10B981; }
            .notification.error { background: #EF4444; }
            .notification button { 
                background: none; border: none; color: white; cursor: pointer; 
                margin-left: 1rem; font-size: 1.2rem;
            }
            @keyframes slideIn {
                from { transform: translateX(100%); }
                to { transform: translateX(0); }
            }
        `;
        document.head.appendChild(styles);
    }
    
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 5000);
}

// ===== AUTHENTICATION PAGES =====
if (document.getElementById('login-form')) {
    document.addEventListener('DOMContentLoaded', function() {
        initializeTheme();
        initializeUsers();
        
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            window.location.href = 'index.html';
            return;
        }
        
        const loginForm = document.getElementById('login-form');
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleLogin();
        });
    });

    function handleLogin() {
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        
        document.getElementById('email-error').textContent = '';
        document.getElementById('password-error').textContent = '';
        
        let isValid = true;
        
        if (!email) {
            document.getElementById('email-error').textContent = 'Email is required';
            isValid = false;
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            document.getElementById('email-error').textContent = 'Please enter a valid email';
            isValid = false;
        }
        
        if (!password) {
            document.getElementById('password-error').textContent = 'Password is required';
            isValid = false;
        }
        
        if (isValid) {
            const user = authenticateUser(email, password);
            if (user) {
                showNotification(`Welcome back, ${user.name}!`, 'success');
                setTimeout(() => {
                    window.location.href = user.role === 'admin' ? 'admin.html' : 'index.html';
                }, 1000);
            } else {
                showNotification('Invalid email or password', 'error');
                document.getElementById('password-error').textContent = 'Invalid credentials';
            }
        }
    }
}

if (document.getElementById('register-form')) {
    document.addEventListener('DOMContentLoaded', function() {
        initializeTheme();
        initializeUsers();
        
        const registerForm = document.getElementById('register-form');
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleRegistration();
        });
    });

    function handleRegistration() {
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        const userType = document.getElementById('user-type').value;
        
        document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
        
        let isValid = true;
        
        if (!name) {
            document.getElementById('name-error').textContent = 'Full name is required';
            isValid = false;
        } else if (name.length < 2) {
            document.getElementById('name-error').textContent = 'Name must be at least 2 characters';
            isValid = false;
        }
        
        if (!email) {
            document.getElementById('email-error').textContent = 'Email is required';
            isValid = false;
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            document.getElementById('email-error').textContent = 'Please enter a valid email';
            isValid = false;
        }
        
        if (!password) {
            document.getElementById('password-error').textContent = 'Password is required';
            isValid = false;
        } else if (password.length < 6) {
            document.getElementById('password-error').textContent = 'Password must be at least 6 characters';
            isValid = false;
        }
        
        if (!confirmPassword) {
            document.getElementById('confirm-password-error').textContent = 'Please confirm your password';
            isValid = false;
        } else if (password !== confirmPassword) {
            document.getElementById('confirm-password-error').textContent = 'Passwords do not match';
            isValid = false;
        }
        
        if (isValid) {
            const result = saveUser({ name, email, password, role: userType });
            
            if (result.success) {
                showNotification('Account created successfully! Redirecting to login...', 'success');
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 2000);
            } else {
                document.getElementById('email-error').textContent = result.message;
            }
        }
    }
}

// ===== HOME PAGE FUNCTIONALITY =====
if (document.getElementById('content-grid')) {
    document.addEventListener('DOMContentLoaded', function() {
        initializeTheme();
        initializeUsers();
        initializeContent();
        loadFeaturedContent();
        checkAuthentication();
    });

    function checkAuthentication() {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            currentUser = JSON.parse(savedUser);
            updateNavigation();
        }
    }

    function updateNavigation() {
        const loginBtn = document.querySelector('.login-btn');
        if (loginBtn && currentUser) {
            loginBtn.textContent = `👤 ${currentUser.name}`;
            loginBtn.href = 'profile.html';
        }
    }

    function loadFeaturedContent() {
        const contentGrid = document.getElementById('content-grid');
        const posts = getPosts().filter(post => post.status === 'approved').slice(0, 6);
        
        if (posts.length === 0) {
            contentGrid.innerHTML = '<p class="no-content">No content available yet. Be the first to post!</p>';
            return;
        }

        contentGrid.innerHTML = posts.map(post => `
            <div class="content-card">
                <div class="content-thumbnail">
                    <span>📹</span>
                </div>
                <div class="content-info">
                    <h3>${post.title}</h3>
                    <p>${post.content}</p>
                    <div class="content-meta">
                        <span>By User</span>
                        <span>•</span>
                        <span>${new Date(post.createdAt).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }
}

// ===== LOGOUT FUNCTION =====
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        currentUser = null;
        localStorage.removeItem('currentUser');
        showNotification('Logged out successfully', 'success');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }
}

window.logout = logout;

// ===== GAMES PAGE FUNCTIONALITY =====
if (document.getElementById('tictactoe-game')) {
    // Game state variables
    let currentGame = 'tictactoe';
    let gameStates = {
        tictactoe: {
            board: ['', '', '', '', '', '', '', '', ''],
            currentPlayer: 'X',
            scores: { player: 0, ai: 0, draws: 0 },
            gameOver: false,
            difficulty: 'medium'
        },
        snake: {
            score: 0,
            highScore: 0,
            isRunning: false,
            gameLoop: null
        },
        shooter: {
            score: 0,
            level: 1,
            lives: 3,
            isRunning: false
        },
        memory: {
            cards: [],
            flippedCards: [],
            matchedCards: [],
            moves: 0,
            canFlip: true,
            startTime: null,
            timer: null
        }
    };

    document.addEventListener('DOMContentLoaded', function() {
        initializeTheme();
        initializeGames();
        setupGameTabs();
        loadGameScores();
    });

    function initializeGames() {
        const savedScores = localStorage.getItem('gameScores');
        if (savedScores) {
            const scores = JSON.parse(savedScores);
            gameStates.tictactoe.scores = scores.tictactoe || gameStates.tictactoe.scores;
            gameStates.snake.highScore = scores.snake?.highScore || 0;
            gameStates.shooter.score = scores.shooter?.highScore || 0;
        }
    }

    function saveGameScores() {
        const scores = {
            tictactoe: gameStates.tictactoe.scores,
            snake: { highScore: gameStates.snake.highScore },
            shooter: { highScore: gameStates.shooter.score }
        };
        localStorage.setItem('gameScores', JSON.stringify(scores));
    }

    function setupGameTabs() {
        document.querySelectorAll('.tab-btn').forEach(button => {
            button.addEventListener('click', function() {
                const gameName = this.getAttribute('data-game');
                switchGame(gameName);
            });
        });

        document.querySelectorAll('.reset-btn').forEach(button => {
            button.addEventListener('click', function() {
                const gameName = this.getAttribute('data-game');
                resetGame(gameName);
            });
        });

        document.getElementById('difficulty')?.addEventListener('change', function() {
            gameStates.tictactoe.difficulty = this.value;
            resetGame('tictactoe');
        });

        document.getElementById('snake-start')?.addEventListener('click', function() {
            startSnakeGame();
        });

        document.getElementById('shooter-start')?.addEventListener('click', function() {
            startShooterGame();
        });
    }

    function switchGame(gameName) {
        document.querySelector(`#${currentGame}-game`).classList.remove('active');
        document.querySelector(`[data-game="${currentGame}"]`).classList.remove('active');
        
        document.querySelector(`#${gameName}-game`).classList.add('active');
        document.querySelector(`[data-game="${gameName}"]`).classList.add('active');
        
        currentGame = gameName;
        initializeGame(gameName);
    }

    function initializeGame(gameName) {
        switch (gameName) {
            case 'tictactoe':
                initTicTacToe();
                break;
            case 'snake':
                initSnake();
                break;
            case 'shooter':
                initShooter();
                break;
            case 'memory':
                initMemory();
                break;
        }
    }

    function resetGame(gameName) {
        switch (gameName) {
            case 'tictactoe':
                resetTicTacToe();
                break;
            case 'snake':
                resetSnake();
                break;
            case 'shooter':
                resetShooter();
                break;
            case 'memory':
                resetMemory();
                break;
        }
        saveGameScores();
    }

    function loadGameScores() {
        document.getElementById('player-score').textContent = gameStates.tictactoe.scores.player;
        document.getElementById('ai-score').textContent = gameStates.tictactoe.scores.ai;
        document.getElementById('draw-score').textContent = gameStates.tictactoe.scores.draws;
        
        document.getElementById('snake-highscore').textContent = gameStates.snake.highScore;
        document.getElementById('shooter-score').textContent = gameStates.shooter.score;
    }

    // ===== TIC TAC TOE GAME =====
    function initTicTacToe() {
        const board = document.getElementById('tictactoe-board');
        board.innerHTML = '';
        
        for (let i = 0; i < 9; i++) {
            const cell = document.createElement('div');
            cell.className = 'tictactoe-cell';
            cell.setAttribute('data-index', i);
            cell.addEventListener('click', () => handleTicTacToeClick(i));
            board.appendChild(cell);
        }
        
        updateTicTacToeDisplay();
        document.getElementById('tictactoe-status').textContent = "Your turn! You are X";
    }

    function handleTicTacToeClick(index) {
        if (gameStates.tictactoe.gameOver || gameStates.tictactoe.board[index] !== '') return;
        
        gameStates.tictactoe.board[index] = 'X';
        updateTicTacToeDisplay();
        
        if (checkTicTacToeWin('X')) {
            gameStates.tictactoe.scores.player++;
            endTicTacToeGame("🎉 You win!");
            return;
        }
        
        if (isBoardFull()) {
            gameStates.tictactoe.scores.draws++;
            endTicTacToeGame("🤝 It's a draw!");
            return;
        }
        
        setTimeout(makeAIMove, 500);
    }

    function makeAIMove() {
        const emptyCells = gameStates.tictactoe.board.map((cell, index) => cell === '' ? index : -1).filter(index => index !== -1);
        
        if (emptyCells.length === 0) return;
        
        let aiMove;
        const difficulty = gameStates.tictactoe.difficulty;
        
        switch (difficulty) {
            case 'easy':
                aiMove = emptyCells[Math.floor(Math.random() * emptyCells.length)];
                break;
            case 'medium':
                aiMove = Math.random() > 0.5 ? findWinningMove('O') : emptyCells[Math.floor(Math.random() * emptyCells.length)];
                if (aiMove === -1) aiMove = emptyCells[Math.floor(Math.random() * emptyCells.length)];
                break;
            case 'hard':
                aiMove = findBestMove();
                break;
        }
        
        gameStates.tictactoe.board[aiMove] = 'O';
        updateTicTacToeDisplay();
        
        if (checkTicTacToeWin('O')) {
            gameStates.tictactoe.scores.ai++;
            endTicTacToeGame("🤖 AI wins!");
        } else if (isBoardFull()) {
            gameStates.tictactoe.scores.draws++;
            endTicTacToeGame("🤝 It's a draw!");
        }
    }

    function findBestMove() {
        for (let i = 0; i < 9; i++) {
            if (gameStates.tictactoe.board[i] === '') {
                gameStates.tictactoe.board[i] = 'O';
                if (checkTicTacToeWin('O')) {
                    gameStates.tictactoe.board[i] = '';
                    return i;
                }
                gameStates.tictactoe.board[i] = '';
            }
        }
        
        for (let i = 0; i < 9; i++) {
            if (gameStates.tictactoe.board[i] === '') {
                gameStates.tictactoe.board[i] = 'X';
                if (checkTicTacToeWin('X')) {
                    gameStates.tictactoe.board[i] = '';
                    return i;
                }
                gameStates.tictactoe.board[i] = '';
            }
        }
        
        const preferredMoves = [4, 0, 2, 6, 8, 1, 3, 5, 7];
        for (let move of preferredMoves) {
            if (gameStates.tictactoe.board[move] === '') return move;
        }
        
        return -1;
    }

    function findWinningMove(player) {
        for (let i = 0; i < 9; i++) {
            if (gameStates.tictactoe.board[i] === '') {
                gameStates.tictactoe.board[i] = player;
                if (checkTicTacToeWin(player)) {
                    gameStates.tictactoe.board[i] = '';
                    return i;
                }
                gameStates.tictactoe.board[i] = '';
            }
        }
        return -1;
    }

    function checkTicTacToeWin(player) {
        const winPatterns = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];
        
        return winPatterns.some(pattern => 
            pattern.every(index => gameStates.tictactoe.board[index] === player)
        );
    }

    function isBoardFull() {
        return gameStates.tictactoe.board.every(cell => cell !== '');
    }

    function updateTicTacToeDisplay() {
        const cells = document.querySelectorAll('.tictactoe-cell');
        cells.forEach((cell, index) => {
            cell.textContent = gameStates.tictactoe.board[index];
            cell.className = 'tictactoe-cell';
            if (gameStates.tictactoe.board[index] === 'X') {
                cell.classList.add('x');
            } else if (gameStates.tictactoe.board[index] === 'O') {
                cell.classList.add('o');
            }
        });
        
        loadGameScores();
    }

    function endTicTacToeGame(message) {
        gameStates.tictactoe.gameOver = true;
        document.getElementById('tictactoe-status').textContent = message;
        saveGameScores();
        
        setTimeout(() => {
            resetTicTacToe();
        }, 3000);
    }

    function resetTicTacToe() {
        gameStates.tictactoe.board = ['', '', '', '', '', '', '', '', ''];
        gameStates.tictactoe.gameOver = false;
        updateTicTacToeDisplay();
        document.getElementById('tictactoe-status').textContent = "Your turn! You are X";
    }

    // ===== BASIC SNAKE GAME PLACEHOLDER =====
    function initSnake() {
        const canvas = document.getElementById('snake-canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = 400;
        canvas.height = 400;
        
        ctx.fillStyle = '#0F0F23';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = '#8B5CF6';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Snake Game - Coming Soon!', canvas.width/2, canvas.height/2);
        ctx.fillText('Click Start to Play', canvas.width/2, canvas.height/2 + 30);
    }

    function startSnakeGame() {
        showNotification('Snake game is under development!', 'error');
    }

    function resetSnake() {
        initSnake();
    }

    // ===== BASIC SHOOTER GAME PLACEHOLDER =====
    function initShooter() {
        const canvas = document.getElementById('shooter-canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = 600;
        canvas.height = 400;
        
        ctx.fillStyle = '#0F0F23';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = '#8B5CF6';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Space Shooter - Coming Soon!', canvas.width/2, canvas.height/2);
        ctx.fillText('Click Start Mission to Play', canvas.width/2, canvas.height/2 + 30);
    }

    function startShooterGame() {
        showNotification('Space Shooter is under development!', 'error');
    }

    function resetShooter() {
        initShooter();
    }

    // ===== MEMORY GAME =====
    function initMemory() {
        const board = document.getElementById('memory-board');
        const difficulty = document.getElementById('memory-difficulty')?.value || 'medium';
        const size = difficulty === 'hard' ? 6 : 4;
        
        const symbols = ['🍎', '🍌', '🍒', '🍇', '🍊', '🍓', '🥭', '🍉'].slice(0, size * size / 2);
        let cards = [...symbols, ...symbols];
        cards = shuffleArray(cards);
        
        gameStates.memory = {
            cards: cards.map(symbol => ({ symbol, flipped: false, matched: false })),
            flippedCards: [],
            matchedCards: [],
            moves: 0,
            canFlip: true,
            startTime: Date.now(),
            timer: setInterval(updateMemoryTimer, 1000)
        };
        
        board.innerHTML = '';
        board.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
        
        gameStates.memory.cards.forEach((card, index) => {
            const cardElement = document.createElement('div');
            cardElement.className = 'memory-card';
            cardElement.setAttribute('data-index', index);
            cardElement.textContent = '?';
            cardElement.addEventListener('click', () => handleMemoryCardClick(index));
            board.appendChild(cardElement);
        });
        
        updateMemoryDisplay();
        document.getElementById('memory-status').textContent = 'Find matching pairs!';
    }

    function handleMemoryCardClick(index) {
        const memory = gameStates.memory;
        const card = memory.cards[index];
        
        if (!memory.canFlip || card.flipped || card.matched) return;
        
        card.flipped = true;
        memory.flippedCards.push(index);
        
        const cardElement = document.querySelector(`[data-index="${index}"]`);
        cardElement.textContent = card.symbol;
        cardElement.classList.add('flipped');
        
        if (memory.flippedCards.length === 2) {
            memory.moves++;
            memory.canFlip = false;
            
            const [firstIndex, secondIndex] = memory.flippedCards;
            const firstCard = memory.cards[firstIndex];
            const secondCard = memory.cards[secondIndex];
            
            if (firstCard.symbol === secondCard.symbol) {
                firstCard.matched = true;
                secondCard.matched = true;
                memory.matchedCards.push(firstIndex, secondIndex);
                
                document.querySelectorAll(`[data-index="${firstIndex}"], [data-index="${secondIndex}"]`)
                    .forEach(cardEl => cardEl.classList.add('matched'));
                
                memory.flippedCards = [];
                memory.canFlip = true;
                
                if (memory.matchedCards.length === memory.cards.length) {
                    clearInterval(memory.timer);
                    const timeTaken = Math.floor((Date.now() - memory.startTime) / 1000);
                    document.getElementById('memory-status').textContent = 
                        `🎉 You won in ${memory.moves} moves and ${timeTaken} seconds!`;
                    showNotification('Memory game completed!', 'success');
                }
            } else {
                setTimeout(() => {
                    firstCard.flipped = false;
                    secondCard.flipped = false;
                    memory.flippedCards = [];
                    
                    document.querySelectorAll(`[data-index="${firstIndex}"], [data-index="${secondIndex}"]`)
                        .forEach(cardEl => {
                            cardEl.textContent = '?';
                            cardEl.classList.remove('flipped');
                        });
                    
                    memory.canFlip = true;
                }, 1000);
            }
            
            updateMemoryDisplay();
        }
    }

    function updateMemoryTimer() {
        const timeElapsed = Math.floor((Date.now() - gameStates.memory.startTime) / 1000);
        document.getElementById('memory-time').textContent = `${timeElapsed}s`;
    }

    function updateMemoryDisplay() {
        document.getElementById('memory-moves').textContent = gameStates.memory.moves;
        document.getElementById('memory-matches').textContent = gameStates.memory.matchedCards.length / 2;
    }

    function resetMemory() {
        clearInterval(gameStates.memory.timer);
        initMemory();
    }

    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
}

// Initialize theme on every page load
document.addEventListener('DOMContentLoaded', initializeTheme);