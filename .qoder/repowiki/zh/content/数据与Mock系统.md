# 数据与Mock系统

<cite>
**本文引用的文件**
- [src/mock/index.js](file://src/mock/index.js)
- [src/main.js](file://src/main.js)
- [vite.config.js](file://vite.config.js)
- [src/utils/request.js](file://src/utils/request.js)
- [package.json](file://package.json)
- [src/mock/auth.js](file://src/mock/auth.js)
- [src/mock/user.js](file://src/mock/user.js)
- [src/mock/content.js](file://src/mock/content.js)
- [src/mock/matter.js](file://src/mock/matter.js)
- [src/mock/statistics.js](file://src/mock/statistics.js)
- [src/mock/feedback.js](file://src/mock/feedback.js)
- [src/mock/system.js](file://src/mock/system.js)
- [src/api/auth.js](file://src/api/auth.js)
- [src/api/user.js](file://src/api/user.js)
- [src/api/content.js](file://src/api/content.js)
</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构总览](#架构总览)
5. [详细组件分析](#详细组件分析)
6. [依赖分析](#依赖分析)
7. [性能考虑](#性能考虑)
8. [故障排查指南](#故障排查指南)
9. [结论](#结论)
10. [附录](#附录)

## 简介
本文件面向政府服务管理后台系统的“数据与Mock系统”，系统性阐述MockJS在开发环境中的配置与使用方法，覆盖各模块的Mock数据设计原则、数据结构与模拟规则；同时说明API接口的Mock实现、数据生成逻辑与测试数据管理方式，并提供Mock系统的维护指南、扩展方法以及与真实API的对接与切换机制。

## 项目结构
该前端工程采用模块化组织，Mock系统位于src/mock目录，按业务域拆分模块；API封装位于src/api目录；网络请求统一通过src/utils/request.js；开发时通过Vite代理到后端服务；在开发环境下自动加载Mock系统。

```mermaid
graph TB
subgraph "应用入口"
MAIN["src/main.js"]
VCFG["vite.config.js"]
end
subgraph "网络层"
REQ["src/utils/request.js"]
PROXY["Vite 代理 /api -> http://localhost:8080"]
end
subgraph "Mock系统"
MIDX["src/mock/index.js"]
MAUTH["src/mock/auth.js"]
MUSER["src/mock/user.js"]
MCONTENT["src/mock/content.js"]
MMATTER["src/mock/matter.js"]
MSTATT["src/mock/statistics.js"]
MFEED["src/mock/feedback.js"]
MSYS["src/mock/system.js"]
end
subgraph "API封装"
AAUTH["src/api/auth.js"]
AUSER["src/api/user.js"]
ACONTENT["src/api/content.js"]
end
MAIN --> MIDX
MAIN --> REQ
VCFG --> PROXY
MIDX --> MAUTH
MIDX --> MUSER
MIDX --> MCONTENT
MIDX --> MMATTER
MIDX --> MSTATT
MIDX --> MFEED
MIDX --> MSYS
AAUTH --> REQ
AUSER --> REQ
ACONTENT --> REQ
```

**图表来源**
- [src/main.js:47-50](file://src/main.js#L47-L50)
- [src/mock/index.js:10-16](file://src/mock/index.js#L10-L16)
- [vite.config.js:19-28](file://vite.config.js#L19-L28)
- [src/utils/request.js:6-12](file://src/utils/request.js#L6-L12)

**章节来源**
- [src/main.js:47-50](file://src/main.js#L47-L50)
- [src/mock/index.js:1-19](file://src/mock/index.js#L1-L19)
- [vite.config.js:1-31](file://vite.config.js#L1-L31)
- [src/utils/request.js:1-86](file://src/utils/request.js#L1-L86)

## 核心组件
- Mock入口与全局设置：在入口处集中导入各模块Mock定义，并设置响应延迟范围，确保与真实网络行为更接近。
- 开发环境自动加载：仅在开发模式下动态引入Mock模块，避免影响生产构建。
- 请求封装与代理：统一的axios实例负责基础URL、超时、请求头与响应拦截；Vite提供本地代理，开发阶段可直连后端或Mock。
- 模块化Mock：按业务域拆分Mock文件，便于维护与扩展。

**章节来源**
- [src/mock/index.js:1-19](file://src/mock/index.js#L1-L19)
- [src/main.js:47-50](file://src/main.js#L47-L50)
- [vite.config.js:19-28](file://vite.config.js#L19-L28)
- [src/utils/request.js:6-12](file://src/utils/request.js#L6-L12)

## 架构总览
Mock系统与真实API的对接与切换机制如下：

```mermaid
sequenceDiagram
participant Dev as "开发者"
participant App as "应用(main.js)"
participant Mock as "Mock入口(mock/index.js)"
participant API as "API封装(api/*.js)"
participant Req as "请求封装(utils/request.js)"
participant Vite as "Vite代理(vite.config.js)"
Dev->>App : 启动开发服务器
App->>Mock : 开发模式下动态导入
App->>Req : 初始化axios实例
Vite-->>Req : 代理 /api 到后端
Dev->>API : 调用业务API
API->>Req : 发起HTTP请求
Req->>Mock : 匹配Mock规则(若命中)
Req-->>API : 返回Mock数据
API-->>Dev : 返回业务数据
```

**图表来源**
- [src/main.js:47-50](file://src/main.js#L47-L50)
- [src/mock/index.js:10-16](file://src/mock/index.js#L10-L16)
- [src/api/auth.js:1-40](file://src/api/auth.js#L1-L40)
- [src/utils/request.js:6-12](file://src/utils/request.js#L6-L12)
- [vite.config.js:19-28](file://vite.config.js#L19-L28)

## 详细组件分析

### Mock入口与全局设置
- 入口文件集中导入各模块Mock定义，保证按需加载。
- 设置响应延迟范围，提升交互体验与真实网络模拟度。
- 导出Mock实例供模块内直接使用。

**章节来源**
- [src/mock/index.js:1-19](file://src/mock/index.js#L1-L19)

### 认证模块Mock（auth）
- 登录策略：支持账号密码与手机号验证码两种登录方式；验证码示例值固定用于演示。
- 用户信息：返回当前登录用户信息，含角色与权限。
- 忘记/重置密码：提供验证码校验与令牌返回。
- 退出登录：返回标准响应结构。

```mermaid
sequenceDiagram
participant View as "视图/页面"
participant API as "authApi"
participant Req as "request.js"
participant Mock as "auth.js"
View->>API : loginByPassword({username,password})
API->>Req : POST /auth/login/password
Req->>Mock : 匹配正则 /\\/api\\/auth\\/login\\/password/
Mock-->>Req : 返回 {code,message,data}
Req-->>API : 解析响应
API-->>View : 返回登录结果
```

**图表来源**
- [src/api/auth.js:5-8](file://src/api/auth.js#L5-L8)
- [src/utils/request.js:6-12](file://src/utils/request.js#L6-L12)
- [src/mock/auth.js:17-45](file://src/mock/auth.js#L17-L45)

**章节来源**
- [src/mock/auth.js:1-115](file://src/mock/auth.js#L1-L115)
- [src/api/auth.js:1-40](file://src/api/auth.js#L1-L40)

### 用户模块Mock（user）
- 数据生成：随机生成用户列表，包含角色、部门、状态、时间等字段。
- 列表筛选与分页：支持关键词、状态过滤与分页切片。
- CRUD与批量操作：提供创建、更新、删除、批量删除、状态变更、密码重置等接口。
- 角色与权限：提供角色与权限列表Mock。

```mermaid
flowchart TD
Start(["进入用户列表接口"]) --> Parse["解析URL参数<br/>page/pageSize/keyword/status"]
Parse --> Filter["按关键词/状态过滤"]
Filter --> Slice["计算分页切片"]
Slice --> Build["构造响应结构 {list,total,page,pageSize}"]
Build --> End(["返回"])
```

**图表来源**
- [src/mock/user.js:31-65](file://src/mock/user.js#L31-L65)

**章节来源**
- [src/mock/user.js:1-150](file://src/mock/user.js#L1-L150)

### 内容模块Mock（content）
- 数据生成：随机生成新闻、公告、政策等类型内容，包含封面、作者、浏览量、发布时间等。
- 列表筛选与分页：支持关键词、类型、状态过滤。
- CRUD与发布/下架：提供内容增删改查及发布/下架操作。
- 分类列表：提供内容分类Mock。

**章节来源**
- [src/mock/content.js:1-133](file://src/mock/content.js#L1-L133)
- [src/api/content.js:1-45](file://src/api/content.js#L1-L45)

### 事项模块Mock（matter）
- 数据生成：随机生成各类行政事项，包含分类、部门、时限、费用、在线/免费等属性。
- 列表筛选与分页：支持关键词、分类、状态过滤。
- CRUD与状态变更：提供增删改查与状态更新。
- 流程管理：提供流程查询与更新。
- 分类列表：提供事项分类Mock。

**章节来源**
- [src/mock/matter.js:1-148](file://src/mock/matter.js#L1-L148)

### 统计模块Mock（statistics）
- 首页仪表盘：核心指标与增长趋势。
- 办件量统计：支持周/月/年维度标签与数据。
- 用户活跃度：日/周/月活跃与趋势。
- 满意度统计：总体评分与维度评分。
- 趋势与区域：多指标趋势与区域分布。

**章节来源**
- [src/mock/statistics.js:1-153](file://src/mock/statistics.js#L1-L153)

### 意见反馈模块Mock（feedback）
- 意见数据：随机生成意见类型、状态、回复等。
- 投票数据：随机生成投票标题、选项、得票率等。
- 列表与详情：支持分页、关键词、类型、状态过滤。
- 回复与生命周期：提供回复、创建、更新、删除、结束投票等。

**章节来源**
- [src/mock/feedback.js:1-211](file://src/mock/feedback.js#L1-L211)

### 系统模块Mock（system）
- 系统配置：站点名称、联系方式、主题、登录方式等。
- 日志数据：随机生成登录、创建、更新、删除、查询等日志。
- 安全策略：密码、登录、验证码、IP策略等配置。
- 日志管理：列表、删除、清空。

**章节来源**
- [src/mock/system.js:1-159](file://src/mock/system.js#L1-L159)

### API封装与请求拦截
- axios实例：统一baseURL（优先使用环境变量）、超时、JSON头。
- 请求拦截：自动注入Authorization头。
- 响应拦截：统一处理code与错误码，401自动登出跳转。
- Vite代理：开发时将/api前缀转发至后端服务。

```mermaid
sequenceDiagram
participant API as "业务API"
participant Req as "request.js"
participant Inter as "拦截器"
participant Net as "网络"
participant Mock as "Mock匹配"
API->>Req : 发起请求
Req->>Inter : 进入请求拦截器
Inter->>Req : 注入Authorization
Req->>Net : 发送HTTP请求
Net->>Mock : 匹配Mock规则
Mock-->>Net : 返回Mock数据
Net-->>Req : 返回响应
Req->>Inter : 进入响应拦截器
Inter->>Req : 校验code/错误处理
Inter-->>API : 返回业务数据
```

**图表来源**
- [src/utils/request.js:15-82](file://src/utils/request.js#L15-L82)
- [vite.config.js:22-27](file://vite.config.js#L22-L27)

**章节来源**
- [src/utils/request.js:1-86](file://src/utils/request.js#L1-L86)
- [vite.config.js:19-28](file://vite.config.js#L19-L28)

## 依赖分析
- MockJS：作为Mock核心库，提供数据模板与规则匹配。
- Axios：统一网络请求封装与拦截。
- Vite：开发服务器与代理配置。
- Element Plus、Vue生态：UI与框架依赖。

```mermaid
graph LR
P["package.json"] --> M["mockjs"]
P --> AX["axios"]
P --> VUE["vue"]
P --> EP["element-plus"]
P --> PIN["pinia"]
P --> VR["vue-router"]
M --> MOCK["src/mock/*.js"]
AX --> REQ["src/utils/request.js"]
VCFG["vite.config.js"] --> REQ
```

**图表来源**
- [package.json:12-24](file://package.json#L12-L24)
- [src/mock/index.js:2](file://src/mock/index.js#L2)
- [src/utils/request.js:1](file://src/utils/request.js#L1)
- [vite.config.js:1](file://vite.config.js#L1)

**章节来源**
- [package.json:1-34](file://package.json#L1-L34)

## 性能考虑
- Mock延迟：通过设置延迟范围模拟真实网络，建议在开发阶段保持合理范围以提升交互体验。
- 数据规模：列表接口默认生成一定数量的Mock数据，如需更大规模请评估浏览器渲染与分页性能。
- 代理与缓存：开发时建议关闭浏览器强缓存，避免Mock更新不生效。
- 生产环境：确保开发模式判断正确，避免误加载Mock导致线上异常。

## 故障排查指南
- 无法命中Mock：检查API路径是否匹配正则或字符串；确认开发模式已启用。
- 登录失败：核对登录参数与Mock中预设的账号/验证码；注意验证码示例值。
- 401错误：响应拦截器会自动触发登出与跳转，检查token注入与后端鉴权。
- 代理不通：确认Vite代理配置与后端服务地址一致。
- 响应格式不符：Mock统一返回{code,message,data}结构，确保业务侧按约定解析。

**章节来源**
- [src/mock/auth.js:17-45](file://src/mock/auth.js#L17-L45)
- [src/utils/request.js:34-47](file://src/utils/request.js#L34-L47)
- [src/utils/request.js:49-82](file://src/utils/request.js#L49-L82)
- [vite.config.js:22-27](file://vite.config.js#L22-L27)

## 结论
本Mock系统通过模块化设计与统一入口，在开发环境中提供了高仿真、易扩展的数据模拟能力。结合API封装与Vite代理，既满足快速迭代需求，又为后续对接真实后端提供清晰的迁移路径。建议在团队内明确Mock数据维护规范与命名约定，确保Mock与真实接口的一致性与可追溯性。

## 附录

### 开发环境下的数据模拟策略
- 自动加载：仅在开发模式下动态导入Mock入口。
- 延迟控制：统一设置响应延迟，提升交互真实性。
- 代理优先：优先代理真实后端；如需强制走Mock，可在调用侧或代理层调整。

**章节来源**
- [src/main.js:47-50](file://src/main.js#L47-L50)
- [src/mock/index.js:4-7](file://src/mock/index.js#L4-L7)
- [vite.config.js:19-28](file://vite.config.js#L19-L28)

### 各模块Mock数据设计原则
- 一致性：统一响应结构{code,message,data}，便于前端统一处理。
- 可读性：字段命名贴近业务语义，如typeName、statusName等。
- 随机性：使用MockJS模板生成多样化数据，覆盖边界场景。
- 可扩展：按业务域拆分文件，新增接口只需补充对应模块。

**章节来源**
- [src/mock/user.js:3-26](file://src/mock/user.js#L3-L26)
- [src/mock/content.js:4-32](file://src/mock/content.js#L4-L32)
- [src/mock/matter.js:4-32](file://src/mock/matter.js#L4-L32)
- [src/mock/feedback.js:4-31](file://src/mock/feedback.js#L4-L31)
- [src/mock/system.js:30-62](file://src/mock/system.js#L30-L62)

### API接口的Mock实现与数据生成逻辑
- 正则匹配：基于URL正则精确匹配请求路径。
- 参数解析：从URL查询参数与请求体中提取过滤条件。
- 数据生成：在内存中生成静态或动态Mock数据集。
- 响应构造：按统一结构返回分页、列表或单条记录。

**章节来源**
- [src/mock/user.js:31-65](file://src/mock/user.js#L31-L65)
- [src/mock/content.js:37-72](file://src/mock/content.js#L37-L72)
- [src/mock/matter.js:37-74](file://src/mock/matter.js#L37-L74)
- [src/mock/feedback.js:76-111](file://src/mock/feedback.js#L76-L111)
- [src/mock/system.js:67-105](file://src/mock/system.js#L67-L105)

### 测试数据管理
- 静态数据：适合固定配置与枚举。
- 动态数据：适合生成大量随机样本，便于测试分页与筛选。
- 维护建议：集中管理Mock数据工厂函数，避免分散硬编码。

**章节来源**
- [src/mock/user.js:4-26](file://src/mock/user.js#L4-L26)
- [src/mock/content.js:5-32](file://src/mock/content.js#L5-L32)
- [src/mock/matter.js:5-32](file://src/mock/matter.js#L5-L32)
- [src/mock/feedback.js:5-31](file://src/mock/feedback.js#L5-L31)
- [src/mock/system.js:30-62](file://src/mock/system.js#L30-L62)

### Mock系统的维护指南与扩展方法
- 新增接口：在对应模块新增Mock规则，遵循统一响应结构。
- 修改数据：调整数据生成函数或静态数据集合。
- 扩展过滤：在列表接口中增加新的查询参数与过滤逻辑。
- 命名规范：保持API路径、字段命名与真实接口一致，降低迁移成本。

**章节来源**
- [src/mock/user.js:79-150](file://src/mock/user.js#L79-L150)
- [src/mock/content.js:87-133](file://src/mock/content.js#L87-L133)
- [src/mock/matter.js:89-148](file://src/mock/matter.js#L89-L148)
- [src/mock/feedback.js:125-211](file://src/mock/feedback.js#L125-L211)
- [src/mock/system.js:23-159](file://src/mock/system.js#L23-L159)

### 生产环境替代方案与对接方式
- 环境区分：通过开发模式开关控制是否加载Mock。
- 代理切换：开发时使用Vite代理；生产环境直接请求真实后端。
- 接口对齐：Mock与真实后端保持相同的响应结构与字段命名，减少切换成本。
- 一键切换：通过修改入口或环境变量即可在Mock与真实后端间切换。

**章节来源**
- [src/main.js:47-50](file://src/main.js#L47-L50)
- [vite.config.js:19-28](file://vite.config.js#L19-L28)
- [src/utils/request.js:7](file://src/utils/request.js#L7)