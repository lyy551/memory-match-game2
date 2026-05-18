/**
 * 心忆配对 - H5首页逻辑
 */

let _audioManager = null;

document.addEventListener('DOMContentLoaded', function() {
  _audioManager = new AudioManager();
  checkSaveData();
});

function checkSaveData() {
  const difficulties = ['easy', 'normal', 'hard'];

  difficulties.forEach(difficulty => {
    const game = new MemoryGame(difficulty);
    const hasProgress = game.hasSaveData();

    const badge = document.getElementById(`${difficulty}-progress`);
    if (badge) {
      badge.style.display = hasProgress ? 'block' : 'none';
    }
  });
}

function selectDifficulty(difficulty) {
  if (_audioManager) {
    _audioManager.playClick();
  }
  window.location.href = `game.html?difficulty=${difficulty}`;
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
