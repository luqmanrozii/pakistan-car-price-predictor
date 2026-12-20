import { MotionConfig } from 'framer-motion'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Hero from './sections/Hero'
import Features from './sections/Features'
import Predictor from './sections/Predictor'
import HowItWorks from './sections/HowItWorks'
import ModelPerformance from './sections/ModelPerformance'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="skip-link">Skip to main content</a>
      <Navbar />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Features />
        <Predictor />
        <HowItWorks />
        <ModelPerformance />
      </main>
      <Footer />
    </MotionConfig>
  )
}
