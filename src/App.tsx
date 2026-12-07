import { Suspense, lazy, useEffect, useState } from 'react'
import Nav from './components/Nav'
import LocDoctorBanner from './components/LocDoctorBanner'
import Hero from './components/Hero'
import Reviews from './components/Reviews'
import About from './components/About'
import Experience from './components/Experience'
import Services from './components/Services'
import Gallery from './components/Gallery'
import BatanaFeature from './components/BatanaFeature'
import Products from './components/Products'
import Locsmithing from './components/Locsmithing'
import HoursAndPolicies from './components/HoursAndPolicies'
import Faq from './components/Faq'
import Booking from './components/Booking'
import Contact from './components/Contact'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import CartProvider from './cart/CartProvider'
import SignupBubble from './components/SignupBubble'
import { createPromptStore, shouldPrompt, type PromptState } from './signup/promptState'
import styles from './App.module.css'

const SignupModal = lazy(() => import('./components/SignupModal'))
const promptStore = createPromptStore(() => window.localStorage)
// Lets the page paint before the popup covers it.
const PROMPT_DELAY_MS = 4000

export default function App() {
  const [signupOpen, setSignupOpen] = useState(false)
  const [promptStatus, setPromptStatus] = useState<PromptState['status']>(() => promptStore.read().status)

  useEffect(() => {
    if (!shouldPrompt(promptStore.read(), Date.now())) return
    const timer = setTimeout(() => {
      // Re-checked because the visitor may have opened and closed it from the footer in the meantime.
      if (shouldPrompt(promptStore.read(), Date.now())) setSignupOpen(true)
    }, PROMPT_DELAY_MS)
    return () => clearTimeout(timer)
  }, [])

  function remember(state: PromptState) {
    promptStore.write(state)
    setPromptStatus(state.status)
  }

  function closeSignup() {
    if (promptStore.read().status !== 'joined') remember({ status: 'dismissed', at: Date.now() })
    setSignupOpen(false)
  }

  return (
    <CartProvider>
      <div className={styles.app}>
        <Nav />
        <main>
          <LocDoctorBanner />
          <About />
          <Reviews />
          <Hero />
          <Experience />
          <Services />
          <Gallery />
          <BatanaFeature />
          <Products />
          <Locsmithing />
          <HoursAndPolicies />
          <Faq />
          <Booking />
          <Contact />
        </main>
        <Footer onSignupClick={() => setSignupOpen(true)} />
      </div>
      <CartDrawer />
      {!signupOpen && promptStatus === 'dismissed' && <SignupBubble onClick={() => setSignupOpen(true)} />}
      {signupOpen && (
        <Suspense fallback={null}>
          <SignupModal onJoined={() => remember({ status: 'joined', at: Date.now() })} onClose={closeSignup} />
        </Suspense>
      )}
    </CartProvider>
  )
}
