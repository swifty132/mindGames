// ============================================================
// Reaction Time — Game Logic
// 5-round reaction time test with random delays
// ============================================================

(() => {
    const GAME_ID = 'reaction-time';
    const TOTAL_ROUNDS = 5;
    const MIN_DELAY = 1500;  // ms before "GO!" appears
    const MAX_DELAY = 5000;

    // State
    let round = 0;
    let times = [];
    let state = 'idle';  // idle | waiting | go | result | too-early
    let goTimeout = null;
    let goTimestamp = 0;

    // DOM
    const screenStart = document.getElementById('screen-start');
    const screenGame = document.getElementById('screen-game');
    const screenResults = document.getElementById('screen-results');
    const reactionZone = document.getElementById('reaction-zone');
    const rzIcon = document.getElementById('rz-icon');
    const rzText = document.getElementById('rz-text');
    const rzTime = document.getElementById('rz-time');
    const roundDots = document.getElementById('round-dots');
    const hudRound = document.getElementById('hud-round');
    const hudCurrentRound = document.getElementById('hud-current-round');
    const hudBestTime = document.getElementById('hud-best-time');
    const hudAvgTime = document.getElementById('hud-avg-time');

    // -- Init --
    document.getElementById('btn-start').addEventListener('click', startGame);
    document.getElementById('btn-replay').addEventListener('click', () => showScreen(screenStart));
    reactionZone.addEventListener('click', handleZoneClick);

    function showScreen(screen) {
        [screenStart, screenGame, screenResults].forEach(s => s.classList.add('hidden'));
        screen.classList.remove('hidden');
        screen.style.animation = 'none';
        screen.offsetHeight;
        screen.style.animation = '';
    }

    function startGame() {
        round = 0;
        times = [];
        updateHUD();
        renderDots();
        setZoneState('waiting');
        showScreen(screenGame);
    }

    function handleZoneClick() {
        switch (state) {
            case 'waiting':
                startRound();
                break;
            case 'ready':
                // Clicked too early!
                tooEarly();
                break;
            case 'go':
                recordReaction();
                break;
            case 'result':
            case 'too-early':
                // Move to next round or finish
                if (round >= TOTAL_ROUNDS) {
                    endGame();
                } else {
                    setZoneState('waiting');
                }
                break;
        }
    }

    function startRound() {
        round++;
        updateHUD();
        renderDots();
        setZoneState('ready');

        // Random delay before showing GO
        const delay = MIN_DELAY + Math.random() * (MAX_DELAY - MIN_DELAY);
        goTimeout = setTimeout(() => {
            goTimestamp = performance.now();
            setZoneState('go');
        }, delay);
    }

    function tooEarly() {
        clearTimeout(goTimeout);
        setZoneState('too-early');
        // Don't count this round, decrement
        round--;
    }

    function recordReaction() {
        const reactionTime = Math.round(performance.now() - goTimestamp);
        times.push(reactionTime);
        setZoneState('result', reactionTime);
        updateHUD();
        renderDots();
    }

    function setZoneState(newState, time) {
        state = newState === 'waiting' ? 'waiting' : newState;
        reactionZone.className = 'reaction-zone state-' + newState;

        switch (newState) {
            case 'waiting':
                state = 'waiting';
                rzIcon.textContent = '🎯';
                rzText.textContent = round >= TOTAL_ROUNDS ? 'Click to see results' : 'Click to start round';
                rzTime.textContent = '';
                break;
            case 'ready':
                state = 'ready';
                rzIcon.textContent = '🔴';
                rzText.textContent = 'Wait for green...';
                rzTime.textContent = '';
                break;
            case 'go':
                state = 'go';
                rzIcon.textContent = '🟢';
                rzText.textContent = 'CLICK NOW!';
                rzTime.textContent = '';
                break;
            case 'result':
                state = 'result';
                rzIcon.textContent = '⚡';
                rzText.textContent = round >= TOTAL_ROUNDS ? 'Click to see results' : 'Click for next round';
                rzTime.textContent = `${time}ms`;
                break;
            case 'too-early':
                state = 'too-early';
                rzIcon.textContent = '❌';
                rzText.textContent = 'Too early! Click to retry';
                rzTime.textContent = '';
                break;
        }
    }

    function updateHUD() {
        hudRound.textContent = `Round ${Math.min(round, TOTAL_ROUNDS)}/${TOTAL_ROUNDS}`;
        hudCurrentRound.textContent = `${Math.min(round, TOTAL_ROUNDS)} / ${TOTAL_ROUNDS}`;

        if (times.length > 0) {
            const best = Math.min(...times);
            const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
            hudBestTime.textContent = `${best}ms`;
            hudAvgTime.textContent = `${avg}ms`;
        }
    }

    function renderDots() {
        let html = '';
        for (let i = 1; i <= TOTAL_ROUNDS; i++) {
            let cls = 'round-dot';
            if (i < round || (i === round && state === 'result')) cls += ' completed';
            else if (i === round) cls += ' current';
            html += `<div class="${cls}"></div>`;
        }
        roundDots.innerHTML = html;
    }

    function endGame() {
        if (times.length === 0) return;

        const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
        const best = Math.min(...times);
        const worst = Math.max(...times);

        // Score: lower is better. Convert to a positive score for storage.
        // Score = max(0, 1000 - avg) so faster = higher score
        const score = Math.max(0, 1000 - avg);

        const stats = MindGames.saveScore(GAME_ID, score, avg);

        // Populate results
        document.getElementById('result-score').textContent = `${avg}ms`;
        document.getElementById('result-best').textContent = `${best}ms`;
        document.getElementById('result-worst').textContent = `${worst}ms`;
        document.getElementById('result-rounds').textContent = TOTAL_ROUNDS;

        // All-time best: the best average (lowest time = highest score)
        const allTimeBestAvg = 1000 - stats.highScore;
        document.getElementById('result-all-time').textContent = `${allTimeBestAvg > 0 ? allTimeBestAvg : avg}ms`;

        const badge = document.getElementById('high-score-badge');
        badge.style.display = score >= stats.highScore ? 'inline-flex' : 'none';

        // Round breakdown
        const breakdown = document.getElementById('round-breakdown');
        breakdown.innerHTML = times.map((t, i) => `
            <div class="round-chip ${t === best ? 'best' : ''}">
                <span class="chip-round">R${i + 1}</span>
                <span class="chip-time">${t}ms</span>
            </div>
        `).join('');

        showScreen(screenResults);
    }
})();
