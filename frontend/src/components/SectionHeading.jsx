import { motion, useReducedMotion } from 'framer-motion'

export default function SectionHeading({ label, children }) {
  const reduced = useReducedMotion()
  return (
    <motion.div className="mb-9 text-center" initial={reduced ? false : { opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
      <p className="label justify-center">{label}</p>
      <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{children}</h2>
    </motion.div>
  )
}
