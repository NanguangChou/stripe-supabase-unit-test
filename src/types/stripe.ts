import Stripe from 'stripe'

// Payment Intent types
export interface PaymentIntent {
  id: string
  object: 'payment_intent'
  amount: number
  currency: string
  status: Stripe.PaymentIntent.Status
  metadata: Record<string, string>
  payment_method?: string
  customer?: string
  created: number
  last_payment_error?: {
    message: string
    type: string
  }
}

// Subscription types
export interface Subscription {
  id: string
  object: 'subscription'
  customer: string
  status: Stripe.Subscription.Status
  current_period_start: number
  current_period_end: number
  cancel_at_period_end: boolean
  metadata: Record<string, string>
  items: {
    data: Array<{
      id: string
      price: {
        id: string
        product: string
        unit_amount: number
        currency: string
      }
    }>
  }
}

// Checkout Session types
export interface CheckoutSession {
  id: string
  object: 'checkout.session'
  payment_intent?: string
  customer?: string
  customer_details?: {
    email: string
  }
  amount_total?: number
  currency?: string
  metadata?: {
    product_id?: string
    product_name?: string
  }
  payment_status: 'paid' | 'unpaid' | 'no_payment_required'
  status: 'open' | 'complete' | 'expired'
}

// Webhook Event types
export interface WebhookEvent {
  id: string
  object: 'event'
  api_version: string
  created: number
  data: {
    object: PaymentIntent | Subscription | CheckoutSession
  }
  type: string
  livemode: boolean
  pending_webhooks: number
  request: {
    id: string | null
    idempotency_key: string | null
  }
}

// Event type guards
export function isPaymentIntentEvent(event: WebhookEvent): event is WebhookEvent & {
  data: { object: PaymentIntent }
} {
  return event.type.startsWith('payment_intent.')
}

export function isSubscriptionEvent(event: WebhookEvent): event is WebhookEvent & {
  data: { object: Subscription }
} {
  return event.type.startsWith('customer.subscription.')
}

export function isCheckoutSessionEvent(event: WebhookEvent): event is WebhookEvent & {
  data: { object: CheckoutSession }
} {
  return event.type.startsWith('checkout.session.')
}