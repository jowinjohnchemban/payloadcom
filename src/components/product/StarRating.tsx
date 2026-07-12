'use client'

import { cn } from '@/utilities/cn'
import { Star } from 'lucide-react'

interface StarRatingProps {
  rating: number
  size?: 'sm' | 'md' | 'lg'
  interactive?: boolean
  onRatingChange?: (rating: number) => void
}

export function StarRating({
  rating,
  size = 'md',
  interactive = false,
  onRatingChange,
}: StarRatingProps) {
  const sizeMap = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  }

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => {
            if (interactive && onRatingChange) {
              onRatingChange(star)
            }
          }}
          disabled={!interactive}
          className={cn(
            sizeMap[size],
            'transition-colors',
            interactive ? 'cursor-pointer hover:text-yellow-400' : 'cursor-default',
          )}
        >
          <Star
            className={cn(
              'w-full h-full',
              star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300',
            )}
          />
        </button>
      ))}
    </div>
  )
}

export function RatingAverage({ reviews }: { reviews: Array<{ rating: number }> }) {
  if (!reviews || reviews.length === 0) return null

  const average = (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)

  return (
    <div className="flex items-center gap-2">
      <span className="text-lg font-semibold">{average}</span>
      <StarRating rating={Math.round(Number(average))} size="sm" />
      <span className="text-sm text-gray-600">({reviews.length} reviews)</span>
    </div>
  )
}
