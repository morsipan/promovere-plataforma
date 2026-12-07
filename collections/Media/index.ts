import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import type { CollectionConfig } from 'payload'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const staticDir = process.env.VERCEL
  ? path.resolve('/tmp/media')
  : path.resolve(dirname, '../../public/media')

try {
  if (!fs.existsSync(staticDir)) {
    fs.mkdirSync(staticDir, { recursive: true })
  }
} catch {}

export const Media: CollectionConfig = {
  slug: 'media',
  labels: {
    singular: 'Archivo',
    plural: 'Biblioteca',
  },
  admin: {
    group: 'Multimedia',
    description: 'Biblioteca multimedia general: gestión centralizada de fotografías, logos e imágenes del sitio.',
    components: {
      beforeListTable: ['/components/admin/MediaViewToggle#MediaViewToggle'],
    },
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user?.role === 'admin'),
  },
  hooks: {
    beforeOperation: [
      () => {
        try {
          if (!fs.existsSync(staticDir)) {
            fs.mkdirSync(staticDir, { recursive: true });
          }
        } catch (e) {}
      },
    ],
    afterRead: [
      ({ doc }) => {
        if (!doc) return doc;
        if (doc.url && typeof doc.url === 'string') {
          if (doc.url.includes('.private.blob.vercel-storage.com/')) {
            const parts = doc.url.split('.private.blob.vercel-storage.com/');
            if (parts[1]) {
              doc.url = `/api/media/file/${parts[1]}`;
            }
          }
        }
        if (doc.sizes && typeof doc.sizes === 'object') {
          for (const key of Object.keys(doc.sizes)) {
            const sizeObj = doc.sizes[key];
            if (sizeObj?.url && typeof sizeObj.url === 'string') {
              if (sizeObj.url.includes('.private.blob.vercel-storage.com/')) {
                const parts = sizeObj.url.split('.private.blob.vercel-storage.com/');
                if (parts[1]) {
                  sizeObj.url = `/api/media/file/${parts[1]}`;
                }
              }
            }
          }
        }
        return doc;
      },
    ],
    afterError: [
      ({ error }) => {
        console.error('PAYLOAD MEDIA ERROR:', error);
        return {
          response: {
            errors: [
              {
                message: error?.message || 'Media upload error',
                name: error?.name,
                stack: error?.stack,
              },
            ],
          },
          status: 500,
        };
      },
    ],
  },
  upload: {
    // Si estamos en Vercel Serverless y aún no se configuró Blob/S3, usamos /tmp para evitar EROFS (read-only filesystem)
    staticDir,
    mimeTypes: [
      'image/*',
      'image/svg+xml',
      'image/webp',
      'image/png',
      'image/jpeg',
      'image/gif',
      'image/x-icon',
      'image/vnd.microsoft.icon',
      'video/mp4',
      'video/webm',
      'application/pdf',
    ],
    focalPoint: true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Texto Alternativo (Alt Text)',
    },
  ],
}
