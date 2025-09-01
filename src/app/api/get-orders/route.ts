import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const session_id = searchParams.get('session_id')
    const user_id = searchParams.get('user_id')

    if (!session_id && !user_id) {
      return NextResponse.json(
        { error: 'session_id or user_id is required' },
        { status: 400 }
      )
    }

    let query = supabaseAdmin
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })

    if (session_id) {
      // For debugging, let's get all orders and filter on client side
      console.log('Searching for session_id:', session_id)
    } else if (user_id) {
      query = query.eq('user_id', user_id)
    }

    const { data: orders, error } = await query

    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch orders' },
        { status: 500 }
      )
    }

    // Filter on client side for session_id
    let filteredOrders = orders || []
    if (session_id) {
      filteredOrders = orders.filter(order => 
        order.metadata?.session_id === session_id
      )
      console.log('Found', filteredOrders.length, 'orders for session_id:', session_id)
    }

    return NextResponse.json({ orders: filteredOrders })
  } catch (error) {
    console.error('Get orders error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}