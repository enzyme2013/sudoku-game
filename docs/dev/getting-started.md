# 数独游戏开发指南

## 环境要求

- **Node.js**: >= 18.x
- **npm**: >= 9.x
- **操作系统**: Windows / macOS / Linux

## 快速开始

### 1. 克隆项目 (假设使用 Git)
```bash
git clone <repository-url>
cd suduko
```

### 2. 安装依赖
```bash
npm install
```

### 3. 启动开发服务器
```bash
npm run dev
```

访问 http://localhost:3000 查看应用。

### 4. 构建生产版本
```bash
npm run build
npm run start
```

## 开发命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器 (热重载) |
| `npm run build` | 构建生产版本 |
| `npm run start` | 启动生产服务器 |
| `npm run lint` | 运行 ESLint 检查 |

## 代码规范

### Git Hooks
项目使用 Husky + lint-staged 自动检查代码:

**pre-commit hook** 会自动运行:
1. ESLint 检查 & 自动修复
2. Prettier 格式化

### 编码规范
- **缩进**: 2 空格
- **引号**: 单引号
- **分号**: 必须
- **行宽**: 80 字符
- **类型注解**: 所有函数参数和返回值必须有类型

## 项目结构说明

```
src/
├── app/              # Next.js 页面 (App Router)
├── components/       # UI 组件 (纯展示组件)
├── hooks/            # 自定义 React Hooks
└── lib/              # 业务逻辑和算法库
    ├── types.ts      # 全局类型定义
    ├── constants.ts  # 常量配置
    ├── solver.ts     # 数独求解器 (纯函数)
    ├── generator.ts  # 题目生成器 (纯函数)
    └── utils.ts      # 工具函数 (纯函数)
```

### 分层原则
- **lib/**: 纯函数,无副作用,不依赖 React
- **hooks/**: React 状态逻辑,封装业务逻辑
- **components/**: UI 组件,接收 props 并渲染
- **app/**: 页面入口,组装组件和逻辑

## 核心模块说明

### 1. 数独求解器 (`lib/solver.ts`)
```typescript
import { isValid, solve, countSolutions } from '@/lib/solver';

// 检查某位置放某数是否合法
isValid(board, row, col, num);

// 求解数独 (修改原数组)
solve(board);

// 计数解的数量 (用于唯一解验证)
countSolutions(board, limit);
```

### 2. 题目生成器 (`lib/generator.ts`)
```typescript
import { generatePuzzle } from '@/lib/generator';
import { Difficulty } from '@/lib/types';

const { puzzle, solution } = generatePuzzle(Difficulty.MEDIUM);
```

### 3. 游戏状态管理 (`hooks/useGame.ts`)
```typescript
import { useGame } from '@/hooks/useGame';

const { state, dispatch } = useGame();

// 填入数字
dispatch({ type: 'SET_CELL', row, col, value: 5 });

// 撤销
dispatch({ type: 'UNDO' });

// 开始新游戏
dispatch({ type: 'NEW_GAME', puzzle, solution, difficulty });
```

## 调试技巧

### 1. 查看当前棋盘状态
在浏览器 DevTools Console 中:
```javascript
// 在 page.tsx 中添加
console.log('Board:', state.board);
console.log('Solution:', state.solution);
```

### 2. 测试求解器
```typescript
import { solve, cloneBoard } from '@/lib/solver';

const testBoard = [...]; // 测试数据
const boardCopy = cloneBoard(testBoard);
const hasSolution = solve(boardCopy);
console.log('Solved:', hasSolution, boardCopy);
```

### 3. 验证题目唯一解
```typescript
import { countSolutions } from '@/lib/solver';

const count = countSolutions(puzzle, 2);
console.log('Solutions count:', count); // 应该为 1
```

## 常见问题

### Q1: 题目生成速度慢?
**A**: 困难难度挖洞时需要多次验证唯一解,这是正常现象。可以通过优化挖洞策略或使用 Web Worker 异步生成。

### Q2: 撤销功能异常?
**A**: 检查是否正确深拷贝了 Board,特别是 `notes: Set<number>` 需要单独拷贝。

### Q3: 键盘事件不响应?
**A**: 确认是否选中了单元格 (`selectedCell !== null`)。

### Q4: Lint 报错?
**A**: 运行 `npm run lint -- --fix` 自动修复,或手动修正。

## 测试建议

### 手动测试 Checklist

**基础功能**
- [ ] 选择不同难度生成题目,验证挖洞数量
- [ ] 填入正确数字后检查保存成功
- [ ] 切换笔记模式,验证笔记显示
- [ ] 撤销/重做多次操作
- [ ] 使用提示功能,验证次数递减
- [ ] 完成游戏,验证弹窗显示和计时器暂停
- [ ] 键盘方向键移动选中单元格

**错误处理**
- [ ] 填入错误数字,验证抖动动画和错误计数 +1
- [ ] 确认错误数字不保存,格子保持空白
- [ ] 游戏完成时弹窗显示总错误次数

**交互增强**
- [ ] 选中单元格,验证同行同列浅蓝高亮
- [ ] 选中数字,验证相同数字绿色边框高亮
- [ ] 再次点击已选中单元格,验证取消选中
- [ ] 数字填满后按钮变灰且不可点击

**笔记系统**
- [ ] 切换笔记模式后点击数字,验证候选数添加/删除
- [ ] 点击"自动填入笔记"按钮,验证所有空格显示候选数
- [ ] 填入正确数字后,验证同行同列同宫候选数自动删除该数字
- [ ] 选中数字时,验证候选数中该数字绿色加粗高亮
- [ ] 点击右侧数字按钮(未选中单元格),验证所有该数字高亮

### 算法测试
```typescript
// 测试唯一解验证
const puzzle = generatePuzzle(Difficulty.HARD).puzzle;
const count = countSolutions(puzzle, 2);
assert(count === 1, '题目必须有唯一解');
```

## 参考资料

- [Next.js 官方文档](https://nextjs.org/docs)
- [TypeScript 手册](https://www.typescriptlang.org/docs/)
- [Tailwind CSS 文档](https://tailwindcss.com/docs)
- [数独算法 - 维基百科](https://en.wikipedia.org/wiki/Sudoku_solving_algorithms)

## 联系方式

遇到问题或有改进建议,欢迎提交 Issue 或 PR。
