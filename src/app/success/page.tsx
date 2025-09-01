'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'

function SuccessContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const sessionId = searchParams.get('session_id')
    
    if (sessionId) {
      fetchOrderDetails(sessionId)
    } else {
      setLoading(false)
    }
  }, [searchParams])

  const fetchOrderDetails = async (sessionId: string) => {
    try {
      const response = await fetch(`/api/get-orders?session_id=${sessionId}`)
      const data = await response.json()

      if (data.error) {
        setError(data.error)
      } else if (data.orders && data.orders.length > 0) {
        setOrder(data.orders[0])
      } else {
        setError('Order not found')
      }
    } catch {
      setError('Failed to fetch order details')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center p-4">
      <div className="max-w-lg w-full">
        <div className="bg-white rounded-2xl shadow-xl border border-green-100 overflow-hidden">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-8 text-center">
            <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
              <span className="text-white text-3xl font-bold">✓</span>
            </div>
            
            <h1 className="text-3xl font-bold text-white mb-2">Payment Successful!</h1>
            <p className="text-green-100">Thank you for your purchase</p>
          </div>
          
          <div className="p-8">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-center">
                <span className="text-red-600 font-bold text-xl mr-2">!</span>
                {error}
              </div>
            )}
            
            {order && (
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 mb-6 border border-green-200">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                  <span className="text-green-600 font-bold text-xl mr-2">📋</span>
                  Order Details
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Product:</span>
                    <span className="font-medium text-gray-900">{order.metadata.product_name || 'Unknown'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Amount:</span>
                    <span className="font-bold text-green-600">${order.amount.toFixed(2)} {order.currency.toUpperCase()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Status:</span>
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                      {order.status}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Order ID:</span>
                    <span className="font-mono text-sm text-gray-700">{order.id}</span>
                  </div>
                  {order.metadata.customer_email && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Email:</span>
                      <span className="text-gray-700">{order.metadata.customer_email}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            <div className="bg-blue-50 rounded-xl p-6 mb-6 border border-blue-200">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                <span className="text-blue-600 font-bold text-xl mr-2">?</span>
                What&apos;s Next?
              </h3>
              <ul className="text-sm text-gray-600 space-y-2">
                <li className="flex items-start">
                  <span className="text-green-500 font-bold mr-2">✓</span>
                  You will receive a confirmation email shortly
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 font-bold mr-2">✓</span>
                  Your order is being processed
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 font-bold mr-2">✓</span>
                  You can access your purchase in your account
                </li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <Button
                onClick={() => router.push('/')}
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200"
              >
                Back to Products
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push('/')}
                className="w-full border-gray-300 hover:bg-gray-50 transition-colors font-semibold py-3 px-6 rounded-xl"
              >
                View Your Orders
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

interface Order {
  id: string
  amount: number
  currency: string
  status: string
  created_at: string
  metadata: {
    product_name?: string
    customer_email?: string
  }
}

export default function SuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    }>
      <SuccessContent />
    </Suspense>
  )
}