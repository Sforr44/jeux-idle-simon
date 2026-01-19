// Game variables
let coins = parseInt(localStorage.getItem('coins')) || 0;
let cps = parseInt(localStorage.getItem('cps')) || 0;
let clickValue = parseInt(localStorage.getItem('clickValue')) || 1;
let prestigeMultiplier = parseInt(localStorage.getItem('prestigeMultiplier')) || 1;
let prestigeLevel = parseInt(localStorage.getItem('prestigeLevel')) || 0;
let prestigePoints = parseInt(localStorage.getItem('prestigePoints')) || 0;

// Upgrade counts
let autoClickers = parseInt(localStorage.getItem('autoClickers')) || 0;
let multipliers = parseInt(localStorage.getItem('multipliers')) || 0;
let superClickers = parseInt(localStorage.getItem('superClickers')) || 0;
let megaClickers = parseInt(localStorage.getItem('megaClickers')) || 0;
let factories = parseInt(localStorage.getItem('factories')) || 0;

// Statistics
let totalClicks = parseInt(localStorage.getItem('totalClicks')) || 0;
let totalCoinsEarned = parseInt(localStorage.getItem('totalCoinsEarned')) || 0;
let playtime = parseInt(localStorage.getItem('playtime')) || 0;
let upgradesBought = parseInt(localStorage.getItem('upgradesBought')) || 0;
let maxCps = parseInt(localStorage.getItem('maxCps')) || 0;
let lastSaveTime = parseInt(localStorage.getItem('lastSaveTime')) || Date.now();

// Achievements
let achievements = JSON.parse(localStorage.getItem('achievements')) || {
    'first-click': { completed: false, progress: 0, max: 1 },
    'click-master': { completed: false, progress: 0, max: 1000 },
    'shopper': { completed: false, progress: 0, max: 10 },
    'millionaire': { completed: false, progress: 0, max: 1000000 }
};

// DOM elements
const coinsDisplay = document.getElementById('coins');
const cpsDisplay = document.getElementById('cps');
const clickBtn = document.getElementById('click-btn');
const menuBtns = document.querySelectorAll('.menu-btn');
const sections = document.querySelectorAll('.section');
const buyBtns = document.querySelectorAll('.buy-btn');
const prestigeBtn = document.getElementById('prestige-action-btn');
const resetBtn = document.getElementById('reset-btn');

// Upgrade costs with more aggressive scaling
const upgradeCosts = {
    'auto-clicker': parseInt(localStorage.getItem('cost-auto-clicker')) || 10,
    'multiplier': parseInt(localStorage.getItem('cost-multiplier')) || 50,
    'super-clicker': parseInt(localStorage.getItem('cost-super-clicker')) || 100,
    'mega-clicker': parseInt(localStorage.getItem('cost-mega-clicker')) || 500,
    'factory': parseInt(localStorage.getItem('cost-factory')) || 1000
};

// Menu navigation
menuBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        menuBtns.forEach(b => b.classList.remove('active'));
        sections.forEach(s => s.classList.remove('active'));
        btn.classList.add('active');
        const sectionId = btn.id.replace('-btn', '-section');
        document.getElementById(sectionId).classList.add('active');
    });
});

// Click button functionality with animations
clickBtn.addEventListener('click', () => {
    coins += clickValue * prestigeMultiplier;
    totalClicks++;
    totalCoinsEarned += clickValue * prestigeMultiplier;

    // Add click animation
    clickBtn.classList.add('click-animation');
    setTimeout(() => clickBtn.classList.remove('click-animation'), 200);

    // Create floating coin effect
    createFloatingCoin(clickBtn);

    updateDisplay();
    updateBuyButtons();
    checkAchievements();
    updateStats();
});

// Buy upgrade functionality
buyBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const upgrade = btn.parentElement.dataset.id;
        const cost = upgradeCosts[upgrade];

        if (coins >= cost) {
            coins -= cost;
            applyUpgrade(upgrade);
            upgradesBought++;
            updateDisplay();
            updateBuyButtons();
            checkAchievements();
            updateStats();
            saveGame();
        }
    });
});

