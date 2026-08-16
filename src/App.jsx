import { Suspense, lazy, useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import RecruitmentModel from './components/RecruitmentModel'
import TalentUniverse from './components/TalentUniverse'
import CandidateEmployerServices from './components/CandidateEmployerServices'
import CareerTwinDemo from './components/CareerTwinDemo'
import CandidateSignup from './components/CandidateSignup'
import Pricing from './components/Pricing'
import RevenueModel from './components/RevenueModel'
import WhyNexrise from './components/WhyNexrise'
import ManagingDirector from './components/ManagingDirector'
import Contact from './components/Contact'
import Faq from './components/Faq'
import FinalCTA from './components/FinalCTA'
import Footer from './components/Footer'
import BackToTop from './components/BackToTop'
import AdminDashboard from './pages/AdminDashboard'
import StudentJourney from './pages/StudentJourney'

const AISolutions = lazy(() => import('./components/ai/AISolutions'))

function getRoute() {
  const hash = window.location.hash
  if (hash === '#/admin' || hash === '#admin') return 'admin'
  if (hash === '#/journey' || hash === '#journey') return 'journey'
  if (hash.startsWith('#/ai')) return 'ai'
  if (window.location.pathname.startsWith('/admin')) return 'admin'
  if (window.location.pathname.startsWith('/journey')) return 'journey'
  return 'site'
}

function Site() {
  useEffect(() => {
    const id = window.location.hash.replace(/^#\/?/, '')
    if (id && !id.includes('/')) {
      const el = document.getElementById(id)
      if (el) el.scrollIntoView()
    }
  }, [])

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <RecruitmentModel />
        <TalentUniverse />
        <CandidateEmployerServices />
        <CareerTwinDemo />
        <CandidateSignup />
        <Pricing />
        <RevenueModel />
        <WhyNexrise />
        <ManagingDirector />
        <Contact />
        <Faq />
        <FinalCTA />
      </main>
      <Footer />
      <BackToTop />
    </>
  )
}

function App() {
  const [route, setRoute] = useState(getRoute)

  useEffect(() => {
    const sync = () => setRoute(getRoute())
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [])

  if (route === 'admin') return <AdminDashboard />
  if (route === 'journey') return <StudentJourney />
  if (route === 'ai') {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-white">
            <span className="h-8 w-8 animate-spin rounded-full border-2 border-deepblue border-t-transparent" aria-hidden="true" />
          </div>
        }
      >
        <AISolutions />
      </Suspense>
    )
  }
  return <Site />
}

export default App
