import { SITE_PAGES } from '../sitePages'

/**
 * Renders the original Framer HTML page 1:1 (no redesign).
 * Pass a key from SITE_PAGES ("home") or a full path ("/site/...").
 */
export default function SiteFrame({ page, title = 'DIE ANTWOORD' }) {
  const src = SITE_PAGES[page] || page
  if (!src || typeof src !== 'string' || !src.startsWith('/')) return null

  return (
    <iframe
      className="site-frame"
      src={src}
      title={title}
      allow="autoplay; fullscreen; clipboard-write"
    />
  )
}
