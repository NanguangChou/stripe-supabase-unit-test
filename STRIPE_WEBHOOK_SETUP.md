# Stripe Webhook Configuration Guide

## Problem: Payment Success but No Order Records

After successful payment completion, no order records are being created in Supabase. This is because **Stripe webhooks are not configured** to notify your application when payment events occur.

## Solution: Configure Stripe Webhooks

### 1. Get Your Webhook Endpoint URL

Your webhook endpoint is:
```
https://your-domain.com/api/webhooks
```

For local testing, use:
```
https://your-local-tunnel-url/api/webhooks
```

### 2. Configure Webhook in Stripe Dashboard

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/test/webhooks)
2. Click "Add endpoint"
3. Enter your endpoint URL
4. Select events to listen for:
   - `checkout.session.completed`
   - `checkout.session.async_payment_succeeded`
   - `checkout.session.async_payment_failed`
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `payment_intent.canceled`

5. Click "Add endpoint"

### 3. Get Webhook Signing Secret

After creating the webhook, Stripe will provide a **webhook signing secret**. Add this to your `.env.local` file:

```env
STRIPE_WEBHOOK_SECRET=whsec_your_secret_here
```

### 4. Test Webhook Configuration

Use the test endpoints I've created:

#### Test Webhook Connectivity
```bash
curl -X POST https://your-domain.com/api/test-webhook \
  -H "Content-Type: application/json" \
  -d '{"test": true}'
```

#### Manual Order Creation (for testing)
```bash
curl -X POST https://your-domain.com/api/create-order \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "test_session_123",
    "product_id": "prod_123",
    "product_name": "Test Product",
    "amount": 10.00,
    "currency": "usd",
    "customer_email": "test@example.com"
  }'
```

## Local Development Setup

### Using ngrok for Local Testing

1. Install ngrok:
```bash
npm install -g ngrok
```

2. Start your development server:
```bash
npm run dev
```

3. Create a tunnel:
```bash
ngrok http 3000
```

4. Use the ngrok URL as your webhook endpoint in Stripe Dashboard

### Verify Webhook Events

Check your server logs for webhook events:
```bash
# Look for these log messages:
"Processing checkout.session.completed"
"Order created successfully"
"Error creating order from checkout session"
```

## Troubleshooting

### Common Issues

1. **Webhook not triggered**: Check Stripe Dashboard for webhook delivery status
2. **Signature verification failed**: Ensure `STRIPE_WEBHOOK_SECRET` matches exactly
3. **Supabase connection error**: Verify `SUPABASE_SERVICE_ROLE_KEY` is correct
4. **No order created**: Check server logs for detailed error messages

### Debugging Steps

1. Test webhook connectivity with `/api/test-webhook`
2. Test order creation with `/api/create-order`
3. Check Stripe Dashboard webhook event logs
4. Verify environment variables are set correctly
5. Check server console for error messages

## Environment Variables Required

```env
# Stripe Configuration
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Application URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Webhook Event Flow

1. Customer completes payment on Stripe
2. Stripe sends webhook event to `/api/webhooks`
3. Your application verifies the webhook signature
4. Application processes the event and creates order in Supabase
5. Customer is redirected to success page with order details

## Monitoring Webhook Events

Monitor your server logs for these key messages:
- `"Webhook signature verification failed"` - Signature mismatch
- `"Processing checkout.session.completed"` - Webhook received
- `"Order created successfully"` - Order created in database
- `"Error creating order"` - Database insertion failed

This configuration ensures that orders are properly created in Supabase when payments are completed through Stripe.