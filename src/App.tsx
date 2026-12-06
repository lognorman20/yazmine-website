import { Suspense, lazy, useEffect, useState } from 'react'
import Nav from './components/Nav'
import Hero from './components/Hero'
import About from './components/About'
import Services from './components/Services'
import Gallery from './components/Gallery'
import Products from './components/Products'
import HoursAndPolicies from './components/HoursAndPolicies'
import Booking from './components/Booking'
import Contact from './components/Contact'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import CartProvider from './cart/CartProvider'
import { createPromptStore, shouldPrompt } from './signup/promptState'
import styles from './App.module.css'

const SignupModal = lazy(() => import('./components/SignupModal'))
const promptStore = createPromptStore(() => window.localStorage)
// Lets the page paint before the popup covers it.
const PROMPT_DELAY_MS = 4000

export default function App() {
  const [signupOpen, setSignupOpen] = useState(false)

  useEffect(() => {
    if (!shouldPrompt(promptStore.read(), Date.now())) return
    const timer = setTimeout(() => {
      // Re-checked because the visitor may have opened and closed it from the footer in the meantime.
      if (shouldPrompt(promptStore.read(), Date.now())) setSignupOpen(true)
    }, PROMPT_DELAY_MS)
    return () => clearTimeout(timer)
  }, [])

  function closeSignup() {
    if (promptStore.read().status !== 'joined') promptStore.write({ status: 'dismissed', at: Date.now() })
    setSignupOpen(false)
  }

  return (
    <CartProvider>
      <div className={styles.app}>
        <Nav />
        <main>
          <About />
          <Hero />
          <Services />
          <Gallery />
          <Products />
          <HoursAndPolicies />
          <Booking />
          <Contact />
        </main>
        <Footer onSignupClick={() => setSignupOpen(true)} />
      </div>
      <CartDrawer />
      {signupOpen && (
        <Suspense fallback={null}>
          <SignupModal onJoined={() => promptStore.write({ status: 'joined', at: Date.now() })} onClose={closeSignup} />
        </Suspense>
      )}
    </CartProvider>
  )
}