// Prestige button functionality
prestigeBtn.addEventListener('click', () => {
    if (coins >= 1000000) {
        prestigeLevel++;
        prestigePoints += Math.floor(Math.log10(coins) - 5); // Points based on coins beyond 1M
        prestigeMultiplier *= 1.5; // 50% bonus per prestige

        // Reset game but keep prestige
        coins = 0;
        cps = 0;
        clickValue = 1;
        autoClickers = 0;
        multipliers = 0;
        superClickers = 0;
        megaClickers = 0;
        factories = 0;

        // Reset upgrade costs
        upgradeCosts['auto-clicker'] = 10;
        upgradeCosts['multiplier'] = 50;
        upgradeCosts['super-clicker'] = 100;
        upgradeCosts['mega-clicker'] = 500;
        upgradeCosts['factory'] = 1000;

        updateDisplay();
        updateBuyButtons();
        updatePrestigeDisplay();
        saveGame();
    }
});

// Reset button functionality
resetBtn.addEventListener('click', () => {
    if (confirm('Êtes-vous sûr de vouloir recommencer le jeu ? Toutes vos données seront perdues !')) {
        // Clear all localStorage
        localStorage.clear();

        // Reload the page to restart the game
        location.reload();
    }
});

// Apply upgrade effects
function applyUpgrade(upgrade) {
    switch (upgrade) {
        case 'auto-clicker':
            autoClickers++;
            cps += 1 * prestigeMultiplier;
            break;
        case 'multiplier':
            multipliers++;
            clickValue *= 2;
            break;
        case 'super-clicker':
            superClickers++;
            cps += 5 * prestigeMultiplier;
            break;
        case 'mega-clicker':
            megaClickers++;
            cps += 20 * prestigeMultiplier;
            break;
        case 'factory':
            factories++;
            cps += 100 * prestigeMultiplier;
            break;
    }
    // More aggressive price scaling
    upgradeCosts[upgrade] = Math.floor(upgradeCosts[upgrade] * 3.5);
}

// Create floating coin animation
function createFloatingCoin(element) {
    const coin = document.createElement('div');
    coin.className = 'floating-coin';
    coin.textContent = '+' + (clickValue * prestigeMultiplier);
    coin.style.left = (element.offsetLeft + element.offsetWidth / 2) + 'px';
    coin.style.top = (element.offsetTop + element.offsetHeight / 2) + 'px';
    document.body.appendChild(coin);

    setTimeout(() => {
        document.body.removeChild(coin);
    }, 1000);
}

// Check achievements
function checkAchievements() {
    // First click
    if (totalClicks >= 1 && !achievements['first-click'].completed) {
        achievements['first-click'].completed = true;
        achievements['first-click'].progress = 1;
        coins += 1;
        showAchievementNotification('Premier Clic');
    }

    // Click master
    achievements['click-master'].progress = Math.min(totalClicks, 1000);
    if (totalClicks >= 1000 && !achievements['click-master'].completed) {
        achievements['click-master'].completed = true;
        clickValue *= 2;
        showAchievementNotification('Maître des Clics');
    }

    // Shopper
    achievements['shopper'].progress = Math.min(upgradesBought, 10);
    if (upgradesBought >= 10 && !achievements['shopper'].completed) {
        achievements['shopper'].completed = true;
        coins += 100;
        showAchievementNotification('Acheteur Compulsif');
    }

    // Millionaire
    achievements['millionaire'].progress = Math.min(coins, 1000000);
    if (coins >= 1000000 && !achievements['millionaire'].completed) {
        achievements['millionaire'].completed = true;
        cps *= 5;
        showAchievementNotification('Millionnaire');
    }

    updateAchievementsDisplay();
}

// Show achievement notification
function showAchievementNotification(name) {
    // Simple alert for now - could be enhanced with better notifications
    alert(`Succès débloqué : ${name}!`);
}

// Update display
function updateDisplay() {
    coinsDisplay.textContent = Math.floor(coins).toLocaleString();
    cpsDisplay.textContent = cps.toLocaleString();
    maxCps = Math.max(maxCps, cps);
}

