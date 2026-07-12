'use client'

import { Button } from '@/components/ui/button'
import { cn } from '@/utilities/cn'
import { ChevronDown, X } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useState } from 'react'

interface FilterOption {
  id: string
  label: string
}

interface ShopFiltersProps {
  categories: FilterOption[]
  priceRange?: [number, number]
  onFiltersChange?: (filters: ShopFilters) => void
}

export interface ShopFilters {
  categories: string[]
  priceMin?: number
  priceMax?: number
  sort?: string
  inStock?: boolean
}

export function ShopFilters({
  categories,
  priceRange = [0, 10000],
  onFiltersChange,
}: ShopFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [openSections, setOpenSections] = useState({
    categories: true,
    price: true,
    availability: false,
  })

  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    searchParams.getAll('categories'),
  )
  const [priceMin, setPriceMin] = useState(Number(searchParams.get('priceMin')) || priceRange[0])
  const [priceMax, setPriceMax] = useState(Number(searchParams.get('priceMax')) || priceRange[1])
  const [inStock, setInStock] = useState(searchParams.get('inStock') === 'true')

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }))
  }

  const updateFilters = useCallback(() => {
    const params = new URLSearchParams()

    if (searchParams.get('q')) params.set('q', searchParams.get('q') || '')
    if (searchParams.get('sort')) params.set('sort', searchParams.get('sort') || '')

    selectedCategories.forEach((cat) => params.append('categories', cat))
    if (priceMin > priceRange[0]) params.set('priceMin', String(priceMin))
    if (priceMax < priceRange[1]) params.set('priceMax', String(priceMax))
    if (inStock) params.set('inStock', 'true')

    router.push(`?${params.toString()}`)

    onFiltersChange?.({
      categories: selectedCategories,
      priceMin: priceMin > priceRange[0] ? priceMin : undefined,
      priceMax: priceMax < priceRange[1] ? priceMax : undefined,
      inStock,
    })
  }, [
    selectedCategories,
    priceMin,
    priceMax,
    inStock,
    priceRange,
    router,
    searchParams,
    onFiltersChange,
  ])

  const toggleCategory = (categoryId: string) => {
    const updated = selectedCategories.includes(categoryId)
      ? selectedCategories.filter((id) => id !== categoryId)
      : [...selectedCategories, categoryId]

    setSelectedCategories(updated)
  }

  const clearFilters = () => {
    setSelectedCategories([])
    setPriceMin(priceRange[0])
    setPriceMax(priceRange[1])
    setInStock(false)
    router.push('?')
  }

  const hasActiveFilters =
    selectedCategories.length > 0 || priceMin > priceRange[0] || priceMax < priceRange[1] || inStock

  return (
    <div className="space-y-6">
      {/* Active Filters */}
      {hasActiveFilters && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold">Active Filters</h3>
          <div className="flex flex-wrap gap-2">
            {selectedCategories.map((catId) => {
              const cat = categories.find((c) => c.id === catId)
              return (
                <button
                  key={catId}
                  onClick={() => toggleCategory(catId)}
                  className="flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-800 hover:bg-blue-200"
                >
                  {cat?.label || catId}
                  <X className="h-3 w-3" />
                </button>
              )
            })}
            {(priceMin > priceRange[0] || priceMax < priceRange[1]) && (
              <button
                onClick={() => {
                  setPriceMin(priceRange[0])
                  setPriceMax(priceRange[1])
                }}
                className="flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-800 hover:bg-blue-200"
              >
                ${priceMin} - ${priceMax}
                <X className="h-3 w-3" />
              </button>
            )}
            {inStock && (
              <button
                onClick={() => setInStock(false)}
                className="flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-800 hover:bg-blue-200"
              >
                In Stock
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs">
            Clear All Filters
          </Button>
        </div>
      )}

      {/* Categories Filter */}
      <div className="border-b border-gray-200">
        <button
          onClick={() => toggleSection('categories')}
          className="flex w-full items-center justify-between py-3 font-semibold"
        >
          Categories
          <ChevronDown
            className={cn('h-5 w-5 transition-transform', openSections.categories && 'rotate-180')}
          />
        </button>

        {openSections.categories && (
          <div className="space-y-2 pb-4">
            {categories.map((category) => (
              <label key={category.id} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(category.id)}
                  onChange={() => toggleCategory(category.id)}
                  className="rounded border-gray-300"
                />
                <span className="text-sm">{category.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Price Filter */}
      <div className="border-b border-gray-200">
        <button
          onClick={() => toggleSection('price')}
          className="flex w-full items-center justify-between py-3 font-semibold"
        >
          Price
          <ChevronDown
            className={cn('h-5 w-5 transition-transform', openSections.price && 'rotate-180')}
          />
        </button>

        {openSections.price && (
          <div className="space-y-4 pb-4">
            <div>
              <label className="text-sm font-medium">Min Price: ${priceMin}</label>
              <input
                type="range"
                min={priceRange[0]}
                max={priceRange[1]}
                value={priceMin}
                onChange={(e) => setPriceMin(Number(e.target.value))}
                className="w-full"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Max Price: ${priceMax}</label>
              <input
                type="range"
                min={priceRange[0]}
                max={priceRange[1]}
                value={priceMax}
                onChange={(e) => setPriceMax(Number(e.target.value))}
                className="w-full"
              />
            </div>
            <Button size="sm" onClick={updateFilters} className="w-full">
              Apply
            </Button>
          </div>
        )}
      </div>

      {/* Availability Filter */}
      <div className="border-b border-gray-200">
        <button
          onClick={() => toggleSection('availability')}
          className="flex w-full items-center justify-between py-3 font-semibold"
        >
          Availability
          <ChevronDown
            className={cn(
              'h-5 w-5 transition-transform',
              openSections.availability && 'rotate-180',
            )}
          />
        </button>

        {openSections.availability && (
          <div className="space-y-2 pb-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => setInStock(e.target.checked)}
                className="rounded border-gray-300"
              />
              <span className="text-sm">In Stock Only</span>
            </label>
          </div>
        )}
      </div>

      {hasActiveFilters && (
        <Button onClick={updateFilters} className="w-full">
          Update Results
        </Button>
      )}
    </div>
  )
}
