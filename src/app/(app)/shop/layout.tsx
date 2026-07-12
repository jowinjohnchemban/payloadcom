import { FilterList } from '@/components/layout/search/filter'
import { Search } from '@/components/Search'
import { ShopFilters } from '@/components/Shop/ShopFilters'
import { sorting } from '@/lib/constants'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React, { Suspense } from 'react'

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const payload = await getPayload({ config: configPromise })
  const categoriesResult = await payload.find({
    collection: 'categories',
    sort: 'title',
    limit: 100,
    select: { title: true },
  })
  const categoryOptions = categoriesResult.docs.map((cat) => ({
    id: String(cat.id),
    label: cat.title,
  }))

  return (
    <Suspense fallback={null}>
      <div className="container flex flex-col gap-8 my-16 pb-4">
        <Search className="mb-8" />

        <div className="flex flex-col md:flex-row items-start gap-8">
          <div className="w-full flex-none flex flex-col gap-6 md:w-56">
            <ShopFilters categories={categoryOptions} />
            <FilterList list={sorting} title="Sort by" />
          </div>
          <div className="min-h-screen w-full">{children}</div>
        </div>
      </div>
    </Suspense>
  )
}
