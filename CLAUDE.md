# 数独游戏项目

## 技术栈
- **框架**: Next.js 16 (App Router) + TypeScript
- **样式**: Tailwind CSS 4
- **状态管理**: React Context + useReducer
- **工程化**: ESLint + Prettier + Husky + lint-staged

## 项目结构
```
sudoku/
├── docs/
│   ├── design/          # 技术方案 & 算法设计
│   └── dev/             # 开发指南
├── src/
│   ├── app/             # Next.js App Router 页面
│   ├── components/      # UI 组件
│   │   ├── Board.tsx    # 9x9 棋盘
│   │   ├── Cell.tsx     # 单元格
│   │   ├── Controls.tsx # 控制面板
│   │   ├── Timer.tsx    # 计时器
│   │   └── DifficultySelector.tsx
│   ├── hooks/           # 自定义 hooks
│   │   ├── useGame.ts   # 游戏状态(含撤销/重做)
│   │   └── useTimer.ts  # 计时逻辑
│   └── lib/             # 核心算法
│       ├── types.ts     # 类型定义
│       ├── constants.ts # 常量配置
│       ├── solver.ts    # 求解器(回溯法)
│       └── generator.ts # 题目生成器
└── .husky/              # Git hooks

## 常用命令
```bash
npm run dev    # 启动开发服务器 (http://localhost:3000)
npm run build  # 构建生产版本
npm run lint   # 运行 ESLint 检查
```

## 核心功能

### 基础功能
- ✅ 多难度支持 (简单/中等/困难)
- ✅ 笔记模式 (3x3 候选数网格)
- ✅ 撤销/重做
- ✅ 提示功能 (限次数)
- ✅ 计时器
- ✅ 实时错误校验

### 交互增强
- ✅ 错误计数统计
- ✅ 错误动画提示 (抖动效果 + 自动清除)
- ✅ 点击取消选中
- ✅ 数字高亮 (相同数字绿色边框)
- ✅ 候选数高亮 (选中数字时候选数也高亮)
- ✅ 已填满数字禁用 (按钮灰显不可点击)

### 笔记系统
- ✅ 手动笔记模式 (切换后点击数字添加候选数)
- ✅ 自动填入笔记 (一键计算所有空格的候选数)
- ✅ 自动更新笔记 (填入数字后自动删除相关格子的候选数)

## 开发规范
- 所有代码必须通过 ESLint + Prettier 检查
- commit 前自动执行 lint-staged (pre-commit hook)
- 组件使用函数式组件 + TypeScript 类型注解
- 样式使用 Tailwind CSS 工具类
