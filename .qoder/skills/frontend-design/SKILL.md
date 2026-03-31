---
name: frontend-design
description: 创建具有高设计品质的独特、生产级前端界面。用于构建网页组件、页面、仪表板、落地页、React组件、HTML/CSS布局，或对任何网页UI进行样式设计/美化。生成富有创意且精美的代码和UI设计，避免千篇一律的人工智能美学。
---

# Frontend Design

打造具有高设计品质的独特、生产级前端界面。

## 适用场景

- 构建网页组件、页面、作品、海报或应用程序
- 创建网站、落地页、仪表板
- 开发 React 组件、HTML/CSS 布局
- 对任何网页用户界面（UI）进行样式设计/美化

## 设计原则

### 1. 视觉层次
- 使用清晰的视觉层次引导用户注意力
- 通过大小、颜色、对比度建立信息优先级
- 重要元素应该突出，次要元素适度弱化

### 2. 配色策略
- 选择有意义的调色板，避免默认配色
- 使用 CSS 变量定义主题色
- 考虑深色/浅色模式适配
- 保持色彩对比度符合可访问性标准（WCAG AA）

### 3. 排版设计
- 选择适合项目气质的字体组合（标题字体 + 正文字体）
- 建立一致的字号、行高、字重层级
- 控制行长度（50-75字符为宜）
- 使用适当的字间距提升可读性

### 4. 间距与布局
- 使用一致的间距系统（如 4px/8px 基数）
- 创建呼吸感，避免拥挤
- 运用网格系统保持对齐
- 响应式设计优先考虑移动端

### 5. 微交互
- 添加有意义的过渡动画（hover、focus、active 状态）
- 使用 CSS transitions 和 keyframes
- 动画时长控制在 200-500ms
- 避免过度装饰性动画

### 6. 组件设计
- 创建可复用的组件架构
- 遵循组件单一职责原则
- 使用 props 实现组件变体
- 保持组件 API 简洁一致

## 代码规范

### 样式组织
```css
/* 推荐的 CSS 结构顺序 */
.component {
  /* 1. 定位与布局 */
  position: relative;
  display: flex;
  
  /* 2. 盒模型 */
  width: 100%;
  padding: 1rem;
  margin: 0;
  
  /* 3. 视觉样式 */
  background: var(--bg-color);
  border-radius: 8px;
  
  /* 4. 排版 */
  font-size: 1rem;
  line-height: 1.5;
  
  /* 5. 动画 */
  transition: all 0.3s ease;
}
```

### CSS 变量
```css
:root {
  /* 颜色系统 */
  --color-primary: #your-accent;
  --color-secondary: #your-secondary;
  --color-bg: #your-background;
  --color-text: #your-text;
  
  /* 间距系统 */
  --space-xs: 0.25rem;
  --space-sm: 0.5rem;
  --space-md: 1rem;
  --space-lg: 2rem;
  --space-xl: 4rem;
  
  /* 阴影层级 */
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
  --shadow-md: 0 4px 6px rgba(0,0,0,0.1);
  --shadow-lg: 0 10px 15px rgba(0,0,0,0.15);
}
```

## 避免的设计陷阱

- 避免使用默认配色（如纯黑 #000、纯白 #fff、默认蓝 #0000ff）
- 避免过度使用渐变和阴影
- 避免无意义的装饰元素
- 避免模板化的"AI 美学"
- 避免忽视可访问性
- 避免不一致的设计语言

## 品质检查清单

- [ ] 视觉层次清晰
- [ ] 配色协调有辨识度
- [ ] 排版易读且美观
- [ ] 间距一致且有呼吸感
- [ ] 交互状态完整（hover、focus、active、disabled）
- [ ] 响应式适配良好
- [ ] 性能优化（CSS精简、图片优化）
- [ ] 可访问性达标

## 输出标准

生成的代码应：
1. 可以直接运行，无需额外配置
2. 具有良好的代码结构和注释
3. 遵循现代前端最佳实践
4. 展现独特的设计品味
5. 达到生产级别的品质
