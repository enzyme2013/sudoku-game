# 数独游戏技术架构文档

## 1. 技术栈

| 类别 | 技术选型 | 版本 |
|------|---------|------|
| 框架 | Next.js (App Router) | 16.x |
| 语言 | TypeScript | 5.x |
| UI | React 19 | 19.x |
| 样式 | Tailwind CSS | 4.x |
| 状态管理 | React useReducer | - |
| 代码规范 | ESLint + Prettier | - |
| Git Hook | Husky + lint-staged | - |

## 2. 项目架构

### 2.1 目录结构
```
src/
├── app/              # Next.js App Router
│   ├── layout.tsx    # 根布局
│   ├── page.tsx      # 游戏主页面
│   └── globals.css   # 全局样式
├── components/       # UI 组件
│   ├── Board.tsx     # 棋盘组件
│   ├── Cell.tsx      # 单元格组件
│   ├── Controls.tsx  # 控制面板
│   ├── Timer.tsx     # 计时器
│   └── DifficultySelector.tsx
├── hooks/            # 自定义 Hooks
│   ├── useGame.ts    # 游戏状态管理
│   └── useTimer.ts   # 计时器逻辑
└── lib/              # 核心算法库
    ├── types.ts      # TypeScript 类型定义
    ├── constants.ts  # 常量配置
    ├── solver.ts     # 数独求解器
    ├── generator.ts  # 题目生成器
    └── utils.ts      # 工具函数
```

### 2.2 数据流
```
用户操作 → dispatch(Action) → gameReducer → 更新 GameState → UI 重渲染
```

## 3. 核心算法设计

### 3.1 数独求解器 (Backtracking)

**算法**: 回溯法 (Depth-First Search)

```typescript
function solve(board): boolean {
  找到第一个空格 (row, col)
  if (没有空格) return true  // 所有格子已填满

  for num in [1-9]:
    if (isValid(board, row, col, num)):
      board[row][col] = num
      if (solve(board)):  // 递归求解
        return true
      board[row][col] = null  // 回溯

  return false  // 无解
}
```

**合法性检查** (`isValid`):
- 同行无重复
- 同列无重复
- 同 3x3 宫格无重复

**时间复杂度**: O(9^m), m 为空格数量
**空间复杂度**: O(1) (原地修改)

### 3.2 题目生成器

#### Step 1: 生成完整终盘
1. 随机填充第一行 (1-9 随机排列)
2. 回溯法填充剩余格子 (每次尝试数字顺序随机化)

#### Step 2: 挖洞 (保证唯一解)
```typescript
function digHoles(solution, difficulty):
  确定目标挖洞数 targetHoles (根据难度)

  while (holesCount < targetHoles):
    随机选择一个格子 (row, col)
    if (该格子已挖过) continue

    backup = board[row][col]
    board[row][col] = null

    if (countSolutions(board) == 1):
      holesCount++  // 保留挖洞
    else:
      board[row][col] = backup  // 恢复
```

**难度参数**:
| 难度 | 挖洞数 |
|------|--------|
| 简单 | 30-35 |
| 中等 | 36-45 |
| 困难 | 46-55 |

**唯一解验证**:
使用 `countSolutions(board, limit=2)` 计数解的数量,limit=2 时找到 2 个解即提前退出,避免完整遍历。

### 3.3 错误检测
实时检查用户填入的数字是否违反数独规则:
```typescript
for 每个用户填入的格子:
  临时移除该格子的值
  if (!isValid(board, row, col, value)):
    标记为错误
```

## 4. 状态管理设计

### 4.1 GameState 结构
```typescript
interface GameState {
  board: Cell[][]           // 当前棋盘状态
  solution: number[][]      // 完整解答
  difficulty: Difficulty    // 当前难度
  history: Board[]          // 操作历史栈
  historyIndex: number      // 历史指针
  selectedCell: Position    // 选中的单元格
  noteMode: boolean         // 笔记模式开关
  hintsRemaining: number    // 剩余提示次数
  isComplete: boolean       // 游戏是否完成
}
```

### 4.2 Action 类型
| Action | 作用 |
|--------|------|
| `SET_CELL` | 填入数字 |
| `TOGGLE_NOTE` | 切换笔记 |
| `UNDO` | 撤销操作 |
| `REDO` | 重做操作 |
| `NEW_GAME` | 开始新游戏 |
| `USE_HINT` | 使用提示 |
| `SELECT_CELL` | 选择单元格 |
| `TOGGLE_NOTE_MODE` | 切换笔记模式 |

### 4.3 撤销/重做实现
使用 **历史栈 + 指针** 模式:
```
history: [Board0, Board1, Board2, Board3]
                            ↑
                     historyIndex = 2

UNDO: historyIndex--
REDO: historyIndex++
新操作: history = history.slice(0, index+1) + [newBoard]
```

## 5. UI 交互设计

### 5.1 单元格状态
- **给定数字**: 黑色加粗,不可修改
- **用户填入**: 蓝色,可修改
- **错误状态**: 红色背景
- **选中状态**: 蓝色高亮
- **关联高亮**: 同行/同列浅蓝背景
- **相同数字**: 绿色圆角边框（ring-2 ring-inset ring-green-500 rounded-md）
- **错误动画**: 左右抖动 0.6s + 红色背景
- **候选数高亮**: 选中数字时，候选数中该数字显示为绿色加粗

### 5.2 笔记模式
单元格内显示 3x3 网格,每个格子对应一个候选数字:
```
1 2 3
4 5 6
7 8 9
```

**笔记功能**:
- **手动笔记**: 切换笔记模式后点击数字添加/删除候选数
- **自动填入**: 点击"自动填入笔记"按钮，智能计算所有空格的候选数
- **自动更新**: 填入数字后，自动删除同行/同列/同宫格子的该候选数
- **候选数高亮**: 选中数字时，所有候选数中该数字以绿色加粗显示

### 5.3 键盘操作
- `1-9`: 输入数字
- `Backspace` / `Delete`: 删除
- `↑↓←→`: 移动选中单元格

### 5.4 错误处理
- **错误计数**: 顶部显示累计错误次数（❌ + 数字）
- **错误反馈**: 填入错误数字时触发抖动动画，数字不保存
- **错误提示**: 完成游戏时弹窗显示总错误次数

### 5.5 交互优化
- **取消选中**: 再次点击已选中的单元格可取消选中状态
- **数字禁用**: 已填满的数字按钮灰显且不可点击，保持按钮位置不变
- **数字高亮**: 点击右侧数字按钮或选中单元格时，所有相同数字高亮显示

## 6. 性能优化

- **题目生成**: 使用 `countSolutions(limit=2)` 提前退出
- **错误检查**: 仅检查用户填入的格子
- **Board 渲染**: React.memo 优化单元格渲染
- **历史记录**: 深拷贝时共享不可变数据

## 7. 扩展性设计

已实现功能:
- [x] 自动笔记功能（自动填入候选数）
- [x] 候选数自动更新（填入数字后智能删除相关候选数）
- [x] 错误统计与反馈机制
- [x] 数字高亮与候选数高亮
- [x] 交互优化（取消选中、数字禁用等）

未来可扩展功能:
- [ ] 难度评估算法 (基于候选数分析)
- [ ] 多种题目生成策略
- [ ] 游戏记录保存 (localStorage)
- [ ] 排行榜系统
- [ ] 暗色主题
- [ ] 解题步骤提示
- [ ] 游戏回放功能
