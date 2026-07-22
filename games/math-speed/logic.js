// ============================================================
// Math Speed — Game Logic
// 60-second timed math challenge with adaptive difficulty
// ============================================================

(() => {
    const GAME_ID = 'math-speed';
    const GAME_DURATION = 60; // seconds
    const WRONG_PENALTY = 3;  // seconds lost on wrong answer

    // Difficulty ranges
    const DIFFICULTY = {
        easy:   { maxNum: 20,  ops: ['+', '-'] },
        medium: { maxNum: 50,  ops: ['+', '-', '×'] },
        hard:   { maxNum: 100, ops: ['+', '-', '×', '÷'] }
    };

    // State
    let difficulty = 'easy';
    let currentProblem = null;
    let correct = 0;
    let wrong = 0;
    let score = 0;
    let streak = 0;
    let bestStreak = 0;
    let timeLeft = GAME_DURATION;
    let timerInterval = null;
    let startTime = 0;

    // DOM
    const screenStart = document.getElementById('screen-start');
    const screenGame = document.getElementById('screen-game');
    const screenResults = document.getElementById('screen-results');
    const mathProblem = document.getElementById('math-problem');
    const mathInput = document.getElementById('math-input');
    const feedback = document.getElementById('feedback');
    const hudTimer = document.getElementById('hud-timer');
    const hudCorrect = document.getElementById('hud-correct');
    const hudStreak = document.getElementById('hud-streak');
    const hudScore = document.getElementById('hud-score');
    const timerBar = document.getElementById('timer-bar');

    // -- Difficulty Selection --
    document.querySelectorAll('.difficulty-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            difficulty = btn.dataset.difficulty;
        });
    });

    // -- Start / Replay --
    document.getElementById('btn-start').addEventListener('click', startGame);
    document.getElementById('btn-replay').addEventListener('click', () => showScreen(screenStart));

    // -- Submit Answer --
    document.getElementById('btn-submit').addEventListener('click', submitAnswer);
    mathInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') submitAnswer();
    });

    function showScreen(screen) {
        [screenStart, screenGame, screenResults].forEach(s => s.classList.add('hidden'));
        screen.classList.remove('hidden');
        screen.style.animation = 'none';
        screen.offsetHeight;
        screen.style.animation = '';
    }

    function startGame() {
        // Reset state
        correct = 0;
        wrong = 0;
        score = 0;
        streak = 0;
        bestStreak = 0;
        timeLeft = GAME_DURATION;
        clearInterval(timerInterval);

        updateHUD();
        generateProblem();
        showScreen(screenGame);

        mathInput.value = '';
        mathInput.focus();

        startTime = Date.now();
        timerInterval = setInterval(tick, 100);
    }

    function tick() {
        const elapsed = (Date.now() - startTime) / 1000;
        timeLeft = Math.max(0, GAME_DURATION - elapsed);

        hudTimer.textContent = Math.ceil(timeLeft);
        timerBar.style.width = `${(timeLeft / GAME_DURATION) * 100}%`;

        // Color the timer bar based on time remaining
        if (timeLeft <= 10) {
            timerBar.style.background = 'var(--gradient-magenta)';
        } else if (timeLeft <= 20) {
            timerBar.style.background = 'linear-gradient(135deg, #f3722c, #ef476f)';
        } else {
            timerBar.style.background = 'var(--gradient-amber)';
        }

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            endGame();
        }
    }

    function generateProblem() {
        const config = DIFFICULTY[difficulty];
        const op = config.ops[Math.floor(Math.random() * config.ops.length)];
        let a, b, answer;

        // Adaptive: increase range based on current streak
        const streakBonus = Math.min(streak * 2, 30);
        const maxNum = config.maxNum + streakBonus;

        switch (op) {
            case '+':
                a = randInt(1, maxNum);
                b = randInt(1, maxNum);
                answer = a + b;
                break;
            case '-':
                a = randInt(1, maxNum);
                b = randInt(1, a); // ensure non-negative result
                answer = a - b;
                break;
            case '×':
                a = randInt(2, Math.min(maxNum, 20));
                b = randInt(2, Math.min(maxNum, 15));
                answer = a * b;
                break;
            case '÷':
                b = randInt(2, 12);
                answer = randInt(1, 12);
                a = b * answer; // ensure clean division
                break;
        }

        currentProblem = { a, b, op, answer };
        mathProblem.textContent = `${a} ${op} ${b}`;

        // Re-animate
        mathProblem.style.animation = 'none';
        mathProblem.offsetHeight;
        mathProblem.style.animation = 'scaleIn 0.2s ease';
    }

    function submitAnswer() {
        const userAnswer = parseInt(mathInput.value);
        if (isNaN(userAnswer)) return;

        if (userAnswer === currentProblem.answer) {
            // Correct
            streak++;
            if (streak > bestStreak) bestStreak = streak;
            correct++;

            // Score: base 10 + streak bonus
            const points = 10 + (streak * 2);
            score += points;

            showFeedback('correct', `+${points} ✓`);
        } else {
            // Wrong - time penalty
            streak = 0;
            wrong++;

            // Apply time penalty
            startTime -= WRONG_PENALTY * 1000;

            showFeedback('wrong', `✗ ${currentProblem.answer}`);
        }

        updateHUD();
        generateProblem();
        mathInput.value = '';
        mathInput.focus();
    }

    function showFeedback(type, text) {
        feedback.textContent = text;
        feedback.className = 'math-feedback ' + type;

        // Reset animation
        setTimeout(() => {
            feedback.textContent = '';
            feedback.className = 'math-feedback';
        }, 800);
    }

    function endGame() {
        const duration = GAME_DURATION * 1000;

        // Save score
        const stats = MindGames.saveScore(GAME_ID, score, duration);

        // Populate results
        document.getElementById('result-score').textContent = score;
        document.getElementById('result-correct').textContent = correct;
        document.getElementById('result-wrong').textContent = wrong;
        document.getElementById('result-streak').textContent = bestStreak;
        document.getElementById('result-best').textContent = stats.highScore;

        const badge = document.getElementById('high-score-badge');
        badge.style.display = score >= stats.highScore ? 'inline-flex' : 'none';

        showScreen(screenResults);
    }

    function updateHUD() {
        hudCorrect.textContent = correct;
        hudStreak.textContent = streak;
        hudScore.textContent = `Score: ${score}`;
    }

    function randInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }
})();
