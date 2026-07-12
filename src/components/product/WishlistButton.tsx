'use client'

import { Button } from '@/components/ui/button'
import { cn } from '@/utilities/cn'
import { Heart } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

interface WishlistButtonProps {
  productId: string
  className?: string
}

export function WishlistButton({ productId, className }: WishlistButtonProps) {
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    // Check if user is authenticated
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/me')
        setIsAuthenticated(response.ok)

        if (response.ok) {
          // Check if product is in wishlist
          const wishlistResponse = await fetch(`/api/wishlist/list?product=${productId}`)
          if (wishlistResponse.ok) {
            const data = await wishlistResponse.json()
            setIsWishlisted(data.wishlisted)
          }
        }
      } catch (error) {
        console.error('Auth check error:', error)
      }
    }

    checkAuth()
  }, [productId])

  const handleWishlistToggle = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to save items to your wishlist')
      return
    }

    setLoading(true)
    try {
      const endpoint = isWishlisted ? '/api/wishlist/remove' : '/api/wishlist/add'
      const method = isWishlisted ? 'DELETE' : 'POST'

      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product: productId }),
      })

      if (!response.ok) {
        throw new Error('Failed to update wishlist')
      }

      setIsWishlisted(!isWishlisted)
      toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update wishlist')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      onClick={handleWishlistToggle}
      disabled={loading}
      variant="outline"
      size="icon"
      className={cn(className, 'transition-colors')}
      title={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
    >
      <Heart className={cn('h-5 w-5', isWishlisted && 'fill-red-500 text-red-500')} />
      <span className="sr-only">{isWishlisted ? 'Remove from' : 'Add to'} wishlist</span>
    </Button>
  )
}
