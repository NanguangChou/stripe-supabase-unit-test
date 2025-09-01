'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { Product } from '@/types/database'

interface ProductListProps {
  onProductSelect: (product: Product) => void
}

export default function ProductList({ onProductSelect }: ProductListProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products')
      const data = await response.json()

      if (data.error) {
        setError(data.error)
      } else {
        setProducts(data.products)
      }
    } catch {
      setError('Failed to fetch products')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse">
            <div className="bg-gray-200 h-48 rounded-lg mb-4"></div>
            <div className="bg-gray-200 h-4 rounded mb-2"></div>
            <div className="bg-gray-200 h-4 rounded w-3/4"></div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-500">{error}</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
      {products.map((product, index) => (
        <div
          key={product.id}
          className="group relative bg-white rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 cursor-pointer border border-gray-200 overflow-hidden transform hover:-translate-y-2"
          onClick={() => onProductSelect(product)}
        >
          {/* Popular badge for middle plan */}
          {index === 1 && (
            <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-20">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg">
                MOST POPULAR
              </div>
            </div>
          )}
          
          {/* Card header */}
          <div className="relative p-8 pb-0">
            {/* Icon */}
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl mb-6 shadow-lg">
              <span className="text-white font-bold text-xl">
                {index === 0 ? '1' : index === 1 ? '2' : '3'}
              </span>
            </div>
            
            <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors duration-300">
              {product.name}
            </h3>
            <p className="text-gray-600 leading-relaxed">
              {product.description}
            </p>
          </div>
          
          {/* Price section */}
          <div className="p-8 pt-6">
            <div className="text-center mb-8">
              <div className="text-5xl font-bold text-gray-900 mb-2">
                ${product.price.toFixed(2)}
              </div>
              <div className="text-gray-500 font-medium">
                {product.currency.toUpperCase()} <span className="text-gray-400">/month</span>
              </div>
            </div>
            
            {/* Features */}
            <div className="space-y-4 mb-8">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 font-bold text-sm">✓</span>
                </div>
                <span className="text-gray-700">All core features</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 font-bold text-sm">✓</span>
                </div>
                <span className="text-gray-700">24/7 support</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 font-bold text-sm">✓</span>
                </div>
                <span className="text-gray-700">30-day money-back guarantee</span>
              </div>
            </div>
            
            {/* CTA Button */}
            <button className={`w-full py-4 rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl ${
              index === 1 
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700' 
                : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800'
            }`}>
              <span>Get Started</span>
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}