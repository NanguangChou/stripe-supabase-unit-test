# Stripe 测试页面

一个基于 Next.js 14+ 的完整 Stripe 支付测试解决方案，集成了 Supabase 进行数据管理。

## 功能特性

- ✅ 完整的支付流程集成
- ✅ Stripe Elements 支付表单
- ✅ Supabase 数据管理
- ✅ Webhook 事件处理
- ✅ 响应式设计
- ✅ TypeScript 支持
- ✅ 完整的测试覆盖
- ✅ 部署就绪

## 技术栈

- **前端**: Next.js 14+ (App Router), React 18, TypeScript, Tailwind CSS
- **支付**: Stripe.js, Stripe Elements
- **数据库**: Supabase (PostgreSQL)
- **部署**: Vercel, Netlify, Railway

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.local.example` 到 `.env.local` 并配置：

```bash
cp .env.local.example .env.local
```

编辑 `.env.local` 文件：

```bash
# Stripe 配置
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Supabase 配置
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# 应用配置
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. 设置数据库

在 Supabase SQL Editor 中运行 `supabase/migrations/001_initial_schema.sql`

### 4. 启动开发服务器

```bash
npm run dev
```

### 5. 启动 Stripe CLI

```bash
# 在另一个终端中运行
stripe listen --forward-to localhost:3000/api/webhooks
```

访问 http://localhost:3000 查看应用。

## 项目结构

```
stripe-test-page/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── create-payment-intent/route.ts
│   │   │   ├── customer-portal/route.ts
│   │   │   ├── orders/route.ts
│   │   │   ├── products/route.ts
│   │   │   └── webhooks/route.ts
│   │   ├── page.tsx
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── PaymentPage.tsx
│   │   ├── ProductList.tsx
│   │   ├── StripeCheckout.tsx
│   │   └── ui/
│   ├── lib/
│   │   ├── stripe.ts
│   │   ├── supabase.ts
│   │   └── utils.ts
│   └── types/
│       └── database.ts
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql
├── public/
├── .env.local.example
├── package.json
├── tailwind.config.ts
├── tsconfig.json
├── TESTING_GUIDE.md
└── DEPLOYMENT_GUIDE.md
```

## 支付流程

1. **产品选择**: 用户从产品列表中选择要购买的产品
2. **支付表单**: 显示 Stripe Elements 支付表单
3. **支付处理**: 创建 Payment Intent 并确认支付
4. **结果反馈**: 显示支付成功或失败信息
5. **数据同步**: 通过 webhook 更新数据库状态

## 测试

### 本地测试

1. 使用测试信用卡号：`4242 4242 4242 4242`
2. 输入任意未来日期和 CVC
3. 完成支付流程

### 触发测试事件

```bash
# 支付成功
stripe trigger payment_intent.succeeded

# 支付失败
stripe trigger payment_intent.payment_failed

# 支付取消
stripe trigger payment_intent.canceled
```

### 详细测试指南

查看 [TESTING_GUIDE.md](./TESTING_GUIDE.md) 获取完整的测试指南。

## 部署

### Vercel (推荐)

```bash
npm i -g vercel
vercel --prod
```

### 其他平台

查看 [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) 获取详细的部署指南。

## API 端点

### `/api/create-payment-intent`
- **方法**: POST
- **功能**: 创建 Stripe Payment Intent
- **请求体**: `{ amount, currency, metadata }`

### `/api/webhooks`
- **方法**: POST
- **功能**: 处理 Stripe webhook 事件
- **事件**: payment_intent.*, customer.subscription.*

### `/api/products`
- **方法**: GET
- **功能**: 获取产品列表

### `/api/orders`
- **方法**: GET, POST
- **功能**: 获取或创建订单

### `/api/customer-portal`
- **方法**: POST
- **功能**: 创建客户门户会话

## 环境变量

| 变量名 | 描述 | 必需 |
|--------|------|------|
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe 公钥 | ✅ |
| `STRIPE_SECRET_KEY` | Stripe 私钥 | ✅ |
| `STRIPE_WEBHOOK_SECRET` | Webhook 签名密钥 | ✅ |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 项目 URL | ✅ |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase 匿名密钥 | ✅ |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase 服务角色密钥 | ✅ |
| `NEXT_PUBLIC_APP_URL` | 应用 URL | ✅ |

## 数据库架构

### Products 表
- 产品信息（名称、描述、价格等）
- 与 Stripe 价格 ID 关联

### Orders 表
- 订单信息（金额、状态等）
- 与 Stripe Payment Intent 关联

### User Subscriptions 表
- 订阅信息（状态、周期等）
- 与 Stripe Subscription 关联

## 安全特性

- ✅ PCI 合规的 Stripe Elements
- ✅ Webhook 签名验证
- ✅ 环境变量保护
- ✅ 输入验证和清理
- ✅ 错误处理和日志记录

## 支持

- [Stripe 文档](https://stripe.com/docs)
- [Next.js 文档](https://nextjs.org/docs)
- [Supabase 文档](https://supabase.com/docs)
