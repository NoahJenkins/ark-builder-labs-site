import fs from 'node:fs'
import path from 'node:path'
import { html, type Raw } from './html.ts'

const PUBLIC_DIR = path.join(import.meta.dirname, '../../public')

/**
 * Finds pre-made WebP copies beside an image. `photo.png` uses every
 * `photo-<width>.webp`, narrowest first.
 */
export function webpVariants(src: string, publicDir = PUBLIC_DIR): { url: string; width: number }[] {
  const { dir, name } = path.posix.parse(src)
  const folder = path.join(publicDir, dir)
  if (!fs.existsSync(folder)) return []
  return fs
    .readdirSync(folder)
    .filter((file) => file.startsWith(`${name}-`) && /^\d+\.webp$/.test(file.slice(name.length + 1)))
    .map((file) => ({ url: `${dir}/${file}`, width: Number.parseInt(file.slice(name.length + 1), 10) }))
    .sort((a, b) => a.width - b.width)
}

interface ImageOptions {
  src: string
  alt: string
  sizes: string
  className: string
  /** Load straight away instead of when it nears the viewport. */
  eager?: boolean
}

export function image({ src, alt, sizes, className, eager = false }: ImageOptions): Raw {
  const variants = webpVariants(src)
  const srcset = variants.map(({ url, width }) => `${url} ${width}w`).join(', ')
  const fallback = variants.at(-1)?.url ?? src
  return html`<img alt="${alt}" src="${fallback}"${srcset !== '' && html` srcset="${srcset}" sizes="${sizes}"`} ${eager ? html`fetchpriority="high"` : html`loading="lazy"`} decoding="async" class="${className}">`
}
