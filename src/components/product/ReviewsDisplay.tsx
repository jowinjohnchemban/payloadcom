import { Review } from '@/payload-types'
import { formatDateTime } from '@/utilities/formatDateTime'
import { StarRating } from './StarRating'

interface ReviewsDisplayProps {
  reviews: Review[]
  loading?: boolean
}

export function ReviewsDisplay({ reviews, loading }: ReviewsDisplayProps) {
  if (loading) {
    return <div className="space-y-4">Loading reviews...</div>
  }

  if (!reviews || reviews.length === 0) {
    return (
      <div className="rounded-lg bg-gray-50 p-8 text-center">
        <p className="text-gray-600">No reviews yet. Be the first to review this product!</p>
      </div>
    )
  }

  const approved = reviews.filter((r) => r.status === 'approved')

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h3 className="mb-4 text-lg font-semibold">Customer Reviews</h3>
        <div className="space-y-4">
          {approved.map((review) => (
            <div
              key={typeof review.id === 'string' ? review.id : review.id}
              className="border-b border-gray-200 pb-4 last:border-0"
            >
              <div className="mb-2 flex items-start justify-between">
                <div>
                  <div className="mb-1 flex items-center gap-2">
                    <StarRating rating={review.rating} size="sm" />
                    <span className="font-semibold">{review.title}</span>
                  </div>
                  <p className="text-sm text-gray-600">
                    {typeof review.user === 'object' && review.user?.email
                      ? review.user.email.split('@')[0]
                      : 'Anonymous'}
                  </p>
                </div>
                {review.verified && (
                  <span className="rounded bg-green-100 px-2 py-1 text-xs font-medium text-green-800">
                    Verified Purchase
                  </span>
                )}
              </div>
              <p className="mb-2 text-gray-700">{review.comment}</p>
              <p className="text-xs text-gray-500">
                {review.createdAt && formatDateTime(new Date(review.createdAt))}
              </p>
              {review.helpful > 0 && (
                <p className="mt-2 text-xs text-gray-600">👍 {review.helpful} found this helpful</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
