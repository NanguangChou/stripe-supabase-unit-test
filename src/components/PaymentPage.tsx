'use client'

import { useState } from 'react'
import { Product } from '@/types/database'
import StripeCheckoutButton from './StripeCheckoutButton'
import ProductList from './ProductList'
import { Button } from '@/components/ui/button'

export default function PaymentPage() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleProductSelect = (product: Product) => {
    setSelectedProduct(product)
    setErrorMessage(null)
  }

  const handlePaymentError = (error: string) => {
    setErrorMessage(error)
  }

  const handleBackToProducts = () => {
    setSelectedProduct(null)
    setErrorMessage(null)
  }

  if (selectedProduct) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
          {/* Header Section */}
          <div className="bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 p-10 text-white">
            <Button
              onClick={handleBackToProducts}
              variant="outline"
              className="mb-8 bg-white/10 border-white/20 text-white hover:bg-white/20 transition-all duration-300 backdrop-blur-sm"
            >
              <span>← Back to Products</span>
            </Button>
            
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-6 backdrop-blur-sm">
                <span className="text-white font-bold text-2xl">✓</span>
              </div>
              <h2 className="text-4xl font-bold mb-3">{selectedProduct.name}</h2>
              <p className="text-blue-100 text-lg max-w-2xl mx-auto">{selectedProduct.description}</p>
            </div>
            
            <div className="text-center py-6">
              <div className="text-6xl font-bold mb-2">
                ${selectedProduct.price.toFixed(2)}
              </div>
              <div className="text-blue-200 font-medium">
                {selectedProduct.currency.toUpperCase()}
              </div>
            </div>
          </div>

          {/* Payment Section */}
          <div className="p-10">
            {errorMessage && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl mb-8 flex items-center shadow-sm">
                <span className="text-red-600 font-bold text-xl mr-3">!</span>
                <div className="font-medium">{errorMessage}</div>
              </div>
            )}

            <div className="space-y-8">
              {/* Security Features */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-200">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center text-lg">
                  <span className="text-green-600 font-bold text-xl mr-3">✓</span>
                  Secure Payment Guarantee
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-green-600 font-bold">S</span>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">PCI DSS Compliant</div>
                      <div className="text-sm text-gray-600">Bank-level security</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-green-600 font-bold">L</span>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">256-bit SSL</div>
                      <div className="text-sm text-gray-600">Encrypted connection</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-green-600 font-bold">D</span>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">No Data Storage</div>
                      <div className="text-sm text-gray-600">Your info is safe</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Button */}
              <div className="text-center">
                <StripeCheckoutButton
                  product={selectedProduct}
                  onError={handlePaymentError}
                />
              </div>
              
              {/* Trust Badges */}
              <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-600">
                <div className="flex items-center space-x-2 bg-blue-50 px-4 py-2 rounded-full">
                  <span className="text-blue-500 font-bold">✓</span>
                  <span className="font-medium">30-day money-back guarantee</span>
                </div>
                <div className="flex items-center space-x-2 bg-purple-50 px-4 py-2 rounded-full">
                  <span className="text-purple-500 font-bold">⚡</span>
                  <span className="font-medium">Instant access</span>
                </div>
                <div className="flex items-center space-x-2 bg-green-50 px-4 py-2 rounded-full">
                  <span className="text-green-500 font-bold">✓</span>
                  <span className="font-medium">Secure checkout</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-16">
      <div className="text-center mb-16">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl mb-6 shadow-xl">
          <span className="text-white font-bold text-2xl">$</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
          Choose Your Plan
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed mb-8">
          Select the perfect plan for your needs. All plans include a 30-day money-back guarantee.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <div className="flex items-center space-x-2 bg-green-50 px-4 py-2 rounded-full border border-green-200">
            <span className="text-green-500 font-bold">✓</span>
            <span className="text-green-700 font-medium">30-day money-back guarantee</span>
          </div>
          <div className="flex items-center space-x-2 bg-blue-50 px-4 py-2 rounded-full border border-blue-200">
            <span className="text-blue-500 font-bold">✓</span>
            <span className="text-blue-700 font-medium">Secure checkout</span>
          </div>
          <div className="flex items-center space-x-2 bg-purple-50 px-4 py-2 rounded-full border border-purple-200">
            <span className="text-purple-500 font-bold">⚡</span>
            <span className="text-purple-700 font-medium">Instant access</span>
          </div>
        </div>
      </div>
      <ProductList onProductSelect={handleProductSelect} />
    </div>
  )
}