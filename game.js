/**
 * 心忆配对 - H5游戏页面逻辑
 */

let _gameCore = null;
let _audioManager = null;
let _achievementManager = null;
let _timerInterval = null;

window.onload = function() {
  console.log('Window loaded, initializing game...');
  
  try {
    console.log('GameConfig:', window.GameConfig);
    
    _audioManager = new AudioManager();
    console.log('AudioManager initialized');
    
    _achievementManager = new AchievementManager();
    console.log('AchievementManager initialized');

    const params = new URLSearchParams(window.location.search);
    const difficulty = params.get('difficulty') || 'easy';
    console.log('Difficulty:', difficulty);

    initGame(difficulty);
  } catch (error) {
    console.error('Error during initialization:', error);
    alert('初始化失败: ' + error.message);
  }
};

function initGame(difficulty) {
  console.log('initGame called with difficulty:', difficulty);
  
  _gameCore = new MemoryGame(difficulty, false);
  console.log('MemoryGame initialized');
  
  updatePageData();
  console.log('Page data updated');
  
  renderCards();
  console.log('Cards rendered');
  
  updateStreak();
  console.log('Streak updated');
  
  updateTimedModeUI();
  console.log('Timed mode UI updated');
  
  startTimer();
  console.log('Timer started');
}

function updatePageData() {
  const state = _gameCore.getGameState();

  document.getElementById('remaining-flips').textContent = state.remainingFlips;
  document.getElementById('matched-pairs').innerHTML = `${state.matchedPairs}/<span id="total-pairs">${state.totalPairs}</span>`;
  document.getElementById('difficulty-badge').textContent = state.difficultyName + '模式';

  if (state.isTimedMode) {
    updateTimerDisplay();
  }

  if (state.gameStatus !== 'playing') {
    stopTimer();
    showResult(state.gameStatus);
  }
}

function updateTimedModeUI() {
  const state = _gameCore.getGameState();

  if (state.isTimedMode) {
    document.getElementById('timer-box').style.display = 'block';
    document.getElementById('hint-box').style.display = 'none'; // 计时模式不显示提示按钮
    document.getElementById('flips-box').style.display = 'none';
  } else {
    document.getElementById('timer-box').style.display = 'none';
    document.getElementById('hint-box').style.display = 'block'; // 普通模式显示提示按钮
    document.getElementById('flips-box').style.display = 'block';
  }
}

function startTimer() {
  stopTimer();

  const state = _gameCore.getGameState();
  if (!state.isTimedMode || state.gameStatus !== 'playing') {
    return;
  }

  _timerInterval = setInterval(() => {
    const currentState = _gameCore.getGameState();

    if (currentState.gameStatus !== 'playing') {
      stopTimer();
      return;
    }

    _gameCore.updateTime();
    updateTimerDisplay();

    const remainingTime = _gameCore.getRemainingTime();
    if (remainingTime <= 0) {
      stopTimer();
      showResult('timeup');
    }
  }, 1000);
}

function stopTimer() {
  if (_timerInterval) {
    clearInterval(_timerInterval);
    _timerInterval = null;
  }
}

function updateTimerDisplay() {
  const remaining = _gameCore.getRemainingTime();
  if (remaining === null) return;

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;

  const timeEl = document.getElementById('remaining-time');
  timeEl.textContent = timeStr;

  if (remaining <= 30) {
    timeEl.classList.add('time-warning');
  } else {
    timeEl.classList.remove('time-warning');
  }
}

function updateStreak() {
  const streak = _achievementManager.getStreak();
  document.getElementById('streak-count').textContent = streak;
}

