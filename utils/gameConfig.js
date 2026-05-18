/**
 * 心忆配对游戏配置文件
 */

const GameConfig = {
  difficulties: {
    easy: {
      id: 'easy',
      name: '简单',
      description: '适合新手入门',
      totalPairs: 8,
      totalCards: 16,
      maxFlips: 20,
      gridCols: 4,
      isTimed: false
    },
    normal: {
      id: 'normal',
      name: '正常',
      description: '进阶休闲挑战',
      totalPairs: 12,
      totalCards: 24,
      maxFlips: 32,
      gridCols: 4,
      isTimed: false
    },
    hard: {
      id: 'hard',
      name: '困难',
      description: '高阶记忆挑战',
      totalPairs: 16,
      totalCards: 32,
      maxFlips: 45,
      gridCols: 4,
      isTimed: false
    },
    timed: {
      id: 'timed',
      name: '计时挑战',
      description: '2分钟内完成挑战',
      totalPairs: 12,
      totalCards: 24,
      maxFlips: 999,
      gridCols: 4,
      isTimed: true,
      timeLimit: 120
    }
  },

  game: {
    flipBackDelay: 1000,
    animationDuration: 300,
    cardGap: 12,
    borderRadius: 16,
    hintCost: 1
  },

  patterns: [
    '💕', '💖', '💗', '💘',
    '💝', '💞', '💟', '❣️'
  ],

  cardTexts: [
    '温柔', '陪伴', '理解', '包容',
    '珍惜', '守护', '偏爱', '心动'
  ],

  messages: {
    win: '爱是用心记住，所以你赢啦～',
    lose: '没关系，爱本来就需要多一点耐心呀',
    timeUp: '时间到啦，再接再厉！',
    title: '心忆配对',
    subtitle: '用心记忆，用心去爱',
    howToPlay: '点击卡片翻开，找到所有配对的爱心～'
  },

  colors: {
    primary: '#ff69b4',
    secondary: '#ffb6c1',
    background: '#ffeef8',
    text: '#333',
    success: '#ff1493',
    warning: '#ff4444',
    cardBack: '#ff69b4',
    cardFront: '#fff'
  },

  storage: {
    keyPrefix: 'memory_match_',
    version: '1.0'
  }
};

window.GameConfig = GameConfig;