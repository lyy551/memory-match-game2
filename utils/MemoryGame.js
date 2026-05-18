/**
 * 心忆配对游戏核心类 - H5版本
 */

class MemoryGame {
  constructor(difficulty = 'easy', forceNewGame = false) {
    this._config = window.GameConfig;
    console.log('MemoryGame config:', this._config);
    this._difficulty = difficulty;
    this._cards = [];
    this._flippedCards = [];
    this._matchedPairs = 0;
    this._remainingFlips = 0;
    this._isLocked = false;
    this._gameStatus = 'playing';
    this._startTime = null;
    this._elapsedTime = 0;
    this._hintsUsed = 0;

    if (forceNewGame) {
      this.clearSaveData();
      this._resetGame();
    } else {
      this._initFromStorage();
    }
  }

  _initFromStorage() {
    try {
      const storageKey = this._getStorageKey();
      const stored = localStorage.getItem(storageKey);

      if (stored) {
        const data = JSON.parse(stored);

        if (data.version === this._config.storage.version) {
          const difficultyConfig = this._getDifficultyConfig();
          const expectedCards = difficultyConfig.totalCards;

          if (data.cards &&
              data.cards.length === expectedCards &&
              data.gameStatus === 'playing') {

            const cards = JSON.parse(JSON.stringify(data.cards));
            let hasInvalidState = false;

            cards.forEach(card => {
              if (!card.isMatched) {
                if (card.isFlipped) {
                  hasInvalidState = true;
                }
                card.isFlipped = false;
              } else {
                card.isFlipped = true;
              }
            });

            this._cards = cards;
            this._matchedPairs = data.matchedPairs || 0;
            this._remainingFlips = difficultyConfig.maxFlips;
            this._gameStatus = 'playing';
            this._isLocked = false;
            this._flippedCards = [];
            this._startTime = data.startTime || null;
            this._elapsedTime = data.elapsedTime || 0;
            this._hintsUsed = data.hintsUsed || 0;

            if (hasInvalidState) {
              this._saveToStorage();
            }

            return;
          }
        }
      }
    } catch (e) {
      console.warn('读取存档失败，使用新游戏状态', e);
    }

    this._resetGame();
  }

  _getStorageKey() {
    return this._config.storage.keyPrefix + this._difficulty;
  }

  _resetGame() {
    this._cards = [];
    this._flippedCards = [];
    this._matchedPairs = 0;
    this._remainingFlips = this._getDifficultyConfig().maxFlips;
    this._isLocked = false;
    this._gameStatus = 'playing';
    this._startTime = this._isTimedMode() ? Date.now() : null;
    this._elapsedTime = 0;
    this._hintsUsed = 0;
    this._generateCards();
    this._saveToStorage();
  }

  _isTimedMode() {
    return this._getDifficultyConfig().isTimed === true;
  }

  _getTimeLimit() {
    return this._getDifficultyConfig().timeLimit || 120;
  }

  _getDifficultyConfig() {
    return this._config.difficulties[this._difficulty] || this._config.difficulties.easy;
  }

  _generateCards() {
    console.log('_generateCards called');
    
    const difficultyConfig = this._getDifficultyConfig();
    console.log('Difficulty config:', difficultyConfig);
    
    const totalPairs = difficultyConfig.totalPairs;
    const patterns = this._config.patterns;
    const cardTexts = this._config.cardTexts;
    
    console.log('Patterns:', patterns);
    console.log('Card texts:', cardTexts);
    console.log('Total pairs:', totalPairs);

    this._cards = [];

    for (let i = 0; i < totalPairs; i++) {
      const patternIndex = i % patterns.length;
      const textIndex = i % cardTexts.length;

      this._cards.push({
        id: i * 2,
        pairId: i,
        pattern: patterns[patternIndex],
        text: cardTexts[textIndex],
        isFlipped: false,
        isMatched: false
      });
      this._cards.push({
        id: i * 2 + 1,
        pairId: i,
        pattern: patterns[patternIndex],
        text: cardTexts[textIndex],
        isFlipped: false,
        isMatched: false
      });
    }

    console.log('Cards generated before shuffle:', this._cards.length, 'cards');
    
    this._shuffleCards();
    
    console.log('Cards after shuffle:', this._cards.length, 'cards');
  }

  _shuffleCards() {
    const cards = this._cards;
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
  }

  _saveToStorage() {
    try {
      const storageKey = this._getStorageKey();
      const data = {
        version: this._config.storage.version,
        cards: JSON.parse(JSON.stringify(this._cards)),
        matchedPairs: this._matchedPairs,
        remainingFlips: this._remainingFlips,
        gameStatus: this._gameStatus,
        startTime: this._startTime,
        elapsedTime: this._elapsedTime,
        hintsUsed: this._hintsUsed
      };
      localStorage.setItem(storageKey, JSON.stringify(data));
    } catch (e) {
      console.warn('保存存档失败', e);
    }
  }

  flipCard(cardIndex) {
    if (this._gameStatus !== 'playing') {
      return { success: false, reason: 'game ended' };
    }

    if (this._isLocked) {
      return { success: false, reason: 'locked' };
    }

    if (cardIndex < 0 || cardIndex >= this._cards.length) {
      return { success: false, reason: 'invalid index' };
    }

    const card = this._cards[cardIndex];

    if (!card) {
      return { success: false, reason: 'card not found' };
    }

    if (card.isFlipped || card.isMatched) {
      return { success: false, reason: 'already flipped or matched' };
    }

    if (this._flippedCards.length >= 2) {
      return { success: false, reason: 'max flipped' };
    }

    if (!this._isTimedMode()) {
      if (this._remainingFlips <= 0) {
        return { success: false, reason: 'no flips left' };
      }
      this._remainingFlips--;
    }

    card.isFlipped = true;
    this._flippedCards.push(cardIndex);

    if (this._flippedCards.length === 2) {
      this._checkMatch();
    }

    this._saveToStorage();
    return this._getResult();
  }

