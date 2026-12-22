import fs from 'fs'
import path from 'path'
import { discoverExportedPages, PUBLIC_DIR } from '../../src/app/sitemap'
import { siteConfig } from '../../src/lib/site.config'

// A web copy turns these into page-relative addresses, which leaves a shared
// link with no picture because the services that read them need a full address.
describe.each(discoverExportedPages())('share tags on %s', (route) => {
  const html = fs.readFileSync(path.join(PUBLIC_DIR, route, 'index.html'), 'utf8')
  const pageUrl = route === '/' ? `${siteConfig.url}/` : `${siteConfig.url}${route}/`

  it('has one canonical address, the full address of the page', () => {
    const found = [...html.matchAll(/<link rel="canonical" href="([^"]*)"/g)].map((m) => m[1])
    expect(found).toEqual([pageUrl])
  })

  it('points the share pictures at a file this site has', () => {
    const pictures = [
      ...html.matchAll(/<meta (?:property|name)="(?:og|twitter):image" content="([^"]*)"/g),
    ].map((m) => m[1])
    expect(pictures.length).toBeGreaterThan(0)
    for (const url of pictures) {
      expect(url.startsWith(`${siteConfig.url}/`)).toBe(true)
      const file = decodeURIComponent(url.slice(siteConfig.url.length))
      expect(fs.existsSync(path.join(PUBLIC_DIR, file))).toBe(true)
    }
  })
})
