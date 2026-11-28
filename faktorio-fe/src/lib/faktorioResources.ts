import { z } from 'zod'

const resources = {
  invoicing: {
    summary:
      'Faktorio is a free, open-source invoicing app for freelancers and small businesses.',
    links: [
      { title: 'Create a Faktorio account', url: 'https://faktorio.cz/signup' },
      { title: 'Faktorio blog', url: 'https://blog.faktorio.cz/' }
    ]
  },
  'local-database': {
    summary:
      'Start Faktorio with a local database to keep your data on your device.',
    links: [
      { title: 'Open local databases', url: 'https://faktorio.cz/local-dbs' },
      {
        title: 'Local-first guide',
        url: 'https://blog.faktorio.cz/local-first'
      }
    ]
  },
  'vat-exports': {
    summary:
      'Find VAT return, control statement, and EC Sales List exports under XML exports after signing in.',
    links: [
      { title: 'Open XML exports', url: 'https://faktorio.cz/xml-export' },
      {
        title: 'How non-EU invoices appear in the VAT XML export',
        url: 'https://blog.faktorio.cz/faktury-mimo-eu-v-priznani-dph'
      }
    ]
  },
  'public-api': {
    summary:
      'Generate a token under API tokeny in Faktorio settings and send it in the X-API-KEY header.',
    links: [
      {
        title: 'Swagger documentation',
        url: 'https://api.faktorio.cz/swagger'
      },
      { title: 'OpenAPI schema', url: 'https://api.faktorio.cz/swagger/json' },
      { title: 'Faktorio settings', url: 'https://faktorio.cz/settings' }
    ]
  }
}

const inputSchema = z.strictObject({
  topic: z.enum(Object.keys(resources) as (keyof typeof resources)[])
})

export const findFaktorioResource = {
  name: 'find_faktorio_resource',
  description:
    'Find Faktorio pages and guidance for invoicing, local databases, VAT exports, or API integration.',
  inputSchema,
  execute: ({ topic }: z.infer<typeof inputSchema>) => resources[topic]
}
