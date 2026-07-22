// ============================================================
// Memory Match — Game Logic
// ============================================================

(() => {
    const GAME_ID = 'memory-match';
    const SYMBOLS = ['🍎', '🍋', '🍇', '🍊', '🌸', '🦋', '🐬', '🎸', '🚀', '🌙', '⭐', '🔮'];

    // State
    let pairs = 6;
    let cards = [];
    let flippedCards = [];
    let matchedCount = 0;
    let moves = 0;
    let timerInterval = null;
    let startTime = 0;
    let locked = false;

    // DOM
    const screenStart = document.getElementById('screen-start');
    const screenGame = document.getElementById('screen-game');
    const screenResults = document.getElementById('screen-results');
    const cardGrid = document.getElementById('card-grid');
    const hudMoves = document.getElementById('hud-moves');
    const hudPairs = document.getElementById('hud-pairs');
    const hudTimer = document.getElementById('hud-timer');
    const hudScore = document.getElementById('hud-score');

    // -- Difficulty Selection --
    document.querySelectorAll('.difficulty-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            pairs = parseInt(btn.dataset.pairs);
        });
    });

    // -- Start Game --
    document.getElementById('btn-start').addEventListener('click', startGame);
    document.getElementById('btn-replay').addEventListener('click', () => {
        showScreen(screenStart);
    });

    function showScreen(screen) {
        [screenStart, screenGame, screenResults].forEach(s => s.classList.add('hidden'));
        screen.classList.remove('hidden');
        // Re-trigger animation
        screen.style.animation = 'none';
        screen.offsetHeight; // force reflow
        screen.style.animation = '';
    }

    function startGame() {
        // Reset state
        matchedCount = 0;
        moves = 0;
        flippedCards = [];
        locked = false;
        clearInterval(timerInterval);

        // Build card deck
        const selectedSymbols = SYMBOLS.slice(0, pairs);
        cards = [...selectedSymbols, ...selectedSymbols];
        shuffle(cards);

        // Determine grid columns
        const total = cards.length;
        let cols = 4;
        if (total <= 12) cols = 3;
        if (total > 12) cols = 4;
        if (total > 16) cols = 5;

        cardGrid.setAttribute('data-cols', cols);

        // Render cards
        cardGrid.innerHTML = cards.map((symbol, i) => `
            <div class="memory-card" data-index="${i}" data-symbol="${symbol}">
                <div class="card-inner">
                    <div class="card-face card-front"></div>
                    <div class="card-face card-back">${symbol}</div>
                </div>
            </div>
        `).join('');

        // Attach click handlers
        cardGrid.querySelectorAll('.memory-card').forEach(card => {
            card.addEventListener('click', () => flipCard(card));
        });

        // Update HUD
        updateHUD();
        hudPairs.textContent = `0 / ${pairs}`;

        // Start timer
        startTime = Date.now();
        timerInterval = setInterval(updateTimer, 100);

        showScreen(screenGame);
    }

    function flipCard(card) {
        if (locked) return;
        if (card.classList.contains('flipped') || card.classList.contains('matched')) return;

        card.classList.add('flipped');
        flippedCards.push(card);

        if (flippedCards.length === 2) {
            moves++;
            locked = true;
            updateHUD();
            checkMatch();
        }
    }

    function checkMatch() {
        const [a, b] = flippedCards;
        const match = a.dataset.symbol === b.dataset.symbol;

        if (match) {
            a.classList.add('matched');
            b.classList.add('matched');
            matchedCount++;
            hudPairs.textContent = `${matchedCount} / ${pairs}`;
            flippedCards = [];
            locked = false;

            if (matchedCount === pairs) {
                clearInterval(timerInterval);
                setTimeout(endGame, 600);
            }
        } else {
            setTimeout(() => {
                a.classList.remove('flipped');
                b.classList.remove('flipped');
                flippedCards = [];
                locked = false;
            }, 800);
        }
    }

    function endGame() {
        const duration = Date.now() - startTime;
        const timeSeconds = duration / 1000;

        // Score: base points per pair, bonus for fewer moves and speed
        const perfectMoves = pairs; // minimum possible moves
        const moveRatio = perfectMoves / moves; // 1.0 = perfect
        const timeBonus = Math.max(0, 100 - timeSeconds); // bonus for finishing fast
        const score = Math.round((pairs * 100 * moveRatio) + (timeBonus * pairs * 0.5));

        // Save to storage
        const stats = MindGames.saveScore(GAME_ID, score, duration);

        // Populate results screen
        document.getElementById('result-score').textContent = score;
        document.getElementById('result-moves').textContent = moves;
        document.getElementById('result-time').textContent = formatElapsed(duration);
        document.getElementById('result-pairs').textContent = pairs;
        document.getElementById('result-best').textContent = stats.highScore;

        const badge = document.getElementById('high-score-badge');
        badge.style.display = score >= stats.highScore ? 'inline-flex' : 'none';

        showScreen(screenResults);
    }

    function updateHUD() {
        hudMoves.textContent = moves;
        hudScore.textContent = `Moves: ${moves}`;
    }

    function updateTimer() {
        const elapsed = Date.now() - startTime;
        hudTimer.textContent = formatElapsed(elapsed);
    }

    function formatElapsed(ms) {
        const totalSec = Math.floor(ms / 1000);
        const min = Math.floor(totalSec / 60);
        const sec = totalSec % 60;
        return `${min}:${sec.toString().padStart(2, '0')}`;
    }

    function shuffle(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
    }
})();
