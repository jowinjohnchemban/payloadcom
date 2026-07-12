'use client'

import { Button } from '@/components/ui/button'
import { Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'

interface WishlistRemoveButtonProps {
  productId: string
  wishlistItemId: string
}

export function WishlistRemoveButton({ productId }: WishlistRemoveButtonProps) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleRemove = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/wishlist/remove', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product: productId }),
      })

      if (!response.ok) throw new Error('Failed to remove')

      toast.success('Removed from wishlist')
      router.refresh()
    } catch {
      toast.error('Failed to remove item')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      onClick={handleRemove}
      disabled={loading}
      variant="ghost"
      size="sm"
      className="text-destructive hover:text-destructive hover:bg-destructive/10"
      title="Remove from wishlist"
    >
      <Trash2 className="h-4 w-4" />
      <span className="sr-only">Remove</span>
    </Button>
  )
}
