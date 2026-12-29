import { copyFile, mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import type { Plugin } from 'vite'

/**
 * GitHub Pages only serves files that exist, so copy index.html to one file per page
 * (/shipments is served from shipments.html) and to 404.html for every other address.
 */
export function staticPages(paths: readonly string[]): Plugin {
  return {
    name: 'static-pages',
    apply: 'build',
    async writeBundle({ dir }) {
      if (!dir) throw new Error('static-pages needs an output directory')
      const names = paths.filter((path) => path !== '/').map((path) => path.slice(1))
      await Promise.all(
        [...names, '404'].map(async (name) => {
          const target = join(dir, `${name}.html`)
          await mkdir(dirname(target), { recursive: true })
          await copyFile(join(dir, 'index.html'), target)
        }),
      )
    },
  }
}
