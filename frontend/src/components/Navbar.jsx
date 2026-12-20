import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import Brand, { links } from './Brand'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('home')
  const toggle = useRef(null)

  useEffect(() => {
    const sections = links.map(([id]) => document.getElementById(id))
    function update() {
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      const current = sections.filter(section => section.getBoundingClientRect().top <= 110).pop()
      setActive(atEnd ? 'model-performance' : current?.id ?? 'home')
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <header className="sticky top-0 z-10 border-b border-line bg-[#0b0d10]/95 backdrop-blur"
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={event => {
        if (open && event.key === 'Escape') {
          setOpen(false)
          toggle.current.focus()
        }
      }}>
      <div className="wrap flex h-18 items-center justify-between gap-3" onClick={event => {
        if (event.target.closest('a')) setOpen(false)
      }}>
        <Brand />
        <button ref={toggle} className="order-last p-2 lg:hidden" aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-expanded={open} aria-controls="navigation" onClick={() => {
            toggle.current.focus()
            setOpen(!open)
          }}>
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
        <nav id="navigation" aria-label="Main" className={open ? 'menu expanded' : 'menu'}>
          {links.map(([id, label]) => (
            <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>{label}</a>
          ))}
          <a href="#predictor" className="button sm:hidden!">Predict Price <ArrowUpRight /></a>
        </nav>
        <a href="#predictor" className="button ml-auto hidden! sm:inline-flex! lg:ml-0">
          Predict Price <ArrowUpRight />
        </a>
      </div>
    </header>
  )
}
