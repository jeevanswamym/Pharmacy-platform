
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { en as adminLanguage } from 
'@payloadcms/translations/languages/en'

import { Admins } from './collections/Admins'
import { Media } from './collections/Media'
import { Folders } from './collections/Folders'
import { Tags } from './collections/Tags'
import { Users } from './collections/Users'
import { Pharmacies } from './collections/Pharmacies'
import { Medicines } from './collections/Medicines'
import { Inventory } from './collections/Inventory'
import { Batches } from './collections/Batches'
import { StockAlerts } from './collections/StockAlerts'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const databaseURL = process.env.DATABASE_URL

if (!databaseURL) {
  throw new Error('DATABASE_URL is missing from .env')
}

const caCertificatePath = path.resolve(
  dirname,
  '../supabase-prod-ca.crt'
)

const caCertificate = readFileSync(caCertificatePath, 'utf8')

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET || '',

  db: postgresAdapter({
    pool: {
      connectionString: databaseURL,
      ssl: {
        ca: caCertificate,
        rejectUnauthorized: true,
      },
    },
  }),

  admin: {
    user: Admins.slug,
    constrainWidth: true,
    dashboard: {
      widgets: [],
      defaultLayout: [
        { widgetSlug: 'activity', width: 'full' },
        { widgetSlug: 'collections', width: 'full' },
      ],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },

  i18n: {
    fallbackLanguage: 'en',
    supportedLanguages: {
      en: adminLanguage,
    },
  },

  collections: [
    Admins,
    Users,
    Pharmacies,
    Medicines,
    Inventory,
    Batches,
    StockAlerts,
    Media,
    Folders,
    Tags,
  ],

  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },

  localization: {
    locales: [{ code: 'en', label: 'English' }],
    fallback: true,
    defaultLocale: 'en',
  },

  plugins: [
    mcpPlugin({}),
  ],
})

