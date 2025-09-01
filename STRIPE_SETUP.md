# Stripe CLI 安装和配置指南

## 问题分析
支付成功后无法在数据库查到订单号的主要原因是：
1. Stripe CLI 未运行，无法接收webhook事件
2. 需要手动配置webhook端点

## 解决方案

### 1. 安装 Stripe CLI

#### macOS (使用 Homebrew)
```bash
brew install stripe/stripe-cli/stripe
```

#### 其他系统
参考官方文档：https://stripe.com/docs/stripe-cli

### 2. 登录 Stripe
```bash
stripe login
```
这将打开浏览器进行身份验证。

### 3. 配置 Webhook
在项目根目录运行：
```bash
stripe listen --forward-to localhost:3001/api/webhooks
```

### 4. 获取 Webhook 签名密钥
运行上述命令后，Stripe CLI会显示webhook签名密钥：
```
> Ready! Your webhook signing secret is whsec_...
```
将这个密钥添加到 `.env.local` 文件中的 `STRIPE_WEBHOOK_SECRET`。

### 5. 测试 Webhook
```bash
stripe trigger checkout.session.completed
```

## 临时解决方案

如果无法安装Stripe CLI，可以使用测试端点模拟订单创建：

### 创建测试订单
```bash
curl -X POST http://localhost:3001/api/create-test-order \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "test_session_123",
    "product_id": "prod_test",
    "product_name": "Test Product",
    "amount": 10.00
  }'
```

### 查询订单
```bash
curl "http://localhost:3001/api/get-orders?session_id=test_session_123"
```

## 数据库结构检查

确保 `orders` 表包含以下字段：
- `id` (UUID, primary key)
- `user_id` (text)
- `stripe_payment_intent_id` (text)
- `amount` (numeric)
- `currency` (text)
- `status` (text)
- `metadata` (jsonb)
- `created_at` (timestamp)

## 完整的支付流程

1. 用户选择产品并点击支付
2. 创建 Stripe Checkout Session
3. 用户完成支付
4. Stripe 发送 webhook 事件到 `/api/webhooks`
5. Webhook 处理器在数据库中创建订单记录
6. 用户重定向到成功页面，页面查询订单信息

## 常见问题

1. **端口冲突**: 确保 `.env.local` 中的 `NEXT_PUBLIC_APP_URL` 端口与实际运行端口一致
2. **环境变量**: 检查所有必要的环境变量是否正确配置
3. **数据库权限**: 确保Supabase service role key有足够的权限
4. **Webhook 签名**: 确保 `STRIPE_WEBHOOK_SECRET` 正确配置