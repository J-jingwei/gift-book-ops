# 酒席礼尚往来记录工具 — 设计文档

**日期**：2026-03-30
**状态**：已批准
**技术栈**：React + Express + PostgreSQL

---

## 一、项目概述

一个供个人/家庭使用的酒席礼金往来记录工具。支持 Web 端与手机端，手机端做无障碍适配。核心功能是记录与每位联系人的礼金往来，自动计算净额，并支持按酒席事件汇总收支。

**目标用户**：单个家庭，多个家庭成员各自拥有账号，数据共享（同一个家庭的数据库）。

---

## 二、数据模型

### Users（家庭成员账号）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| username | VARCHAR | 登录用户名，唯一 |
| password_hash | VARCHAR | bcrypt 加密，原始密码至少8位 |
| display_name | VARCHAR | 显示名称 |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

### Contacts（联系人）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| user_id | UUID | 所属用户（外键） |
| name | VARCHAR | 姓名 |
| phone | VARCHAR | 联系电话（可空） |
| address | TEXT | 地址（可空） |
| relationship | ENUM | 亲戚/朋友/同事/邻居/其他 |
| region | VARCHAR | 地域来源，自由输入（如"本村""外地""广州"），默认建议：本村/外村/城里/外地 |
| notes | TEXT | 备注（可空） |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

### Events（酒席事件）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| user_id | UUID | 创建者（外键） |
| title | VARCHAR | 事件名称，如"儿子婚礼" |
| event_type | ENUM | 婚礼/葬礼/生日/满月/升学/其他 |
| event_date | DATE | 事件日期 |
| description | TEXT | 备注（可空） |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

### Transactions（往来记录）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| user_id | UUID | 记录者（外键） |
| contact_id | UUID | 联系人（外键） |
| event_id | UUID | 关联事件（可空，外键） |
| direction | ENUM | INCOME（收礼）/ EXPENSE（送礼） |
| amount | DECIMAL(10,2) | 金额 |
| currency | VARCHAR(3) | 货币，默认 CNY |
| date | DATE | 往来日期 |
| reason | VARCHAR | 事由（可空，如"结婚"） |
| is_reciprocated | BOOLEAN | 用户手动标记"已还礼"，纯备注标志，不影响净额计算，默认 false |
| notes | TEXT | 备注（可空） |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

**核心计算逻辑：**
- 联系人净额 = SUM(INCOME) - SUM(EXPENSE)，正数表示对方欠你，负数表示你欠对方
- `is_reciprocated` 仅为用户手动标注，不参与任何金额计算
- 事件汇总 = 该事件下所有 INCOME 总和 / EXPENSE 总和（通过 Transactions.event_id 反查）
- 事件详情中的"参与联系人"指该事件下有交易记录的联系人

---

## 三、页面结构

### 1. 登录页 `/login`
用户名 + 密码登录，JWT token 存 localStorage，登录后跳转 Dashboard。

### 2. 总览 Dashboard `/`
- 本年度收/支统计卡片（默认当前年，无需切换）
- 近期往来记录（最近 10 条）
- 待还礼提醒（is_reciprocated = false 的记录）
- 快速记账入口（手机端为悬浮大圆按钮）

### 3. 联系人列表 `/contacts`
- 搜索框 + 双维度筛选（relationship、region）
- 联系人卡片：姓名、净额（正绿/负红/零灰）、最近往来日期
- 支持分页（每页 20 条）
- 右上角新增联系人按钮

### 4. 联系人详情 `/contacts/:id`
- 基本信息展示（姓名、电话、地址、分类标签）
- 往来记录时间线（按时间倒序，支持分页）
- 底部净额汇总：共收 X 元 / 共送 X 元 / 净差 X 元

### 5. 事件列表 `/events`
- 事件卡片：事件名、日期、类型标签、收礼总额
- 支持分页（每页 20 条）
- 点击进入事件详情

### 6. 事件详情 `/events/:id`
- 事件基本信息
- 参与联系人列表 + 各自金额
- 底部汇总：总收礼 / 总送礼

### 7. 快速记账 `/transactions/new`（弹窗或独立页面）
- 选联系人（支持搜索/新建）
- 收/送切换（显眼的两段式 Toggle）
- 金额输入、日期选择
- 关联事件（可选）
- 事由、备注
- 是否已还礼 Toggle（并附说明文字："此标记不影响金额统计"）

