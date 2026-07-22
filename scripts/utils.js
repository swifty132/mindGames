// ============================================================
// MindGames - Utility Module
// Handles on-device storage, score management, and helpers
// ============================================================

const MindGames = (() => {
    const STORAGE_KEY = 'mindgames_data';

    // -- Default data structure --
    const defaultData = () => ({
        userStats: {},
        settings: {
            darkMode: true,
            soundEnabled: true
        },
        history: [],       // Array of { gameId, score, date, duration }
        streaks: {
            current: 0,
            best: 0,
            lastPlayedDate: null
        }
    });

    // -- Storage Read/Write --
    function loadData() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                // Merge with defaults to handle schema upgrades
                return { ...defaultData(), ...parsed };
            }
        } catch (e) {
            console.warn('MindGames: Failed to load data, resetting.', e);
        }
        return defaultData();
    }

    function saveData(data) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            console.error('MindGames: Failed to save data.', e);
        }
    }

    // -- Public API --

    function getStats() {
        return loadData().userStats;
    }

    function getGameStats(gameId) {
        const data = loadData();
        return data.userStats[gameId] || {
            highScore: 0,
            totalScore: 0,
            plays: 0,
            lastPlayed: null,
            bestTime: null,
            averageScore: 0
        };
    }

    function saveScore(gameId, score, duration) {
        const data = loadData();
        const today = new Date().toISOString().split('T')[0];

        // Init game stats if needed
        if (!data.userStats[gameId]) {
            data.userStats[gameId] = {
                highScore: 0,
                totalScore: 0,
                plays: 0,
                lastPlayed: null,
                bestTime: null,
                averageScore: 0
            };
        }

        const gs = data.userStats[gameId];
        gs.plays += 1;
        gs.totalScore += score;
        gs.averageScore = Math.round(gs.totalScore / gs.plays);
        gs.lastPlayed = today;
        if (score > gs.highScore) gs.highScore = score;
        if (duration && (!gs.bestTime || duration < gs.bestTime)) {
            gs.bestTime = duration;
        }

        // Update history (keep last 100 entries)
        data.history.unshift({ gameId, score, date: new Date().toISOString(), duration });
        if (data.history.length > 100) data.history = data.history.slice(0, 100);

        // Update streaks
        updateStreak(data, today);

        saveData(data);
        return gs;
    }

    function updateStreak(data, today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        if (data.streaks.lastPlayedDate === today) {
            // Already played today, no change
            return;
        } else if (data.streaks.lastPlayedDate === yesterdayStr) {
            // Consecutive day
            data.streaks.current += 1;
        } else if (data.streaks.lastPlayedDate !== today) {
            // Streak broken (or first play)
            data.streaks.current = 1;
        }

        data.streaks.lastPlayedDate = today;
        if (data.streaks.current > data.streaks.best) {
            data.streaks.best = data.streaks.current;
        }
    }

    function getStreaks() {
        return loadData().streaks;
    }

    function getHistory(limit = 20) {
        return loadData().history.slice(0, limit);
    }

    function getSettings() {
        return loadData().settings;
    }

    function updateSettings(newSettings) {
        const data = loadData();
        data.settings = { ...data.settings, ...newSettings };
        saveData(data);
    }

    function getTotalPlays() {
        const stats = getStats();
        return Object.values(stats).reduce((sum, g) => sum + g.plays, 0);
    }

    function getOverallAverage() {
        const stats = getStats();
        const entries = Object.values(stats).filter(g => g.plays > 0);
        if (entries.length === 0) return 0;
        const total = entries.reduce((sum, g) => sum + g.averageScore, 0);
        return Math.round(total / entries.length);
    }

    function clearAllData() {
        localStorage.removeItem(STORAGE_KEY);
    }

    // -- Game Registry --
    const GAMES = [
        {
            id: 'memory-match',
            name: 'Memory Match',
            description: 'Flip cards and find matching pairs. Train your visual memory.',
            icon: '🧠',
            color: '#00d2ff',
            gradient: 'linear-gradient(135deg, #00d2ff, #3a7bd5)',
            category: 'Memory',
            path: 'games/memory-match/index.html'
        },
        {
            id: 'math-speed',
            name: 'Math Speed',
            description: 'Solve arithmetic problems as fast as you can. Sharpen mental math.',
            icon: '⚡',
            color: '#f9c74f',
            gradient: 'linear-gradient(135deg, #f9c74f, #f3722c)',
            category: 'Math',
            path: 'games/math-speed/index.html'
        },
        {
            id: 'reaction-time',
            name: 'Reaction Time',
            description: 'Test your reflexes. Click as fast as you can when the screen changes.',
            icon: '🎯',
            color: '#ff006e',
            gradient: 'linear-gradient(135deg, #ff006e, #8338ec)',
            category: 'Reflex',
            path: 'games/reaction-time/index.html'
        }
    ];

    function getGames() {
        return GAMES;
    }

    function getGameInfo(gameId) {
        return GAMES.find(g => g.id === gameId) || null;
    }

    // -- Formatting helpers --
    function formatTime(ms) {
        if (ms < 1000) return `${ms}ms`;
        return `${(ms / 1000).toFixed(2)}s`;
    }

    function formatDate(isoString) {
        const d = new Date(isoString);
        return d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });
    }

    function timeAgo(isoString) {
        const diff = Date.now() - new Date(isoString).getTime();
        const mins = Math.floor(diff / 60000);
        if (mins < 1) return 'Just now';
        if (mins < 60) return `${mins}m ago`;
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return `${hrs}h ago`;
        const days = Math.floor(hrs / 24);
        return `${days}d ago`;
    }

    return {
        getStats, getGameStats, saveScore, getStreaks, getHistory,
        getSettings, updateSettings, getTotalPlays, getOverallAverage,
        clearAllData, getGames, getGameInfo, formatTime, formatDate, timeAgo
    };
})();
