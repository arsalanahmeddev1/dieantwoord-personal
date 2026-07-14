import { Navigate, Route, Routes, useParams } from 'react-router-dom'
import SiteFrame from './components/SiteFrame'
import { LYRIC_PAGES, SITE_PAGES } from './sitePages'
import './app.css'

function LyricPage() {
  const { slug: raw } = useParams()
  const slug = (raw || '').replace(/\.html$/i, '')
  const src = LYRIC_PAGES[slug]
  if (!src) return <Navigate to="/" replace />
  return <SiteFrame page={src} title={`LYRICS · ${slug}`} />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<SiteFrame page="home" title="DIE ANTWOORD" />} />
      <Route path="/about" element={<SiteFrame page="about" title="ABOUT" />} />
      <Route path="/about.html" element={<Navigate to="/about" replace />} />
      <Route path="/the-angel" element={<SiteFrame page="angel" title="THE ANGEL" />} />
      <Route path="/the-angel.html" element={<Navigate to="/the-angel" replace />} />
      <Route path="/lyrics/:slug" element={<LyricPage />} />
      <Route path="/lyrics/:slug.html" element={<LyricPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