---

## 四、API 设计

### 认证
```
POST /api/auth/login         # 登录，返回 JWT
POST /api/auth/register      # 注册新家庭成员
```

### 联系人
```
GET    /api/contacts                    # 列表，支持 ?relationship=&region=&search=&page=&limit=
POST   /api/contacts                    # 新建
GET    /api/contacts/:id                # 详情（含往来记录 + 净额汇总）
PUT    /api/contacts/:id                # 更新
DELETE /api/contacts/:id                # 删除
```

### 事件
```
GET    /api/events                      # 列表，支持 ?page=&limit=
POST   /api/events                      # 新建
GET    /api/events/:id                  # 详情（含参与联系人 + 汇总）
PUT    /api/events/:id                  # 更新
DELETE /api/events/:id                  # 删除
```

### 往来记录
```
GET    /api/transactions                # 列表，支持 ?contact_id=&event_id=&page=&limit=
GET    /api/transactions/:id            # 单条详情
POST   /api/transactions                # 新建
PUT    /api/transactions/:id            # 更新（含还礼状态）
DELETE /api/transactions/:id            # 删除
```

### 总览
```
GET    /api/dashboard                   # 统计数据
```
Dashboard 响应结构：
```json
{
  "yearlyStats": { "year": 2026, "totalIncome": 12000, "totalExpense": 8000 },
  "recentTransactions": [ ...最近10条, 含联系人姓名和事件标题 ],
  "pendingReciprocations": [ ...is_reciprocated=false 的记录, 含联系人姓名 ]
}
```

所有接口需携带 `Authorization: Bearer <token>` 请求头。

**输入验证规则（express-validator）：**
- 密码：至少 8 位字符
- 金额：正数，最多两位小数
- 日期：有效日期格式
- ENUM 字段：仅允许枚举值

---

## 五、技术架构

### 前端
```
frontend/
├── src/
│   ├── pages/          # Login, Dashboard, Contacts, ContactDetail, Events, EventDetail, NewTransaction
│   ├── components/     # ContactCard, TransactionItem, EventCard, NetBadge, FilterBar
│   ├── hooks/          # useContacts, useEvents, useTransactions, useDashboard
│   ├── api/            # axios 实例 + 各模块请求函数
│   └── store/          # Zustand（auth state + 深色模式偏好）
├── tailwind.config.js
└── vite.config.js
```

**依赖：**
- React 18 + Vite
- TailwindCSS + shadcn/ui（无障碍组件）
- React Query（接口缓存与状态同步）
- Zustand（全局认证状态）
- React Router v6
- axios

### 后端
```
backend/
├── src/
│   ├── routes/         # auth, contacts, events, transactions, dashboard
│   ├── controllers/    # 业务逻辑
│   ├── middleware/     # authenticateJWT, errorHandler, validate
│   └── lib/            # prisma client
├── prisma/
│   ├── schema.prisma
│   └── migrations/
└── server.js
```

**依赖：**
- Node.js + Express
- Prisma ORM + PostgreSQL
- bcrypt + jsonwebtoken
- cors + helmet + express-validator

### 部署
- 前端：Nginx 托管静态文件
- 后端：PM2 守护 Node.js 进程
- 数据库：PostgreSQL（同服务器或独立实例）
- Nginx 反向代理：`/api/*` 转发后端，其余走前端静态文件

---

## 六、移动端无障碍要求

- 底部导航栏：Dashboard / 联系人 / 事件 / 记账（四个主入口）
- 记账入口：右下角悬浮大圆按钮（56px），拇指易触及
- 最小字体：16px
- 最小触控区域：44×44px
- 深色模式：跟随系统 `prefers-color-scheme`，用户可在设置中手动切换，偏好存入 Zustand 并持久化到 localStorage
- shadcn/ui 组件默认支持 WCAG 2.1 AA 键盘导航与 ARIA 标签
- 净额颜色：绿色（正数）/ 红色（负数）/ 灰色（零）

---

## 七、项目结构

```
gift-book-ops/
├── frontend/           # React 前端
├── backend/            # Express 后端
├── docs/
│   └── superpowers/
│       └── specs/
│           └── 2026-03-30-gift-book-design.md
└── README.md
```
