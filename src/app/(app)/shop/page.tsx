import { Grid } from '@/components/Grid'
import { ProductGridItem } from '@/components/ProductGridItem'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

export const metadata = {
  description: 'Search for products in the store.',
  title: 'Shop',
}

type SearchParams = { [key: string]: string | string[] | undefined }

type Props = {
  searchParams: Promise<SearchParams>
}

export default async function ShopPage({ searchParams }: Props) {
  const params = await searchParams
  const searchValue = params.q as string | undefined
  const sort = params.sort as string | undefined
  const category = params.category as string | undefined
  const categoriesParam = params.categories
  const priceMin = params.priceMin ? Number(params.priceMin) : undefined
  const priceMax = params.priceMax ? Number(params.priceMax) : undefined
  const inStock = params.inStock === 'true'

  const selectedCategories = categoriesParam
    ? Array.isArray(categoriesParam)
      ? categoriesParam
      : [categoriesParam]
    : category
      ? [category]
      : []

  const payload = await getPayload({ config: configPromise })

  // Fetch categories for filter sidebar
  const categoriesResult = await payload.find({
    collection: 'categories',
    limit: 100,
    select: { title: true },
  })

  const categoryOptions = categoriesResult.docs.map((cat) => ({
    id: String(cat.id),
    label: cat.title,
  }))

  // Build where clause
  const andClauses: object[] = [{ _status: { equals: 'published' } }]

  if (searchValue) {
    andClauses.push({
      or: [{ title: { like: searchValue } }, { description: { like: searchValue } }],
    })
  }

  if (selectedCategories.length > 0) {
    andClauses.push({ categories: { in: selectedCategories } })
  }

  if (priceMin !== undefined) {
    andClauses.push({ priceInUSD: { greater_than_equal: priceMin } })
  }

  if (priceMax !== undefined) {
    andClauses.push({ priceInUSD: { less_than_equal: priceMax } })
  }

  if (inStock) {
    andClauses.push({ inventory: { greater_than: 0 } })
  }

  const products = await payload.find({
    collection: 'products',
    draft: false,
    overrideAccess: false,
    select: {
      title: true,
      slug: true,
      gallery: true,
      categories: true,
      priceInUSD: true,
    },
    sort: sort || 'title',
    where: { and: andClauses },
  })

  const resultsText = products.docs.length > 1 ? 'results' : 'result'

  return (
    <div>
      {searchValue ? (
        <p className="mb-6 text-sm text-muted-foreground">
          {products.docs.length === 0
            ? 'No products match '
            : `${products.docs.length} ${resultsText} for `}
          <span className="font-bold text-foreground">&quot;{searchValue}&quot;</span>
        </p>
      ) : null}

      {!searchValue && products.docs.length === 0 && (
        <p className="mb-4 text-muted-foreground">No products found. Try different filters.</p>
      )}

      {products.docs.length > 0 ? (
        <Grid className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {products.docs.map((product) => (
            <ProductGridItem key={product.id} product={product} />
          ))}
        </Grid>
      ) : null}
    </div>
  )
}
