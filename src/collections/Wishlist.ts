import { isAdmin } from '@/access/isAdmin'
import type { CollectionConfig } from 'payload'
import { APIError } from 'payload'

export const Wishlist: CollectionConfig = {
  slug: 'wishlist',
  labels: {
    singular: 'Wishlist Item',
    plural: 'Wishlist Items',
  },
  admin: {
    useAsTitle: 'product',
    defaultColumns: ['product', 'user', 'createdAt'],
    group: 'Customer',
    hidden: true, // Hidden from main nav, manage via customer account
  },
  access: {
    create: ({ req }) => !!req.user,
    read: ({ req, data }) => {
      if (isAdmin({ req })) return true
      // Users can only see their own wishlist
      return req.user?.id === (typeof data?.user === 'string' ? data.user : data?.user?.id)
    },
    update: ({ req, data }) => {
      if (isAdmin({ req })) return true
      return req.user?.id === (typeof data?.user === 'string' ? data.user : data?.user?.id)
    },
    delete: ({ req, data }) => {
      if (isAdmin({ req })) return true
      return req.user?.id === (typeof data?.user === 'string' ? data.user : data?.user?.id)
    },
  },
  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      admin: {
        condition: () => false, // Set automatically
      },
    },
    {
      name: 'product',
      type: 'relationship',
      relationTo: 'products',
      required: true,
    },
    {
      name: 'notes',
      type: 'textarea',
      maxLength: 500,
      admin: {
        description: 'Personal notes about this item',
      },
    },
  ],
  timestamps: true,
  endpoints: [
    {
      path: '/add',
      method: 'post',
      handler: async (req) => {
        if (!req.user) {
          throw new APIError('Unauthorized', 401)
        }

        const { product } = await req.json()

        if (!product) {
          throw new APIError('Product ID is required', 400)
        }

        // Check if already wishlisted
        const existing = await req.payload.find({
          collection: 'wishlist',
          where: {
            product: { equals: product },
            user: { equals: req.user.id },
          },
          limit: 1,
        })

        if (existing.docs.length > 0) {
          throw new APIError('Already in wishlist', 400)
        }

        const wishlistItem = await req.payload.create({
          collection: 'wishlist',
          data: {
            product,
            user: req.user.id,
          },
          overrideAccess: false,
        })

        return Response.json(wishlistItem, { status: 201 })
      },
    },
    {
      path: '/list',
      method: 'get',
      handler: async (req) => {
        if (!req.user) {
          throw new APIError('Unauthorized', 401)
        }

        const url = new URL(req.url)
        const productId = url.searchParams.get('product')

        if (!productId) {
          // Return all wishlist items for the user
          const wishlist = await req.payload.find({
            collection: 'wishlist',
            where: {
              user: { equals: req.user.id },
            },
            populate: { product: true },
            sort: '-createdAt',
          })

          return Response.json({ items: wishlist.docs, total: wishlist.totalDocs })
        }

        // Check if specific product is wishlisted
        const existing = await req.payload.find({
          collection: 'wishlist',
          where: {
            product: { equals: productId },
            user: { equals: req.user.id },
          },
          limit: 1,
        })

        return Response.json({ wishlisted: existing.docs.length > 0 })
      },
    },
    {
      path: '/remove',
      method: 'delete',
      handler: async (req) => {
        if (!req.user) {
          throw new APIError('Unauthorized', 401)
        }

        const { product } = await req.json()

        if (!product) {
          throw new APIError('Product ID is required', 400)
        }

        const wishlistItem = await req.payload.find({
          collection: 'wishlist',
          where: {
            product: { equals: product },
            user: { equals: req.user.id },
          },
          limit: 1,
        })

        if (wishlistItem.docs.length === 0) {
          throw new APIError('Item not found in wishlist', 404)
        }

        await req.payload.delete({
          collection: 'wishlist',
          id: wishlistItem.docs[0].id,
          overrideAccess: false,
        })

        return Response.json({ success: true })
      },
    },
  ],
}
