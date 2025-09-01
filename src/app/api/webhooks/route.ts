import { NextRequest, NextResponse } from 'next/server'
import stripe from '@/lib/stripe'
import { supabaseAdmin } from '@/lib/supabase'
import { 
  WebhookEvent, 
  isPaymentIntentEvent, 
  isSubscriptionEvent,
  isCheckoutSessionEvent,
  PaymentIntent,
  Subscription,
  CheckoutSession
} from '@/types/stripe'

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get('stripe-signature')!

    let event: WebhookEvent

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret) as WebhookEvent
    } catch (err) {
      console.error('Webhook signature verification failed:', err)
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    // Handle the event
    if (isPaymentIntentEvent(event)) {
      const paymentIntent = event.data.object as PaymentIntent
      switch (event.type) {
        case 'payment_intent.succeeded':
          await handlePaymentIntentSucceeded(paymentIntent)
          break
        case 'payment_intent.payment_failed':
          await handlePaymentIntentFailed(paymentIntent)
          break
        case 'payment_intent.canceled':
          await handlePaymentIntentCanceled(paymentIntent)
          break
      }
    } else if (isSubscriptionEvent(event)) {
      const subscription = event.data.object as Subscription
      switch (event.type) {
        case 'customer.subscription.created':
          await handleSubscriptionCreated(subscription)
          break
        case 'customer.subscription.updated':
          await handleSubscriptionUpdated(subscription)
          break
        case 'customer.subscription.deleted':
          await handleSubscriptionDeleted(subscription)
          break
      }
    } else if (isCheckoutSessionEvent(event)) {
      const session = event.data.object as CheckoutSession
      switch (event.type) {
        case 'checkout.session.completed':
          await handleCheckoutSessionCompleted(session)
          break
        case 'checkout.session.async_payment_succeeded':
          await handleCheckoutSessionCompleted(session)
          break
        case 'checkout.session.async_payment_failed':
          await handleCheckoutSessionFailed(session)
          break
        default:
          console.log(`Unhandled checkout session event type: ${event.type}`)
      }
    } else {
      console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 })
  }
}

async function handleCheckoutSessionCompleted(session: CheckoutSession) {
  try {
    console.log('Processing checkout.session.completed:', {
      session_id: session.id,
      payment_intent: session.payment_intent,
      customer: session.customer,
      amount_total: session.amount_total,
      currency: session.currency,
      payment_status: session.payment_status,
      status: session.status,
      metadata: session.metadata,
      customer_details: session.customer_details
    })

    // Create order in database for checkout session
    const orderData = {
      user_id: session.customer || '00000000-0000-0000-0000-000000000000', // Use default UUID for anonymous users
      stripe_payment_intent_id: session.payment_intent || session.id,
      amount: session.amount_total ? session.amount_total / 100 : 0, // Convert from cents
      currency: session.currency || 'usd',
      status: 'succeeded',
      metadata: {
        session_id: session.id,
        customer_email: session.customer_details?.email,
        product_id: session.metadata?.product_id,
        product_name: session.metadata?.product_name,
        is_anonymous: !session.customer, // Flag to identify anonymous orders
      },
    }

    console.log('Creating order with data:', orderData)

    const { data, error } = await supabaseAdmin
      .from('orders')
      .insert(orderData)
      .select()

    if (error) {
      console.error('Error creating order from checkout session:', error)
      console.error('Error details:', {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint
      })
      return
    }

    console.log(`Order created successfully for checkout session ${session.id}:`, data)
  } catch (error) {
    console.error('Error handling checkout.session.completed:', error)
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace')
  }
}

async function handleCheckoutSessionFailed(session: CheckoutSession) {
  try {
    // Create order in database for failed checkout session
    const { error } = await supabaseAdmin
      .from('orders')
      .insert({
        user_id: session.customer || '00000000-0000-0000-0000-000000000000', // Use default UUID for anonymous users
        stripe_payment_intent_id: session.payment_intent || session.id,
        amount: session.amount_total ? session.amount_total / 100 : 0, // Convert from cents
        currency: session.currency || 'usd',
        status: 'failed',
        metadata: {
          session_id: session.id,
          customer_email: session.customer_details?.email,
          product_id: session.metadata?.product_id,
          product_name: session.metadata?.product_name,
          is_anonymous: !session.customer, // Flag to identify anonymous orders
        },
      })

    if (error) {
      console.error('Error creating failed order from checkout session:', error)
    }

    console.log(`Checkout session ${session.id} failed`)
  } catch (error) {
    console.error('Error handling checkout.session.async_payment_failed:', error)
  }
}

