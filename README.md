# 💕 心忆配对 - Memory Match Game

一款温馨浪漫的记忆配对 H5 小游戏，用心记住每一份爱～

## 🎮 游戏特色

- 🎯 **四种难度模式** - 简单、正常、困难、计时挑战
- 🏆 **成就系统** - 初次通关、完美通关、记忆大师、连胜达人
- ⏱️ **计时挑战** - 2分钟限时挑战模式
- 💡 **提示功能** - 帮助卡关玩家（非计时模式）
- 🎵 **音效系统** - 翻牌、配对成功/失败音效
- 💾 **本地存储** - 自动保存游戏进度和成就

## 📱 难度设置

| 难度 | 卡片对数 | 翻牌次数 | 时间限制 |
|------|----------|----------|----------|
| 简单 | 8对 | 20次 | 无 |
| 正常 | 12对 | 32次 | 无 |
| 困难 | 16对 | 45次 | 无 |
| 计时挑战 | 12对 | 不限 | 2分钟 |

## 🏆 成就系统

| 成就 | 图标 | 解锁条件 |
|------|------|----------|
| 初次通关 | 🌟 | 首次通关任意难度 |
| 完美通关 | 💎 | 用最少翻牌次数通关 |
| 记忆大师 | 🧠 | 困难难度通关 |
| 连胜达人 | 🔥 | 连续通关3次 |

## 🛠️ 技术栈

- **前端**: HTML5 + CSS3 + JavaScript (ES6+)
- **样式**: CSS Grid + Flexbox + 动画效果
- **音频**: Web Audio API（无需外部音频文件）
- **存储**: LocalStorage

## 📁 项目结构

```
memory-match-game/
├── index.html          # 首页 - 难度选择
├── game.html           # 游戏页面
├── game.js             # 游戏逻辑
├── home.js             # 首页逻辑
├── style.css           # 样式文件
└── utils/              # 工具类
    ├── gameConfig.js       # 游戏配置
    ├── MemoryGame.js       # 核心游戏类
    ├── AudioManager.js     # 音频管理
    └── AchievementManager.js # 成就系统
```

## 🎯 游戏玩法

1. 选择难度开始游戏
2. 点击卡片翻开，找到配对的爱心
3. 配对成功的卡片保持翻开状态
4. 在限定次数/时间内完成所有配对即可通关

## 🚀 快速开始

### 本地运行

```bash
# 克隆仓库
git clone https://github.com/yourusername/memory-match-game.git

# 进入目录
cd memory-match-game

# 使用浏览器打开
# 方法1: 使用 Python 简单服务器
python -m http.server 8000

# 方法2: 直接用浏览器打开 index.html
```

### 在线预览

启用 GitHub Pages 后可在线访问：  
`https://yourusername.github.io/memory-match-game/`

## 📜 许可证

MIT License - 详见 LICENSE 文件

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

💝 用心记忆，用心去爱