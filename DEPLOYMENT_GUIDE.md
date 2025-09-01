# Stripe 测试页面 - 部署指南

## 项目概述

这是一个基于 Next.js 14+ 的 Stripe 支付测试页面，集成了 Supabase 进行数据管理。项目包含完整的前端支付界面、后端 API 处理和 webhook 集成。

## 技术栈

- **前端**: Next.js 14+ (App Router), React 18, TypeScript, Tailwind CSS
- **支付**: Stripe.js, Stripe Elements
- **数据库**: Supabase (PostgreSQL)
- **部署**: Vercel (推荐), Netlify, Railway

## 部署前准备

### 1. 环境变量配置

确保在生产环境中设置以下环境变量：

```bash
# Stripe 配置
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Supabase 配置
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-live-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-live-service-role-key

# 应用配置
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

### 2. 数据库设置

在 Supabase 中执行数据库迁移：

```sql
-- 在 Supabase SQL Editor 中运行 supabase/migrations/001_initial_schema.sql
```

### 3. Stripe 配置

1. 登录 [Stripe Dashboard](https://dashboard.stripe.com)
2. 切换到生产模式
3. 配置 Webhook 端点：
   - URL: `https://your-domain.com/api/webhooks`
   - 监听事件：
     - `payment_intent.succeeded`
     - `payment_intent.payment_failed`
     - `payment_intent.canceled`
     - `customer.subscription.created`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`

## 部署方案

### 方案 1: Vercel (推荐)

#### 1. 连接 GitHub 仓库

```bash
# 安装 Vercel CLI
npm i -g vercel

# 登录 Vercel
vercel login

# 部署项目
vercel --prod
```

#### 2. 配置环境变量

在 Vercel Dashboard 中：
1. 进入项目设置
2. 选择 "Environment Variables"
3. 添加所有必要的环境变量

#### 3. 配置 Webhook

在 Vercel 中：
1. 进入项目设置
2. 选择 "Functions"
3. 配置 webhook 端点超时时间（建议 30 秒）

#### 4. 域名配置

1. 在 Vercel 中配置自定义域名
2. 在 Stripe Dashboard 中更新 webhook URL
3. 在 Supabase 中更新 CORS 配置

### 方案 2: Netlify

#### 1. 连接 GitHub 仓库

1. 登录 Netlify Dashboard
2. 点击 "New site from Git"
3. 选择你的 GitHub 仓库
4. 配置构建设置：
   - Build command: `npm run build`
   - Publish directory: `.next`

#### 2. 配置环境变量

在 Netlify Dashboard 中：
1. 进入 "Site settings"
2. 选择 "Build & deploy"
3. 在 "Environment" 部分添加环境变量

#### 3. 配置函数

创建 `netlify/functions/webhook/webhook.js`：

```javascript
const { handler } = require('../../src/app/api/webhooks/route')

exports.handler = async (event, context) => {
  return await handler({
    method: event.httpMethod,
    headers: event.headers,
    body: event.body,
    json: () => JSON.parse(event.body)
  })
}
```

### 方案 3: Railway

#### 1. 部署到 Railway

```bash
# 安装 Railway CLI
npm install -g @railway/cli

# 登录 Railway
railway login

# 初始化项目
railway init

# 部署
railway up
```

#### 2. 配置环境变量

在 Railway Dashboard 中添加环境变量。

#### 3. 配置域名

在 Railway 中配置自定义域名。

## 监控和日志

### 1. Vercel Analytics

```bash
# 安装 Vercel Analytics
npm install @vercel/analytics
```

在 `src/app/layout.tsx` 中添加：

```typescript
import { Analytics } from '@vercel/analytics/react'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
```

### 2. Stripe Dashboard 监控

- 监控支付成功率
- 跟踪失败交易
- 分析收入趋势
- 设置警报通知

### 3. Supabase 监控

- 监控数据库性能
- 跟踪 API 调用
- 设置错误警报

## 安全配置

### 1. HTTPS 配置

确保所有部署都使用 HTTPS：
- Vercel: 自动提供 SSL 证书
- Netlify: 自动提供 SSL 证书
- Railway: 需要配置自定义证书

### 2. CORS 配置

在 Supabase 中配置 CORS：

```sql
-- 在 Supabase SQL Editor 中运行
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;
```

### 3. 环境变量安全

- 使用强密码和密钥
- 定期轮换密钥
- 限制访问权限

## 性能优化

### 1. 图片优化

使用 Next.js Image 组件：

```typescript
import Image from 'next/image'

<Image
  src="/product-image.jpg"
  alt="Product"
  width={500}
  height={300}
  priority
/>
```

### 2. 代码分割

使用动态导入：

```typescript
const StripeCheckout = dynamic(() => import('./StripeCheckout'), {
  ssr: false,
  loading: () => <div>Loading...</div>
})
```

### 3. 缓存策略

配置静态资源缓存：

```typescript
// next.config.ts
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['your-domain.com'],
  },
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Cache-Control', value: 'no-store' },
        ],
      },
    ]
  },
}

export default nextConfig
```

## 错误处理

### 1. 全局错误处理

```typescript
// src/app/error.tsx
'use client'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-4">Something went wrong!</h2>
        <button
          onClick={reset}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Try again
        </button>
      </div>
    </div>
  )
}
```

### 2. API 错误处理

所有 API 端点都包含错误处理和日志记录。

## 部署检查清单

### 预部署检查

- [ ] 所有测试用例通过
- [ ] 环境变量配置正确
- [ ] 数据库迁移已执行
- [ ] Webhook 端点配置正确
- [ ] SSL 证书配置完成
- [ ] 性能优化已应用
- [ ] 错误处理已配置
- [ ] 监控已设置

### 部署后检查

- [ ] 网站可以正常访问
- [ ] 支付流程工作正常
- [ ] Webhook 事件正常处理
- [ ] 数据库同步正常
- [ ] 日志记录正常工作
- [ ] 监控数据正常显示
- [ ] 错误率在正常范围内

## 维护和更新

### 1. 依赖更新

```bash
# 检查过时的依赖
npm outdated

# 更新依赖
npm update
```

### 2. 安全更新

```bash
# 检查安全漏洞
npm audit

# 修复安全漏洞
npm audit fix
```

### 3. 备份策略

- 定期备份数据库
- 备份环境变量配置
- 保持代码版本控制

## 故障排除

### 1. 常见问题

**支付失败**
- 检查 Stripe 密钥
- 验证 webhook 配置
- 查看错误日志

**Webhook 不工作**
- 验证 webhook 端点可访问
- 检查签名验证
- 确认事件监听配置

**数据库连接问题**
- 检查 Supabase 连接
- 验证环境变量
- 查看网络连接

### 2. 调试工具

- Stripe Dashboard
- Vercel Logs
- Supabase Logs
- 浏览器开发者工具

## 支持

- [Stripe 文档](https://stripe.com/docs)
- [Next.js 文档](https://nextjs.org/docs)
- [Supabase 文档](https://supabase.com/docs)
- [Vercel 文档](https://vercel.com/docs)