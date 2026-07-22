// ============================================================
// MindGames — Dashboard Logic
// Renders stats, game cards, and recent activity
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
    renderStreakBadge();
    renderStats();
    renderGameGrid();
    renderRecentActivity();
});

function renderStreakBadge() {
    const streaks = MindGames.getStreaks();
    const badge = document.getElementById('streak-badge');
    if (!badge) return;

    if (streaks.current > 0) {
        badge.innerHTML = `
            <span class="fire">🔥</span>
            ${streaks.current} Day Streak! (Best: ${streaks.best})
        `;
        badge.style.display = 'inline-flex';
    } else {
        badge.innerHTML = `
            <span class="fire">💡</span>
            Play a game to start your streak!
        `;
        badge.style.display = 'inline-flex';
    }
}

function renderStats() {
    const container = document.getElementById('stats-overview');
    if (!container) return;

    const totalPlays = MindGames.getTotalPlays();
    const streaks = MindGames.getStreaks();
    const games = MindGames.getGames();
    const stats = MindGames.getStats();

    // Count games with at least one play
    const gamesPlayed = Object.values(stats).filter(g => g.plays > 0).length;

    const statCards = [
        {
            icon: '🎮',
            value: totalPlays,
            label: 'Total Plays',
            gradient: 'var(--gradient-cyan)'
        },
        {
            icon: '🔥',
            value: streaks.current,
            label: 'Day Streak',
            gradient: 'var(--gradient-amber)'
        },
        {
            icon: '🏆',
            value: streaks.best,
            label: 'Best Streak',
            gradient: 'var(--gradient-magenta)'
        },
        {
            icon: '🧩',
            value: `${gamesPlayed}/${games.length}`,
            label: 'Games Tried',
            gradient: 'var(--gradient-green)'
        }
    ];

    container.innerHTML = statCards.map(s => `
        <div class="stat-card glass">
            <span class="stat-icon">${s.icon}</span>
            <div class="stat-value">${s.value}</div>
            <div class="stat-label">${s.label}</div>
        </div>
    `).join('');
}

function renderGameGrid() {
    const container = document.getElementById('game-grid');
    if (!container) return;

    const games = MindGames.getGames();

    container.innerHTML = games.map(game => {
        const stats = MindGames.getGameStats(game.id);
        return `
            <div class="game-card glass" onclick="location.href='${game.path}'" role="button" tabindex="0"
                 onkeydown="if(event.key==='Enter') location.href='${game.path}'">
                <div style="position:absolute;top:0;left:0;right:0;height:4px;background:${game.gradient};border-radius:var(--radius-lg) var(--radius-lg) 0 0;"></div>
                <div class="card-header">
                    <div class="card-icon" style="background:${game.gradient}">
                        ${game.icon}
                    </div>
                    <div>
                        <div class="card-title">${game.name}</div>
                        <div class="card-category">${game.category}</div>
                    </div>
                </div>
                <div class="card-description">${game.description}</div>
                <div class="card-footer">
                    <div class="card-stat">
                        Played <strong>${stats.plays}</strong> times
                    </div>
                    <div class="card-stat">
                        High Score: <strong>${stats.highScore}</strong>
                    </div>
                    <button class="play-btn" style="background:${game.gradient}">Play →</button>
                </div>
            </div>
        `;
    }).join('');
}

function renderRecentActivity() {
    const container = document.getElementById('activity-list');
    if (!container) return;

    const history = MindGames.getHistory(10);

    if (history.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">🎯</span>
                <p>No games played yet. Pick a game above to get started!</p>
            </div>
        `;
        return;
    }

    container.innerHTML = history.map(entry => {
        const game = MindGames.getGameInfo(entry.gameId);
        if (!game) return '';
        return `
            <div class="activity-item glass">
                <div class="activity-icon" style="background:${game.gradient}">
                    ${game.icon}
                </div>
                <div class="activity-info">
                    <div class="activity-game">${game.name}</div>
                    <div class="activity-detail">${entry.duration ? 'Duration: ' + MindGames.formatTime(entry.duration) : ''}</div>
                </div>
                <div class="activity-score" style="background:${game.gradient};-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;">
                    ${entry.score}
                </div>
                <div class="activity-time">${MindGames.timeAgo(entry.date)}</div>
            </div>
        `;
    }).join('');
}
