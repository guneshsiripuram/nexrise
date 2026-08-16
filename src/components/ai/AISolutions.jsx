import { useEffect, useState } from 'react'
import { getAISolution } from '../../data/aiSolutions'
import AIFeaturePage from './AIFeaturePage'
import AISolutionsHub from './AISolutionsHub'

export default function AISolutions() {
  const [hash, setHash] = useState(() => window.location.hash)

  useEffect(() => {
    const sync = () => {
      setHash(window.location.hash)
      window.scrollTo(0, 0)
    }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  const slug = parts[1]
  const solution = slug ? getAISolution(slug) : null

  if (solution) return <AIFeaturePage solution={solution} />
  return <AISolutionsHub />
}
