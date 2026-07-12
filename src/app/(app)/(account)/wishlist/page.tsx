import type { Metadata } from 'next'

import { Price } from '@/components/Price'
import { WishlistRemoveButton } from '@/components/product/WishlistRemoveButton'
import { Button } from '@/components/ui/button'
import type { Media, Product } from '@/payload-types'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import configPromise from '@payload-config'
import { headers as getHeaders } from 'next/headers.js'
import Image from 'next/image'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

export default async function WishlistPage() {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  if (!user) {
    redirect(`/login?warning=${encodeURIComponent('Please login to view your wishlist.')}`)
  }

  const wishlistResult = await payload.find({
    collection: 'wishlist',
    depth: 2,
    overrideAccess: false,
    user,
    where: {
      user: { equals: user.id },
    },
    sort: '-createdAt',
  })

  const items = wishlistResult.docs

  return (
    <div className="border p-8 rounded-lg bg-primary-foreground w-full">
      <h1 className="text-3xl font-medium mb-8">My Wishlist</h1>

      {items.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">Your wishlist is empty.</p>
          <Button asChild>
            <Link href="/shop">Browse products</Link>
          </Button>
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          {items.map((item) => {
            const product = typeof item.product === 'object' ? (item.product as Product) : null
            if (!product) return null

            const image =
              product.gallery?.[0]?.image && typeof product.gallery[0].image !== 'string'
                ? (product.gallery[0].image as Media)
                : null

            return (
              <li
                key={item.id}
                className="flex items-center gap-4 rounded-lg border p-4 bg-background"
              >
                {image?.url ? (
                  <Link href={`/products/${product.slug}`} className="shrink-0">
                    <Image
                      src={image.url}
                      alt={image.alt || product.title}
                      width={80}
                      height={80}
                      className="rounded-md object-cover aspect-square"
                    />
                  </Link>
                ) : (
                  <div className="w-20 h-20 rounded-md bg-muted shrink-0" />
                )}

                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${product.slug}`}
                    className="font-medium hover:underline line-clamp-2"
                  >
                    {product.title}
                  </Link>
                  {typeof product.priceInUSD === 'number' && (
                    <p className="text-sm text-muted-foreground mt-1">
                      <Price amount={product.priceInUSD} />
                    </p>
                  )}
                  {item.notes && (
                    <p className="text-xs text-muted-foreground mt-1 italic">{item.notes}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button asChild size="sm">
                    <Link href={`/products/${product.slug}`}>View</Link>
                  </Button>
                  <WishlistRemoveButton
                    productId={String(product.id)}
                    wishlistItemId={String(item.id)}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export const metadata: Metadata = {
  description: 'View and manage your saved products.',
  openGraph: mergeOpenGraph({
    title: 'Wishlist',
    url: '/wishlist',
  }),
  title: 'Wishlist',
}
