# Stripe Test Page - 测试指南

## 环境配置

### 1. 安装 Stripe CLI

```bash
# macOS
brew install stripe/stripe-cli/stripe

# Windows (Scoop)
scoop bucket add stripe https://github.com/stripe/scoop-stripe-cli.git
scoop install stripe

# 其他平台
# 下载地址: https://stripe.com/docs/stripe-cli
```

### 2. 配置环境变量

创建 `.env.local` 文件：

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

### 3. 登录 Stripe CLI

```bash
stripe login
```

### 4. 启动本地开发服务器

```bash
npm run dev
```

### 5. 启动 Stripe Webhook 转发

```bash
# 在另一个终端中运行
stripe listen --forward-to localhost:3000/api/webhooks
```

## 测试流程

### 1. 测试支付流程

1. 访问 http://localhost:3000
2. 选择一个产品
3. 使用测试信用卡号：`4242 4242 4242 4242`
4. 输入任意未来日期和 CVC
5. 完成支付流程

### 2. 测试不同支付场景

#### 成功支付
- 卡号：`4242 4242 4242 4242`
- 日期：任意未来日期
- CVC：任意3位数字

#### 支付失败
- 卡号：`4000 0000 0000 0002`
- 日期：任意未来日期
- CVC：任意3位数字

#### 需要3D Secure验证
- 卡号：`4000 0000 0000 3220`
- 日期：任意未来日期
- CVC：任意3位数字

#### 卡被拒绝
- 卡号：`4000 0000 0000 9995`
- 日期：任意未来日期
- CVC：任意3位数字

### 3. 测试 Webhook 事件

使用 Stripe CLI 触发测试事件：

```bash
# 触发支付成功事件
stripe trigger payment_intent.succeeded

# 触发支付失败事件
stripe trigger payment_intent.payment_failed

# 触发支付取消事件
stripe trigger payment_intent.canceled

# 触发订阅创建事件
stripe trigger customer.subscription.created

# 触发订阅更新事件
stripe trigger customer.subscription.updated
```

### 4. 测试数据验证

#### 检查 Supabase 数据库
```sql
-- 查看订单
SELECT * FROM orders ORDER BY created_at DESC;

-- 查看产品
SELECT * FROM products WHERE active = true;

-- 查看订阅
SELECT * FROM user_subscriptions;
```

#### 检查 Stripe Dashboard
1. 登录 [Stripe Dashboard](https://dashboard.stripe.com)
2. 切换到测试模式
3. 查看支付记录、客户和订阅

## 测试用例

### 1. 支付流程测试

| 测试场景 | 测试卡号 | 预期结果 |
|---------|---------|---------|
| 成功支付 | 4242 4242 4242 4242 | 支付成功，订单状态为 succeeded |
| 支付失败 | 4000 0000 0000 0002 | 支付失败，订单状态为 failed |
| 3D Secure | 4000 0000 0000 3220 | 需要验证，成功后支付完成 |
| 卡被拒绝 | 4000 0000 0000 9995 | 支付被拒绝，显示错误信息 |

### 2. Webhook 测试

| 事件类型 | 触发方式 | 预期数据库状态 |
|---------|---------|--------------|
| payment_intent.succeeded | stripe trigger | orders.status = 'succeeded' |
| payment_intent.payment_failed | stripe trigger | orders.status = 'failed' |
| payment_intent.canceled | stripe trigger | orders.status = 'canceled' |

### 3. 错误处理测试

| 错误场景 | 触发方式 | 预期结果 |
|---------|---------|---------|
| 无效金额 | 输入负数或0 | 显示错误消息 |
| 网络错误 | 断开网络 | 显示网络错误提示 |
| 无效密钥 | 使用错误密钥 | 返回401错误 |

## 调试工具

### 1. Stripe CLI 调试
```bash
# 查看 webhook 事件
stripe logs tail

# 查看最近的 API 调用
stripe logs list
```

### 2. 浏览器开发者工具
- 检查网络请求
- 查看 Console 日志
- 监控 localStorage 状态

### 3. Supabase 日志
```sql
-- 查看最近的数据库操作
SELECT * FROM orders ORDER BY created_at DESC LIMIT 10;
```

## 常见问题解决

### 1. Webhook 签名验证失败
- 检查 STRIPE_WEBHOOK_SECRET 是否正确
- 确保 Stripe CLI 的 webhook 端点正确
- 验证请求头中的 stripe-signature

### 2. 支付失败
- 检查 Stripe 密钥是否正确
- 验证网络连接
- 查看 Stripe Dashboard 中的错误详情

### 3. 数据库同步问题
- 检查 Supabase 连接配置
- 验证数据库权限
- 查看 Supabase 日志

### 4. 前端显示问题
- 检查环境变量是否正确加载
- 验证 Stripe.js 是否正确加载
- 检查 React 组件状态

## 性能测试

### 1. 负载测试
```bash
# 使用 Apache Bench 进行简单测试
ab -n 100 -c 10 http://localhost:3000/api/products
```

### 2. 响应时间监控
- 使用浏览器开发者工具监控 API 响应时间
- 检查 Stripe API 调用延迟
- 监控数据库查询性能

## 安全测试

### 1. 输入验证
- 测试 SQL 注入防护
- 验证 XSS 防护
- 检查 CSRF 保护

### 2. 权限测试
- 验证 API 端点权限
- 检查数据库访问权限
- 测试环境变量保护

## 部署前检查清单

- [ ] 所有测试用例通过
- [ ] 环境变量配置正确
- [ ] Webhook 端点可访问
- [ ] 数据库连接正常
- [ ] 支付流程完整测试
- [ ] 错误处理正常工作
- [ ] 日志记录功能正常
- [ ] 性能指标符合要求