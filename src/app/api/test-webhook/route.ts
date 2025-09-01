import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('Test webhook received:', body)
    
    // Test Supabase connection
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('count')
      .single()
    
    if (error) {
      console.error('Supabase connection error:', error)
      return NextResponse.json({ 
        error: 'Supabase connection failed',
        details: error.message 
      }, { status: 500 })
    }
    
    return NextResponse.json({ 
      message: 'Test webhook received successfully',
      supabaseConnected: true,
      orderCount: data?.count || 0,
      receivedData: body 
    })
  } catch (error) {
    console.error('Test webhook error:', error)
    return NextResponse.json({ 
      error: 'Test webhook failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}