// Update buy buttons
function updateBuyButtons() {
    buyBtns.forEach(btn => {
        const upgrade = btn.parentElement.dataset.id;
        const cost = upgradeCosts[upgrade];
        const costSpan = btn.parentElement.querySelector('.cost');
        costSpan.textContent = cost.toLocaleString();

        if (coins >= cost) {
            btn.disabled = false;
        } else {
            btn.disabled = true;
        }
    });
}

// Update achievements display
function updateAchievementsDisplay() {
    Object.keys(achievements).forEach(id => {
        const achievement = achievements[id];
        const element = document.querySelector(`[data-id="${id}"]`);
        if (element) {
            const progressFill = element.querySelector('.progress-fill');
            const percentage = (achievement.progress / achievement.max) * 100;
            progressFill.style.width = percentage + '%';

            if (achievement.completed) {
                element.classList.add('completed');
            }
        }
    });
}

// Update stats display
function updateStats() {
    document.getElementById('total-clicks').textContent = totalClicks.toLocaleString();
    document.getElementById('total-coins-earned').textContent = totalCoinsEarned.toLocaleString();
    document.getElementById('playtime').textContent = formatTime(playtime);
    document.getElementById('upgrades-bought').textContent = upgradesBought.toLocaleString();
    document.getElementById('max-cps').textContent = maxCps.toLocaleString();
}

// Update prestige display
function updatePrestigeDisplay() {
    document.getElementById('prestige-level').textContent = prestigeLevel;
    document.getElementById('prestige-multiplier').textContent = prestigeMultiplier.toFixed(1);
    document.getElementById('prestige-points').textContent = prestigePoints;
    document.getElementById('prestige-requirement').textContent = '1 000 000';

    prestigeBtn.disabled = coins < 1000000;
}

// Format time display
function formatTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
        return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
        return `${minutes}m ${secs}s`;
    } else {
        return `${secs}s`;
    }
}

// Calculate offline progress
function calculateOfflineProgress() {
    const now = Date.now();
    const timeDiff = Math.floor((now - lastSaveTime) / 1000); // seconds
    const maxOfflineTime = 8 * 3600; // 8 hours max
    const offlineTime = Math.min(timeDiff, maxOfflineTime);

    if (offlineTime > 60) { // Only if offline for more than 1 minute
        const offlineCoins = cps * offlineTime;
        coins += offlineCoins;
        totalCoinsEarned += offlineCoins;

        alert(`Vous étiez absent pendant ${formatTime(offlineTime)} et avez gagné ${offlineCoins.toLocaleString()} pièces !`);
    }
}

// Passive income and timers
setInterval(() => {
    coins += cps;
    totalCoinsEarned += cps;
    playtime++;
    updateDisplay();
    updateBuyButtons();
    updateStats();
}, 1000);

// Auto-save every 5 seconds
setInterval(() => {
    saveGame();
}, 5000);

// Save on page unload (refresh/close)
window.addEventListener('beforeunload', () => {
    saveGame();
});

// Save game state
function saveGame() {
    localStorage.setItem('coins', coins);
    localStorage.setItem('cps', cps);
    localStorage.setItem('clickValue', clickValue);
    localStorage.setItem('prestigeMultiplier', prestigeMultiplier);
    localStorage.setItem('prestigeLevel', prestigeLevel);
    localStorage.setItem('prestigePoints', prestigePoints);
    localStorage.setItem('autoClickers', autoClickers);
    localStorage.setItem('multipliers', multipliers);
    localStorage.setItem('superClickers', superClickers);
    localStorage.setItem('megaClickers', megaClickers);
    localStorage.setItem('factories', factories);
    localStorage.setItem('totalClicks', totalClicks);
    localStorage.setItem('totalCoinsEarned', totalCoinsEarned);
    localStorage.setItem('playtime', playtime);
    localStorage.setItem('upgradesBought', upgradesBought);
    localStorage.setItem('maxCps', maxCps);
    localStorage.setItem('achievements', JSON.stringify(achievements));
    localStorage.setItem('lastSaveTime', Date.now());

    // Save upgrade costs
    Object.keys(upgradeCosts).forEach(key => {
        localStorage.setItem('cost-' + key, upgradeCosts[key]);
    });
}

// Initial setup
calculateOfflineProgress();
updateDisplay();
updateBuyButtons();
updateAchievementsDisplay();
updateStats();
updatePrestigeDisplay();
