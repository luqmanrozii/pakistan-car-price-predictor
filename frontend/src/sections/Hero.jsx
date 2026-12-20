import { ArrowRight, CirclePlay, Cpu } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'

export default function Hero() {
  const reduced = useReducedMotion()
  return (
    <section id="home" className="hero">
      <div className="wrap hero-layout">
        <motion.div initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <p className="label"><Cpu size={18} aria-hidden /> Machine Learning Powered</p>
          <h1>Know Your Car's<br /><span className="text-accent">True Potential.</span></h1>
          <p className="max-w-md text-lg leading-relaxed text-muted">
            Estimate the price of a used car in Pakistan using vehicle specifications and historical listing data.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a className="button" href="#predictor">Predict My Car Price <ArrowRight /></a>
            <a className="button outline-button" href="#how-it-works"><CirclePlay /> How It Works</a>
          </div>
        </motion.div>
        <motion.img
          src="/911%20porchse.jpg"
          className="hero-porsche"
          width="1200"
          height="675"
          alt="Black and white Porsche 911 GT3 RS cars reflected on a wet road at sunset"
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      </div>
    </section>
  )
}