  useHint() {
    if (this._gameStatus !== 'playing') {
      return { success: false, reason: 'game ended' };
    }

    if (this._isLocked) {
      return { success: false, reason: 'locked' };
    }

    if (!this._isTimedMode()) {
      if (this._remainingFlips <= 0) {
        return { success: false, reason: 'no flips left' };
      }
      this._remainingFlips -= this._config.game.hintCost;
    }

    this._hintsUsed++;

    const unmatchedCards = this._cards.filter(c => !c.isMatched);
    if (unmatchedCards.length < 2) {
      return { success: false, reason: 'no unmatched pairs' };
    }

    const firstCard = unmatchedCards[0];
    const secondCard = unmatchedCards.find(c =>
      c.pairId === firstCard.pairId && c.id !== firstCard.id
    );

    if (!secondCard) {
      return { success: false, reason: 'pair not found' };
    }

    const firstIndex = this._cards.findIndex(c => c.id === firstCard.id);
    const secondIndex = this._cards.findIndex(c => c.id === secondCard.id);

    firstCard.isFlipped = true;
    secondCard.isFlipped = true;

    setTimeout(() => {
      if (!firstCard.isMatched) firstCard.isFlipped = false;
      if (!secondCard.isMatched) secondCard.isFlipped = false;
      this._saveToStorage();
    }, 1500);

    this._saveToStorage();
    return {
      success: true,
      hintIndices: [firstIndex, secondIndex],
      remainingFlips: this._remainingFlips,
      matchedPairs: this._matchedPairs,
      gameStatus: this._gameStatus
    };
  }

  _checkMatch() {
    if (this._flippedCards.length !== 2) {
      return;
    }

    const [firstIndex, secondIndex] = this._flippedCards;
    const firstCard = this._cards[firstIndex];
    const secondCard = this._cards[secondIndex];

    if (!firstCard || !secondCard) {
      this._flippedCards = [];
      return;
    }

    if (firstCard.text === secondCard.text && firstCard.pattern === secondCard.pattern) {
      firstCard.isMatched = true;
      secondCard.isMatched = true;
      firstCard.isFlipped = true;
      secondCard.isFlipped = true;
      this._matchedPairs++;
      this._flippedCards = [];

      if (this._matchedPairs >= this._getDifficultyConfig().totalPairs) {
        this._gameStatus = 'won';
      }

      this._saveToStorage();
    } else {
      this._isLocked = true;

      setTimeout(() => {
        if (firstCard && !firstCard.isMatched) {
          firstCard.isFlipped = false;
        }
        if (secondCard && !secondCard.isMatched) {
          secondCard.isFlipped = false;
        }
        this._flippedCards = [];
        this._isLocked = false;

        if (!this._isTimedMode() &&
            this._remainingFlips <= 0 &&
            this._matchedPairs < this._getDifficultyConfig().totalPairs) {
          this._gameStatus = 'lost';
        }

        this._saveToStorage();
      }, this._config.game.flipBackDelay);
    }
  }

  updateTime() {
    if (!this._isTimedMode() || this._gameStatus !== 'playing') {
      return this._elapsedTime;
    }

    if (this._startTime) {
      this._elapsedTime = Math.floor((Date.now() - this._startTime) / 1000);
    }

    if (this._elapsedTime >= this._getTimeLimit()) {
      this._gameStatus = 'lost';
      this._saveToStorage();
    }

    return this._elapsedTime;
  }

  getRemainingTime() {
    if (!this._isTimedMode()) return null;
    const remaining = this._getTimeLimit() - this._elapsedTime;
    return Math.max(0, remaining);
  }

  _getResult() {
    return {
      success: true,
      remainingFlips: this._remainingFlips,
      matchedPairs: this._matchedPairs,
      gameStatus: this._gameStatus,
      isLocked: this._isLocked,
      elapsedTime: this._elapsedTime,
      hintsUsed: this._hintsUsed
    };
  }

  restart() {
    this.clearSaveData();
    this._resetGame();
  }

  getCards() {
    return JSON.parse(JSON.stringify(this._cards));
  }

  getGameState() {
    const difficultyConfig = this._getDifficultyConfig();
    return {
      remainingFlips: this._remainingFlips,
      matchedPairs: this._matchedPairs,
      totalPairs: difficultyConfig.totalPairs,
      totalCards: difficultyConfig.totalCards,
      gameStatus: this._gameStatus,
      isLocked: this._isLocked,
      difficulty: this._difficulty,
      difficultyName: difficultyConfig.name,
      gridCols: difficultyConfig.gridCols,
      isTimedMode: this._isTimedMode(),
      timeLimit: this._getTimeLimit(),
      elapsedTime: this._elapsedTime,
      remainingTime: this.getRemainingTime(),
      hintsUsed: this._hintsUsed
    };
  }

  getConfig() {
    return this._config;
  }

  hasSaveData() {
    try {
      const storageKey = this._getStorageKey();
      const stored = localStorage.getItem(storageKey);
      if (!stored) return false;
      const data = JSON.parse(stored);
      return data.version === this._config.storage.version &&
             data.gameStatus === 'playing' && data.matchedPairs > 0;
    } catch (e) {
      return false;
    }
  }

  clearSaveData() {
    try {
      const storageKey = this._getStorageKey();
      localStorage.removeItem(storageKey);
    } catch (e) {
      console.warn('清除存档失败', e);
    }
  }
}