'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'

export default function CancelPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center p-4">
      <div className="max-w-lg w-full">
        <div className="bg-white rounded-2xl shadow-xl border border-orange-100 overflow-hidden">
          <div className="bg-gradient-to-r from-orange-500 to-red-600 p-8 text-center">
            <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
              <span className="text-white text-3xl font-bold">✕</span>
            </div>
            
            <h1 className="text-3xl font-bold text-white mb-2">Payment Cancelled</h1>
            <p className="text-orange-100">No charges were made to your account</p>
          </div>
          
          <div className="p-8">
            <div className="bg-orange-50 rounded-xl p-6 mb-6 border border-orange-200">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                <span className="text-orange-600 font-bold text-xl mr-2">?</span>
                Why was my payment cancelled?
              </h3>
              <ul className="text-sm text-gray-600 space-y-2">
                <li className="flex items-start">
                  <span className="text-orange-500 font-bold mr-2">•</span>
                  You clicked the cancel button during checkout
                </li>
                <li className="flex items-start">
                  <span className="text-orange-500 font-bold mr-2">•</span>
                  The payment session expired
                </li>
                <li className="flex items-start">
                  <span className="text-orange-500 font-bold mr-2">•</span>
                  There was an issue with the payment method
                </li>
              </ul>
            </div>
            
            <div className="bg-blue-50 rounded-xl p-6 mb-6 border border-blue-200">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                <span className="text-blue-600 font-bold text-xl mr-2">✓</span>
                No worries!
              </h3>
              <ul className="text-sm text-gray-600 space-y-2">
                <li className="flex items-start">
                  <span className="text-green-500 font-bold mr-2">✓</span>
                  No charges were made to your account
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 font-bold mr-2">✓</span>
                  You can try again whenever you&apos;re ready
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 font-bold mr-2">✓</span>
                  Your cart items are still saved
                </li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <Button
                onClick={() => router.push('/')}
                className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200"
              >
                Try Again
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push('/')}
                className="w-full border-gray-300 hover:bg-gray-50 transition-colors font-semibold py-3 px-6 rounded-xl"
              >
                Back to Products
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}