function renderCards() {
  console.log('renderCards called');
  
  if (!_gameCore) {
    console.error('_gameCore is null');
    return;
  }
  
  const cards = _gameCore.getCards();
  console.log('Cards array:', cards);
  
  const container = document.getElementById('cards-container');
  if (!container) {
    console.error('cards-container element not found');
    return;
  }
  
  const state = _gameCore.getGameState();
  console.log('Game state:', state);
  
  container.className = `cards-container ${state.difficulty}`;
  
  console.log('Rendering cards:', cards.length, 'cards');

  let html = '';
  cards.forEach((card, index) => {
    const isFlipped = card.isFlipped ? 'flipped' : '';
    const isMatched = card.isMatched ? 'matched' : '';

    html += `
      <div class="card-wrapper" data-index="${index}" onclick="onCardTap(${index})">
        <div class="card ${isFlipped}">
          <div class="card-back">
            <span>💕</span>
          </div>
          <div class="card-front">
            <div class="card-emoji">${card.pattern}</div>
            <div class="card-text">${card.text}</div>
          </div>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
  console.log('Cards rendered successfully');
}

function onCardTap(cardIndex) {
  const currentState = _gameCore.getGameState();

  if (currentState.gameStatus !== 'playing') {
    return;
  }

  if (currentState.isLocked) {
    showToast('请稍候...');
    return;
  }

  const cards = _gameCore.getCards();
  const card = cards[cardIndex];

  if (!card) {
    return;
  }

  if (card.isFlipped || card.isMatched) {
    return;
  }

  _audioManager.playFlip();

  const result = _gameCore.flipCard(cardIndex);

  if (result.success) {
    renderCards();

    const cardWrapper = document.querySelector(`[data-index="${cardIndex}"]`);
    if (cardWrapper) {
      cardWrapper.classList.add('flip-animation');
      setTimeout(() => cardWrapper.classList.remove('flip-animation'), 300);
    }

    updatePageData();

    if (result.gameStatus !== 'playing') {
      stopTimer();
      if (result.gameStatus === 'won') {
        _audioManager.playWin();
        createCelebration();
      } else if (result.gameStatus === 'lost') {
        _audioManager.playLose();
      }

      setTimeout(() => {
        showResult(result.gameStatus);
      }, 500);
      return;
    }

    if (result.isLocked) {
      setTimeout(() => {
        const newState = _gameCore.getGameState();

        if (newState.matchedPairs > currentState.matchedPairs) {
          _audioManager.playMatchSuccess();
          showMatchSuccessAnimation();
        } else {
          _audioManager.playMatchFail();
          showMatchFailAnimation();
        }

        renderCards();
        updatePageData();

        if (newState.gameStatus === 'lost') {
          stopTimer();
          setTimeout(() => {
            showResult('lost');
          }, 300);
        }
      }, _gameCore.getConfig().game.flipBackDelay + 100);
    } else {
      if (currentState.matchedPairs < result.matchedPairs) {
        _audioManager.playMatchSuccess();
        showMatchSuccessAnimation();
      }
    }
  }
}

function useHint() {
  const currentState = _gameCore.getGameState();

  if (currentState.gameStatus !== 'playing') {
    return;
  }

  if (currentState.isLocked) {
    showToast('请稍候...');
    return;
  }

  if (currentState.isTimedMode) {
    showToast('计时模式不支持提示功能');
    return;
  }

  _audioManager.playClick();

  const result = _gameCore.useHint();

  if (result.success) {
    renderCards();

    result.hintIndices.forEach(index => {
      const wrapper = document.querySelector(`[data-index="${index}"]`);
      if (wrapper) {
        wrapper.classList.add('hint-glow');
        setTimeout(() => wrapper.classList.remove('hint-glow'), 1500);
      }
    });

    updatePageData();
    showToast('💡 提示：查看配对后请记住哦～');
  } else {
    showToast('无法使用提示');
  }
}

function showMatchSuccessAnimation() {
  const container = document.getElementById('cards-container');
  container.classList.add('match-success-shake');

  const cards = _gameCore.getCards();
  cards.forEach((card, index) => {
    if (card.isMatched) {
      const wrapper = document.querySelector(`[data-index="${index}"]`);
      if (wrapper) {
        wrapper.classList.add('glow-effect');
      }
    }
  });

  setTimeout(() => {
    container.classList.remove('match-success-shake');
  }, 500);
}

function showMatchFailAnimation() {
  const container = document.getElementById('cards-container');
  container.classList.add('match-fail-shake');

  setTimeout(() => {
    container.classList.remove('match-fail-shake');
  }, 500);
}

function createCelebration() {
  const container = document.getElementById('particles-container');
  const emojis = ['💕', '💖', '💗', '💘', '💝', '✨', '🌟', '💫'];

  for (let i = 0; i < 30; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    particle.style.left = Math.random() * 100 + 'vw';
    particle.style.animationDelay = Math.random() * 2 + 's';
    particle.style.fontSize = (Math.random() * 20 + 20) + 'px';
    container.appendChild(particle);

    setTimeout(() => particle.remove(), 3000);
  }
}

function showResult(status) {
  const overlay = document.getElementById('result-overlay');
  const icon = document.getElementById('result-icon');
  const title = document.getElementById('result-title');
  const message = document.getElementById('result-message');
  const finalMatched = document.getElementById('final-matched');
  const finalFlips = document.getElementById('final-flips');
  const finalFlipsLabel = document.getElementById('final-flips-label');

  const state = _gameCore.getGameState();

  if (status === 'won') {
    icon.textContent = '🎉';
    title.textContent = '恭喜通关！';
    message.textContent = '爱是用心记住，所以你赢啦～';
  } else if (status === 'timeup') {
    icon.textContent = '⏱️';
    title.textContent = '时间到！';
    message.textContent = '再快一点就能赢啦～';
  } else {
    icon.textContent = '💪';
    title.textContent = '再接再厉';
    message.textContent = '没关系，爱本来就需要多一点耐心呀';
  }

  finalMatched.textContent = state.matchedPairs;

  if (state.isTimedMode) {
    const elapsed = state.elapsedTime;
    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;
    finalFlips.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    finalFlipsLabel.textContent = '用时';
  } else {
    finalFlips.textContent = state.remainingFlips;
    finalFlipsLabel.textContent = '剩余翻牌';
  }

  const newAchievements = _achievementManager.checkGameResult(
    state.difficulty,
    status === 'timeup' ? 'won' : status,
    state.remainingFlips,
    state.totalPairs
  );

  const achievementsSection = document.getElementById('achievements-section');
  const newAchievementsContainer = document.getElementById('new-achievements');

  if (newAchievements.length > 0) {
    achievementsSection.style.display = 'block';
    newAchievementsContainer.innerHTML = newAchievements.map(ach => `
      <div class="achievement-badge new">
        <span class="achievement-icon">${ach.icon}</span>
        <span class="achievement-name">${ach.name}</span>
      </div>
    `).join('');
  } else {
    achievementsSection.style.display = 'none';
  }

  overlay.style.display = 'flex';
}

function showAllAchievements() {
  _audioManager.playClick();

  const achievements = _achievementManager.getAllAchievements();
  const listContainer = document.getElementById('achievements-list');

  listContainer.innerHTML = achievements.map(ach => `
    <div class="achievement-item ${ach.unlocked ? 'unlocked' : 'locked'}">
      <div class="achievement-icon">${ach.icon}</div>
      <div class="achievement-info">
        <div class="achievement-name">${ach.name}</div>
        <div class="achievement-desc">${ach.desc}</div>
      </div>
      ${ach.unlocked ? '<div class="achievement-check">✓</div>' : '<div class="achievement-lock">🔒</div>'}
    </div>
  `).join('');

  document.getElementById('achievements-overlay').style.display = 'flex';
}

function closeAchievementsModal() {
  _audioManager.playClick();
  document.getElementById('achievements-overlay').style.display = 'none';
}

function restartGame() {
  _audioManager.playClick();

  stopTimer();
  _gameCore.restart();

  document.getElementById('result-overlay').style.display = 'none';
  updatePageData();
  updateStreak();
  updateTimedModeUI();
  renderCards();
  startTimer();

  showToast('游戏已重置');
}

function goBack() {
  stopTimer();
  _audioManager.playClick();
  window.location.href = 'index.html';
}

function toggleSound() {
  const enabled = _audioManager.toggleSounds();
  const btn = document.getElementById('sound-btn');
  btn.textContent = enabled ? '🔊' : '🔇';
  showToast(enabled ? '音效已开启' : '音效已关闭');
}

function showToast(message, duration = 2000) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, duration);
}