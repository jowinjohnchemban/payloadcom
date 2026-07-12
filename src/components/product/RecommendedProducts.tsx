'use client'

import { Product } from '@/payload-types'
import { cn } from '@/utilities/cn'
import Image from 'next/image'
import Link from 'next/link'
import { RatingAverage } from './StarRating'

interface RecommendedProductsProps {
  currentProduct: Product
  title?: string
  limit?: number
  className?: string
}

export async function RecommendedProducts({
  currentProduct,
  title = 'You Might Also Like',
  limit = 4,
  className,
}: RecommendedProductsProps) {
  const recommendedIds =
    (currentProduct.relatedProducts as string[] | Product[])
      ?.map((p) => (typeof p === 'string' ? p : p.id))
      .slice(0, limit) || []

  if (recommendedIds.length === 0) {
    return null
  }

  return (
    <div className={cn('space-y-6', className)}>
      <div>
        <h2 className="text-2xl font-bold">{title}</h2>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {recommendedIds.map((productId) => (
          <RecommendedProductCard
            key={typeof productId === 'string' ? productId : productId.id}
            productId={typeof productId === 'string' ? productId : productId.id}
          />
        ))}
      </div>
    </div>
  )
}

async function RecommendedProductCard({ productId }: { productId: string }) {
  try {
    const product = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/products/${productId}`, {
      next: { revalidate: 3600 },
    }).then((r) => r.json())

    if (!product) return null

    return (
      <Link href={`/products/${product.slug}`}>
        <div className="group space-y-3">
          <div className="relative overflow-hidden rounded-lg bg-gray-100">
            {product.gallery?.[0]?.image && (
              <Image
                src={
                  typeof product.gallery[0].image === 'string'
                    ? product.gallery[0].image
                    : product.gallery[0].image.url
                }
                alt={product.title}
                width={300}
                height={300}
                className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            )}
          </div>

          <div>
            <h3 className="font-semibold line-clamp-2 group-hover:text-blue-600">
              {product.title}
            </h3>

            <div className="mt-2 space-y-1">
              {product.priceInUSD && (
                <p className="font-bold">${(product.priceInUSD / 100).toFixed(2)}</p>
              )}

              {product.reviews && product.reviews.length > 0 && (
                <RatingAverage reviews={product.reviews} />
              )}
            </div>
          </div>
        </div>
      </Link>
    )
  } catch (error) {
    console.error(`Failed to load recommended product ${productId}:`, error)
    return null
  }
}