async function handlePaymentIntentSucceeded(paymentIntent: PaymentIntent) {
  try {
    // First, get the existing order to preserve its metadata
    const { data: existingOrder, error: fetchError } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('stripe_payment_intent_id', paymentIntent.id)
      .single()

    if (fetchError) {
      console.error('Error fetching existing order:', fetchError)
      return
    }

    // Update order status in database but preserve the original metadata
    const { error } = await supabaseAdmin
      .from('orders')
      .update({
        status: 'succeeded',
        metadata: {
          ...existingOrder.metadata, // Preserve original metadata
          stripe_payment_intent: paymentIntent, // Add payment intent data
        },
      })
      .eq('stripe_payment_intent_id', paymentIntent.id)

    if (error) {
      console.error('Error updating order:', error)
    }

    console.log(`PaymentIntent ${paymentIntent.id} succeeded`)
  } catch (error) {
    console.error('Error handling payment_intent.succeeded:', error)
  }
}

async function handlePaymentIntentFailed(paymentIntent: PaymentIntent) {
  try {
    // Update order status in database
    const { error } = await supabaseAdmin
      .from('orders')
      .update({
        status: 'failed',
        metadata: {
          ...paymentIntent.metadata,
          stripe_payment_intent: paymentIntent,
        },
      })
      .eq('stripe_payment_intent_id', paymentIntent.id)

    if (error) {
      console.error('Error updating order:', error)
    }

    console.log(`PaymentIntent ${paymentIntent.id} failed`)
  } catch (error) {
    console.error('Error handling payment_intent.payment_failed:', error)
  }
}

async function handlePaymentIntentCanceled(paymentIntent: PaymentIntent) {
  try {
    // Update order status in database
    const { error } = await supabaseAdmin
      .from('orders')
      .update({
        status: 'canceled',
        metadata: {
          ...paymentIntent.metadata,
          stripe_payment_intent: paymentIntent,
        },
      })
      .eq('stripe_payment_intent_id', paymentIntent.id)

    if (error) {
      console.error('Error updating order:', error)
    }

    console.log(`PaymentIntent ${paymentIntent.id} canceled`)
  } catch (error) {
    console.error('Error handling payment_intent.canceled:', error)
  }
}

async function handleSubscriptionCreated(subscription: Subscription) {
  try {
    // Create or update subscription in database
    const { error } = await supabaseAdmin
      .from('user_subscriptions')
      .upsert({
        user_id: subscription.metadata.user_id || subscription.customer,
        stripe_subscription_id: subscription.id,
        stripe_customer_id: subscription.customer,
        status: subscription.status,
        current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
        current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
        cancel_at_period_end: subscription.cancel_at_period_end,
      })

    if (error) {
      console.error('Error creating subscription:', error)
    }

    console.log(`Subscription ${subscription.id} created`)
  } catch (error) {
    console.error('Error handling customer.subscription.created:', error)
  }
}

async function handleSubscriptionUpdated(subscription: Subscription) {
  try {
    // Update subscription in database
    const { error } = await supabaseAdmin
      .from('user_subscriptions')
      .update({
        status: subscription.status,
        current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
        current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
        cancel_at_period_end: subscription.cancel_at_period_end,
      })
      .eq('stripe_subscription_id', subscription.id)

    if (error) {
      console.error('Error updating subscription:', error)
    }

    console.log(`Subscription ${subscription.id} updated`)
  } catch (error) {
    console.error('Error handling customer.subscription.updated:', error)
  }
}

async function handleSubscriptionDeleted(subscription: Subscription) {
  try {
    // Update subscription status in database
    const { error } = await supabaseAdmin
      .from('user_subscriptions')
      .update({
        status: 'canceled',
      })
      .eq('stripe_subscription_id', subscription.id)

    if (error) {
      console.error('Error updating subscription:', error)
    }

    console.log(`Subscription ${subscription.id} deleted`)
  } catch (error) {
    console.error('Error handling customer.subscription.deleted:', error)
  }
}