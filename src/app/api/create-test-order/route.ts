import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const { session_id, product_id, product_name, amount = 10.00, currency = 'usd' } = await request.json()

    if (!session_id) {
      return NextResponse.json(
        { error: 'session_id is required' },
        { status: 400 }
      )
    }

    // Create test order in database
    const orderData = {
      user_id: '00000000-0000-0000-0000-000000000000',
      stripe_payment_intent_id: `pi_test_${session_id}`,
      amount: amount,
      currency: currency,
      status: 'succeeded',
      metadata: {
        session_id: session_id,
        customer_email: 'test@example.com',
        product_id: product_id,
        product_name: product_name || 'Test Product',
      },
    }

    console.log('Creating test order with data:', orderData)

    const { data, error } = await supabaseAdmin
      .from('orders')
      .insert(orderData)
      .select()

    if (error) {
      console.error('Error creating test order:', error)
      return NextResponse.json(
        { error: 'Failed to create test order', details: error.message },
        { status: 500 }
      )
    }

    console.log('Test order created successfully:', data)

    return NextResponse.json({ 
      message: 'Test order created successfully',
      order: data[0]
    })
  } catch (error) {
    console.error('Create test order error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}