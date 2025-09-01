'use client'

import { useState } from 'react'
import { Product } from '@/types/database'

interface StripeCheckoutButtonProps {
  product: Product
  onError?: (error: string) => void
}

export default function StripeCheckoutButton({ 
  product, 
  onError 
}: StripeCheckoutButtonProps) {
  const [isLoading, setIsLoading] = useState(false)

  const handleCheckout = async () => {
    setIsLoading(true)
    
    try {
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          product_id: product.id,
          success_url: `${window.location.origin}/success?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${window.location.origin}/cancel`,
        }),
      })

      const data = await response.json()

      if (data.error) {
        onError?.(data.error)
      } else if (data.url) {
        // 跳转到 Stripe Checkout 页面
        window.location.href = data.url
      } else {
        onError?.('Failed to create checkout session')
      }
    } catch {
      onError?.('An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <button
      onClick={handleCheckout}
      disabled={isLoading}
      className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-4 px-6 rounded-xl transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg hover:shadow-xl flex items-center justify-center space-x-2"
    >
      {isLoading ? (
        <>
          <span className="animate-spin inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-3"></span>
          Processing...
        </>
      ) : (
        <>
          <span className="mr-2">💳</span>
          Pay ${product.price.toFixed(2)} {product.currency.toUpperCase()}
        </>
      )}
    </button>
  )
}