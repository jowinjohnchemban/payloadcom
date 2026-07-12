import { isAdmin } from '@/access/isAdmin'
import { isDocumentOwner } from '@/access/isDocumentOwner'
import type { CollectionConfig } from 'payload'
import { APIError } from 'payload'

export const Reviews: CollectionConfig = {
  slug: 'reviews',
  labels: {
    singular: 'Review',
    plural: 'Reviews',
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'product', 'rating', 'user', 'verified', 'createdAt'],
    group: 'Content',
  },
  access: {
    create: ({ req }) => !!req.user,
    read: () => true,
    update: ({ req, data }) => isAdmin({ req }) || isDocumentOwner({ req, data }),
    delete: ({ req, data }) => isAdmin({ req }) || isDocumentOwner({ req, data }),
  },
  fields: [
    {
      name: 'product',
      type: 'relationship',
      relationTo: 'products',
      required: true,
      admin: {
        condition: () => false, // Hidden in admin, set via API
      },
    },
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
      name: 'rating',
      type: 'number',
      required: true,
      min: 1,
      max: 5,
      admin: {
        description: 'Star rating from 1 to 5',
      },
    },
    {
      name: 'title',
      type: 'text',
      required: true,
      maxLength: 100,
    },
    {
      name: 'comment',
      type: 'textarea',
      required: true,
      maxLength: 2000,
    },
    {
      name: 'verified',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Check if verified purchase (set automatically)',
        condition: () => false,
      },
    },
    {
      name: 'helpful',
      type: 'number',
      defaultValue: 0,
      admin: {
        description: 'Number of helpful votes',
      },
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Rejected', value: 'rejected' },
      ],
      defaultValue: 'pending',
      access: {
        create: () => false,
        update: isAdmin,
      },
      admin: {
        description: 'Moderate reviews before publishing',
      },
    },
  ],
  timestamps: true,
  endpoints: [
    {
      path: '/submit',
      method: 'post',
      handler: async (req) => {
        if (!req.user) {
          throw new APIError('Unauthorized', 401)
        }

        const { product, rating, title, comment } = await req.json()

        if (!product || !rating || !title || !comment) {
          throw new APIError('Missing required fields', 400)
        }

        // Check if user has purchased this product
        const orders = await req.payload.find({
          collection: 'orders',
          where: {
            'orderedItems.product': {
              equals: product,
            },
            user: {
              equals: req.user.id,
            },
          },
          limit: 1,
        })

        const verified = orders.docs.length > 0

        const review = await req.payload.create({
          collection: 'reviews',
          data: {
            product,
            user: req.user.id,
            rating: Number(rating),
            title,
            comment,
            verified,
            status: 'pending',
          },
          overrideAccess: false,
        })

        return Response.json(review, { status: 201 })
      },
    },
    {
      path: '/approved',
      method: 'get',
      handler: async (req) => {
        const url = new URL(req.url)
        const productId = url.searchParams.get('product')
        const limit = Number(url.searchParams.get('limit')) || 10

        if (!productId) {
          throw new APIError('Product ID is required', 400)
        }

        const reviews = await req.payload.find({
          collection: 'reviews',
          where: {
            product: {
              equals: productId,
            },
            status: {
              equals: 'approved',
            },
          },
          sort: '-createdAt',
          limit,
        })

        return Response.json(reviews)
      },
    },
  ],
}
