import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const { session_id, product_id, product_name, amount, currency, customer_email } = await request.json()
    
    if (!session_id || !product_id) {
      return NextResponse.json(
        { error: 'session_id and product_id are required' },
        { status: 400 }
      )
    }

    console.log('Creating manual order:', {
      session_id,
      product_id,
      product_name,
      amount,
      currency,
      customer_email
    })

    // Create order in database
    const { data, error } = await supabaseAdmin
      .from('orders')
      .insert({
        user_id: 'manual_test',
        stripe_payment_intent_id: session_id,
        amount: amount || 0,
        currency: currency || 'usd',
        status: 'succeeded',
        metadata: {
          session_id: session_id,
          customer_email: customer_email,
          product_id: product_id,
          product_name: product_name,
        },
      })
      .select()

    if (error) {
      console.error('Error creating manual order:', error)
      return NextResponse.json(
        { error: 'Failed to create order', details: error.message },
        { status: 500 }
      )
    }

    console.log('Manual order created successfully:', data)

    return NextResponse.json({ 
      message: 'Order created successfully',
      order: data[0]
    })
  } catch (error) {
    console.error('Manual order creation error:', error)
    return NextResponse.json(
      { error: 'Failed to create order', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}