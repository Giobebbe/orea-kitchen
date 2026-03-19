import { useEffect, useRef, useState, useCallback } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ChefHat, Flame, Wine, ArrowRight, Check } from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

/* ─────────────────────────────────────────────
   NOISE OVERLAY — SVG feTurbulence
───────────────────────────────────────────── */
function NoiseOverlay() {
  return (
    <div className="noise-overlay">
      <svg width="100%" height="100%">
        <filter id="noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#noise)" />
      </svg>
    </div>
  )
}

/* ─────────────────────────────────────────────
   NAVBAR — "L'Isola Galleggiante"
───────────────────────────────────────────── */
function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const navRef = useRef(null)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > window.innerHeight * 0.8)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <nav
      ref={navRef}
      className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 px-8 py-3 rounded-full transition-all duration-700 ease-out flex items-center gap-8 ${
        scrolled
          ? 'bg-marmo/60 backdrop-blur-xl border border-lino/40 shadow-lg'
          : 'bg-transparent'
      }`}
    >
      <a href="#" className={`font-serif text-xl font-semibold tracking-wider transition-colors duration-500 ${scrolled ? 'text-espresso' : 'text-marmo'}`}>
        Aurea Kitchen
      </a>
      <div className="hidden md:flex items-center gap-6">
        {['Filosofia', 'Metodo', 'Esperienze'].map((item) => (
          <a
            key={item}
            href={`#${item.toLowerCase()}`}
            className={`text-sm font-sans font-medium tracking-wide lift transition-colors duration-500 ${
              scrolled ? 'text-espresso/70 hover:text-espresso' : 'text-marmo/70 hover:text-marmo'
            }`}
          >
            {item}
          </a>
        ))}
        <a
          href="#prenota"
          className="btn-magnetic px-5 py-2 rounded-full bg-ottone text-marmo text-sm font-sans font-semibold tracking-wide"
        >
          <span className="btn-fill bg-espresso rounded-full" />
          <span className="relative z-10">Prenota</span>
        </a>
      </div>
    </nav>
  )
}

/* ─────────────────────────────────────────────
   HERO — "La Scena d'Apertura"
───────────────────────────────────────────── */
function Hero() {
  const heroRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-text > *', {
        y: 40,
        opacity: 0,
        duration: 1.2,
        stagger: 0.08,
        ease: 'power3.out',
        delay: 0.3,
      })
    }, heroRef)
    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={heroRef}
      className="relative h-[100dvh] overflow-hidden flex items-end"
    >
      {/* Background video */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        src="/videos/hero.mp4"
      />
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-espresso/80 via-espresso/30 to-transparent" />

      {/* Localized text wash — soft gradient behind copy area only */}
      <div className="absolute inset-0 bg-gradient-to-r from-espresso/60 via-espresso/25 to-transparent" />

      {/* Content */}
      <div className="hero-text relative z-10 max-w-4xl px-8 pb-24 md:px-16 md:pb-32">
        <p className="font-sans text-sm md:text-base font-medium tracking-[0.25em] text-ottone uppercase mb-4">
          Alta Cucina Esperienziale
        </p>
        <h1 className="font-sans text-3xl md:text-5xl font-light text-marmo leading-tight mb-2">
          L'eccellenza ridefinisce
        </h1>
        <h1 className="font-serif italic text-6xl md:text-[8rem] font-bold text-marmo leading-[0.9] mb-8">
          il gusto.
        </h1>
        <p className="font-sans text-marmo/70 text-base md:text-lg max-w-lg mb-8 leading-relaxed">
          Ingredienti rari, tecniche d'avanguardia, esperienze gastronomiche che
          trasformano ogni piatto in un'opera d'arte.
        </p>
        <a
          href="#prenota"
          className="btn-magnetic inline-flex items-center gap-3 px-8 py-4 rounded-full bg-ottone text-espresso font-sans font-semibold text-base tracking-wide"
        >
          <span className="btn-fill bg-marmo rounded-full" />
          <span className="relative z-10 flex items-center gap-3">
            Prenota un'esperienza
            <ArrowRight size={18} />
          </span>
        </a>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────────
   SPREAD VIDEO — Scroll-Driven Explosion
───────────────────────────────────────────── */
function SpreadVideo() {
  const sectionRef = useRef(null)
  const videoRef = useRef(null)

  useEffect(() => {
    const video = videoRef.current
    const section = sectionRef.current
    if (!video || !section) return

    video.pause()

    const textEls = section.querySelectorAll('.spread-text > *')
    gsap.set(textEls, { y: 40, opacity: 0 })

    // Create ScrollTrigger immediately so pin-spacer exists for downstream sections.
    // Video duration guard in onUpdate handles the case where metadata hasn't loaded yet.
    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: '+=200%',
      pin: true,
      scrub: 0.3,
      onUpdate: (self) => {
        if (!video.duration || !isFinite(video.duration)) return
        const targetTime = self.progress * video.duration
        if (Math.abs(video.currentTime - targetTime) > 0.05) {
          requestAnimationFrame(() => {
            video.currentTime = targetTime
          })
        }

        // Fade in text between 40-70% progress
        const textProgress = Math.max(0, Math.min(1, (self.progress - 0.4) / 0.3))
        textEls.forEach((el, i) => {
          const staggerDelay = i * 0.05
          const elProgress = Math.max(0, Math.min(1, textProgress - staggerDelay))
          gsap.set(el, {
            y: 40 * (1 - elProgress),
            opacity: elProgress,
          })
        })
      },
    })

    return () => {
      st.kill()
      ScrollTrigger.getAll().forEach(t => {
        if (t.trigger === section) t.kill()
      })
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      className="relative h-[100dvh] overflow-hidden"
    >
      {/* Scroll-driven video */}
      <video
        ref={videoRef}
        muted
        playsInline
        preload="auto"
        className="absolute inset-0 w-full h-full object-cover"
        src="/videos/spread.mp4"
      />

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-espresso/90 via-espresso/40 to-espresso/20" />

      {/* Text overlay */}
      <div className="spread-text absolute inset-0 flex flex-col items-center justify-end pb-24 md:pb-32 px-8 z-10">
        <div className="bg-espresso/40 backdrop-blur-md rounded-[2rem] px-10 py-8 max-w-2xl flex flex-col items-center">
          <p className="font-mono text-xs text-ottone tracking-[0.3em] uppercase mb-4">
            Il momento della verità
          </p>
          <h2 className="font-serif italic text-5xl md:text-7xl lg:text-8xl text-marmo text-center leading-tight mb-4">
            L'esplosione<br />dei sapori.
          </h2>
          <p className="font-sans text-marmo/70 text-base md:text-lg max-w-md text-center">
            Ogni piatto è un'opera che si rivela, strato dopo strato.
          </p>
        </div>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────────
   FEATURE CARD 1 — "Diagnostic Shuffler"
   Ingredienti rari
───────────────────────────────────────────── */
function ShufflerCard() {
  const [order, setOrder] = useState([0, 1, 2])
  const labels = ['Tartufo Bianco d\'Alba', 'Zafferano Iraniano', 'Wagyu A5 Giapponese']
  const descs = ['Raccolto a mano nelle Langhe', 'Filamenti selezionati uno a uno', 'Marmorizzazione perfetta, taglio certificato']

  useEffect(() => {
    const interval = setInterval(() => {
      setOrder((prev) => {
        const next = [...prev]
        next.unshift(next.pop())
        return next
      })
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="bg-marmo border border-lino rounded-[2rem] p-8 shadow-lg relative overflow-hidden h-full">
      <div className="flex items-center gap-2 mb-2">
        <ChefHat size={18} className="text-ottone" />
        <span className="font-mono text-xs text-espresso/50 tracking-wider uppercase">Selezione Ingredienti</span>
      </div>
      <h3 className="font-sans text-xl font-bold text-espresso mb-1">Ingredienti Rari</h3>
      <p className="font-sans text-sm text-espresso/60 mb-6">Da produttori esclusivi nel mondo</p>

      <div className="relative h-48">
        {order.map((idx, pos) => (
          <div
            key={idx}
            className="absolute inset-x-0 bg-white border border-lino rounded-2xl p-4 shadow-sm"
            style={{
              top: pos * 16,
              zIndex: 3 - pos,
              opacity: 1 - pos * 0.2,
              transform: `scale(${1 - pos * 0.04})`,
              transition: 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          >
            <p className="font-serif text-lg font-semibold text-espresso">{labels[idx]}</p>
            <p className="font-sans text-xs text-espresso/50 mt-1">{descs[idx]}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────
   FEATURE CARD 2 — "Telemetry Typewriter"
   Tecniche d'alta cucina
───────────────────────────────────────────── */
function TypewriterCard() {
  const messages = [
    '▸ Sous-vide a 56.5°C per 72 ore — cottura perfetta',
    '▸ Fermentazione lattica — profondità umami attivata',
    '▸ Affumicatura a freddo con legno di ciliegio giapponese',
    '▸ Sferificazione inversa — consistenza calibrata a 0.3mm',
    '▸ Maturazione controllata — 45 giorni in camera sterile',
  ]
  const [lines, setLines] = useState([])
  const [currentMsg, setCurrentMsg] = useState('')
  const [msgIdx, setMsgIdx] = useState(0)
  const [charIdx, setCharIdx] = useState(0)

  useEffect(() => {
    if (msgIdx >= messages.length) {
      const timeout = setTimeout(() => {
        setLines([])
        setMsgIdx(0)
        setCharIdx(0)
        setCurrentMsg('')
      }, 2000)
      return () => clearTimeout(timeout)
    }

    if (charIdx < messages[msgIdx].length) {
      const timeout = setTimeout(() => {
        setCurrentMsg((prev) => prev + messages[msgIdx][charIdx])
        setCharIdx((prev) => prev + 1)
      }, 30)
      return () => clearTimeout(timeout)
    } else {
      const timeout = setTimeout(() => {
        setLines((prev) => [...prev.slice(-3), messages[msgIdx]])
        setCurrentMsg('')
        setCharIdx(0)
        setMsgIdx((prev) => prev + 1)
      }, 800)
      return () => clearTimeout(timeout)
    }
  }, [msgIdx, charIdx, messages])

  return (
    <div className="bg-marmo border border-lino rounded-[2rem] p-8 shadow-lg h-full">
      <div className="flex items-center gap-2 mb-2">
        <Flame size={18} className="text-ottone" />
        <span className="font-mono text-xs text-espresso/50 tracking-wider uppercase">Laboratorio Tecnico</span>
      </div>
      <h3 className="font-sans text-xl font-bold text-espresso mb-1">Tecnica d'Avanguardia</h3>
      <p className="font-sans text-sm text-espresso/60 mb-6">Precisione molecolare, risultati straordinari</p>

      <div className="flex items-center gap-2 mb-4">
        <span className="w-2 h-2 rounded-full bg-ottone pulse-dot" />
        <span className="font-mono text-[10px] text-ottone tracking-widest uppercase">Live Feed</span>
      </div>

      <div className="bg-espresso/5 rounded-xl p-4 font-mono text-xs text-espresso/70 space-y-1 min-h-[120px]">
        {lines.map((line, i) => (
          <p key={i} className="opacity-50">{line}</p>
        ))}
        {currentMsg && (
          <p>
            {currentMsg}
            <span className="cursor-blink text-ottone">│</span>
          </p>
        )}
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────
   FEATURE CARD 3 — "Cursor Protocol Scheduler"
   Esperienze immersive
───────────────────────────────────────────── */
function SchedulerCard() {
  const days = ['D', 'L', 'M', 'M', 'G', 'V', 'S']
  const [activeDay, setActiveDay] = useState(-1)
  const [cursorPos, setCursorPos] = useState({ x: -20, y: -20 })
  const [showCursor, setShowCursor] = useState(false)
  const [clickEffect, setClickEffect] = useState(-1)
  const [saved, setSaved] = useState(false)
  const gridRef = useRef(null)

  const runAnimation = useCallback(() => {
    setActiveDay(-1)
    setSaved(false)
    setShowCursor(true)

    const sequence = [
      { delay: 400, action: () => setCursorPos({ x: 60, y: 30 }) },
      { delay: 1000, action: () => { setCursorPos({ x: 108, y: 30 }); setClickEffect(2); setTimeout(() => { setActiveDay(2); setClickEffect(-1) }, 200) } },
      { delay: 1800, action: () => { setCursorPos({ x: 204, y: 30 }); setClickEffect(5); setTimeout(() => { setActiveDay(5); setClickEffect(-1) }, 200) } },
      { delay: 2600, action: () => setCursorPos({ x: 130, y: 90 }) },
      { delay: 3200, action: () => { setSaved(true); setShowCursor(false) } },
      { delay: 5000, action: () => runAnimation() },
    ]

    const timers = sequence.map(({ delay, action }) => setTimeout(action, delay))
    return timers
  }, [])

  useEffect(() => {
    const timers = runAnimation()
    return () => timers.forEach(clearTimeout)
  }, [runAnimation])

  return (
    <div className="bg-marmo border border-lino rounded-[2rem] p-8 shadow-lg h-full relative">
      <div className="flex items-center gap-2 mb-2">
        <Wine size={18} className="text-ottone" />
        <span className="font-mono text-xs text-espresso/50 tracking-wider uppercase">Calendario Esperienze</span>
      </div>
      <h3 className="font-sans text-xl font-bold text-espresso mb-1">Esperienze Immersive</h3>
      <p className="font-sans text-sm text-espresso/60 mb-6">Serate degustazione, chef's table, menu segreti</p>

      <div ref={gridRef} className="relative">
        {/* Cursor SVG */}
        {showCursor && (
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            className="absolute z-20 transition-all duration-500 ease-out pointer-events-none"
            style={{ left: cursorPos.x, top: cursorPos.y }}
          >
            <path d="M5 3l14 8-6 2-4 6z" fill="#B8893A" stroke="#251E18" strokeWidth="1" />
          </svg>
        )}

        {/* Day grid */}
        <div className="grid grid-cols-7 gap-2 mb-4">
          {days.map((d, i) => (
            <div
              key={i}
              className={`h-10 flex items-center justify-center rounded-xl font-mono text-xs font-medium transition-all duration-300 ${
                activeDay === i || (activeDay === 2 && i === 2) || (activeDay === 5 && i === 5)
                  ? 'bg-ottone text-marmo'
                  : 'bg-espresso/5 text-espresso/40'
              } ${clickEffect === i ? 'scale-95' : ''}`}
            >
              {d}
            </div>
          ))}
        </div>

        {/* Save button */}
        <button
          className={`w-full py-3 rounded-2xl font-sans text-sm font-semibold transition-all duration-500 flex items-center justify-center gap-2 ${
            saved
              ? 'bg-ottone text-marmo'
              : 'bg-espresso/5 text-espresso/30'
          }`}
        >
          {saved ? <><Check size={14} /> Esperienza Prenotata</> : 'Seleziona data'}
        </button>
      </div>
    </div>
  )
}

function Features() {
  const sectionRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.feature-card', {
        y: 60,
        opacity: 0,
        duration: 1,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
        },
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={sectionRef} id="features" className="px-6 md:px-16 py-24 md:py-32">
      <div className="text-center mb-16">
        <p className="font-mono text-xs text-ottone tracking-[0.3em] uppercase mb-3">Il nostro metodo</p>
        <h2 className="font-serif text-4xl md:text-5xl font-bold text-espresso">
          Tre pilastri dell'eccellenza
        </h2>
      </div>
      <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
        <div className="feature-card"><ShufflerCard /></div>
        <div className="feature-card"><TypewriterCard /></div>
        <div className="feature-card"><SchedulerCard /></div>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────────
   PHILOSOPHY — "Il Manifesto"
───────────────────────────────────────────── */
function Philosophy() {
  const sectionRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const words = sectionRef.current.querySelectorAll('.reveal-word')
      gsap.from(words, {
        y: 30,
        opacity: 0,
        duration: 0.6,
        stagger: 0.05,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 70%',
        },
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  const splitWords = (text, className = '') =>
    text.split(' ').map((word, i) => (
      <span key={i} className={`reveal-word inline-block mr-[0.3em] ${className}`}>
        {word}
      </span>
    ))

  return (
    <section
      ref={sectionRef}
      id="filosofia"
      className="relative py-32 md:py-44 overflow-hidden"
    >
      {/* Dark background */}
      <div className="absolute inset-0 bg-espresso" />
      {/* Parallax texture */}
      <div
        className="absolute inset-0 opacity-15 bg-cover bg-center"
        style={{
          backgroundImage:
            'url(https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1920&q=80)',
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto px-8 md:px-16">
        <p className="font-sans text-lg md:text-xl text-marmo/50 leading-relaxed mb-8">
          {splitWords('La maggior parte della ristorazione si concentra su:')}
          <br />
          {splitWords('volume, efficienza, standardizzazione.', 'text-marmo/60')}
        </p>
        <p className="font-serif italic text-4xl md:text-6xl lg:text-7xl text-marmo leading-tight">
          {splitWords('Noi ci concentriamo su:')}
          <br />
          <span className="reveal-word inline-block text-ottone">unicità,</span>{' '}
          <span className="reveal-word inline-block text-ottone">materia prima,</span>{' '}
          <span className="reveal-word inline-block text-marmo">emozione.</span>
        </p>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────────
   PROTOCOL — "Archivio a Impilamento"
───────────────────────────────────────────── */
function ProtocolCard({ step, title, desc, children, className = '' }) {
  return (
    <div className={`min-h-screen flex items-center justify-center px-6 md:px-16 ${className}`}>
      <div className="bg-marmo border border-ottone/20 rounded-[3rem] p-10 md:p-16 max-w-4xl w-full shadow-2xl grid md:grid-cols-2 gap-10 items-center">
        <div>
          <span className="font-mono text-sm text-ottone tracking-widest">
            {step}
          </span>
          <h3 className="font-serif text-3xl md:text-4xl font-bold text-espresso mt-3 mb-4">
            {title}
          </h3>
          <p className="font-sans text-espresso/80 leading-relaxed">{desc}</p>
        </div>
        <div className="flex items-center justify-center">{children}</div>
      </div>
    </div>
  )
}

/* Canvas animations for protocol cards */
function RotatingGeometry() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let frame
    const draw = (t) => {
      ctx.clearRect(0, 0, 260, 260)
      ctx.strokeStyle = '#B8893A'
      ctx.lineWidth = 1
      const cx = 130, cy = 130
      for (let i = 0; i < 6; i++) {
        const r = 40 + i * 15
        const angle = t * 0.001 * (i % 2 === 0 ? 1 : -1)
        ctx.beginPath()
        ctx.arc(cx, cy, r, angle, angle + Math.PI * 1.5)
        ctx.stroke()
      }
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [])

  return <canvas ref={canvasRef} width={260} height={260} className="opacity-90" />
}

function LaserScan() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let frame
    const draw = (t) => {
      ctx.clearRect(0, 0, 260, 260)
      // Grid dots
      ctx.fillStyle = '#B8893A'
      for (let x = 20; x < 260; x += 24) {
        for (let y = 20; y < 260; y += 24) {
          ctx.beginPath()
          ctx.arc(x, y, 2, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      // Laser line
      const lineY = 20 + ((t * 0.05) % 240)
      ctx.strokeStyle = '#B8893A'
      ctx.lineWidth = 2
      ctx.shadowColor = '#B8893A'
      ctx.shadowBlur = 10
      ctx.beginPath()
      ctx.moveTo(10, lineY)
      ctx.lineTo(250, lineY)
      ctx.stroke()
      ctx.shadowBlur = 0
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [])

  return <canvas ref={canvasRef} width={260} height={260} className="opacity-90" />
}

function ECGWave() {
  return (
    <svg viewBox="0 0 260 100" className="w-full opacity-90">
      <path
        d="M0 50 L30 50 L40 20 L50 80 L60 30 L70 70 L80 50 L130 50 L140 20 L150 80 L160 30 L170 70 L180 50 L230 50 L240 20 L250 80 L260 50"
        fill="none"
        stroke="#B8893A"
        strokeWidth="2"
        strokeDasharray="500"
        strokeDashoffset="500"
        className="ecg-animate"
      />
    </svg>
  )
}

function Protocol() {
  const sectionRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray('.protocol-card')

      // Pin the entire section, toggle card visibility based on scroll progress
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: `+=${cards.length * 100}%`,
        pin: true,
        pinSpacing: true,
        scrub: 0.5,
        onUpdate: (self) => {
          const progress = self.progress
          const segmentSize = 1 / cards.length

          cards.forEach((card, i) => {
            const inner = card.querySelector('.protocol-inner')
            const segmentStart = i * segmentSize

            if (progress >= segmentStart && progress < segmentStart + segmentSize) {
              // ACTIVE card — top of stack, fully visible
              gsap.set(inner, { opacity: 1, scale: 1, filter: 'blur(0px)' })
              gsap.set(card, { visibility: 'visible', zIndex: 10 })
            } else if (progress >= segmentStart + segmentSize) {
              // PAST card — hide it, already seen
              gsap.set(inner, { opacity: 0, scale: 0.9, filter: 'blur(20px)' })
              gsap.set(card, { visibility: 'hidden', zIndex: 0 })
            } else {
              // FUTURE card — hidden, waiting
              gsap.set(inner, { opacity: 0, scale: 1, filter: 'blur(0px)' })
              gsap.set(card, { visibility: 'hidden', zIndex: 0 })
            }
          })
        },
      })

      // Initialize: first card visible, others hidden
      cards.forEach((card, i) => {
        const inner = card.querySelector('.protocol-inner')
        if (i === 0) {
          gsap.set(inner, { opacity: 1, scale: 1, filter: 'blur(0px)' })
          gsap.set(card, { visibility: 'visible', zIndex: cards.length })
        } else {
          gsap.set(inner, { opacity: 0, scale: 1, filter: 'blur(0px)' })
          gsap.set(card, { visibility: 'hidden', zIndex: 0 })
        }
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={sectionRef} id="metodo" className="relative bg-espresso">
      <div className="text-center pt-24 pb-8 px-6">
        <p className="font-mono text-xs text-ottone tracking-[0.3em] uppercase mb-3">Il percorso</p>
        <h2 className="font-serif text-4xl md:text-5xl font-bold text-marmo">
          Il Protocollo Aurea
        </h2>
      </div>

      <div className="relative h-screen">
        <div className="protocol-card absolute inset-0">
          <div className="protocol-inner">
            <ProtocolCard
              step="01"
              title="Selezione"
              desc="Ogni ingrediente viene selezionato personalmente dai nostri chef. Visitiamo i produttori, valutiamo la stagionalità, scegliamo solo l'eccellenza assoluta."
            >
              <RotatingGeometry />
            </ProtocolCard>
          </div>
        </div>

        <div className="protocol-card absolute inset-0">
          <div className="protocol-inner">
            <ProtocolCard
              step="02"
              title="Trasformazione"
              desc="Le tecniche di alta cucina molecolare incontrano la tradizione italiana. Ogni piatto è calibrato al grammo, alla temperatura, al secondo."
            >
              <LaserScan />
            </ProtocolCard>
          </div>
        </div>

        <div className="protocol-card absolute inset-0">
          <div className="protocol-inner">
            <ProtocolCard
              step="03"
              title="Esperienza"
              desc="Ogni cena è uno spettacolo. Scenografia, musica, illuminazione e servizio creano un viaggio sensoriale completo e irripetibile."
            >
              <ECGWave />
            </ProtocolCard>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────────
   PRICING / ESPERIENZE
───────────────────────────────────────────── */
function Pricing() {
  const sectionRef = useRef(null)
  const plans = [
    {
      name: 'Essenziale',
      price: '€ 280',
      unit: 'a persona',
      features: [
        'Menu degustazione 5 portate',
        'Abbinamento vini selezionati',
        'Ingredienti stagionali premium',
        'Briefing dello chef',
      ],
      featured: false,
    },
    {
      name: 'Performance',
      price: '€ 520',
      unit: 'a persona',
      features: [
        'Menu degustazione 9 portate',
        'Vini rari e annate pregiate',
        'Ingredienti esclusivi globali',
        'Chef\'s table privato',
        'Esperienza multisensoriale',
      ],
      featured: true,
    },
    {
      name: 'Enterprise',
      price: 'Su misura',
      unit: 'evento completo',
      features: [
        'Menu interamente personalizzato',
        'Sommelier dedicato',
        'Location e scenografia privata',
        'Chef stellato a domicilio',
        'Regia eventi e coordinamento',
        'Servizio fotografico incluso',
      ],
      featured: false,
    },
  ]

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.pricing-card', {
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power3.out',
        immediateRender: false,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
        },
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={sectionRef} id="esperienze" className="px-6 md:px-16 py-24 md:py-32">
      <div className="text-center mb-16">
        <p className="font-mono text-xs text-ottone tracking-[0.3em] uppercase mb-3">Le esperienze</p>
        <h2 className="font-serif text-4xl md:text-5xl font-bold text-espresso">
          Scegli la tua serata
        </h2>
      </div>
      <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`pricing-card rounded-[2rem] p-8 border transition-all duration-300 ${
              plan.featured
                ? 'bg-espresso text-marmo border-ottone/30 scale-105 shadow-2xl'
                : 'bg-marmo text-espresso border-lino shadow-lg'
            }`}
          >
            <h3 className="font-sans text-lg font-bold mb-1">{plan.name}</h3>
            <p className={`font-mono text-xs mb-4 ${plan.featured ? 'text-marmo/50' : 'text-espresso/50'}`}>
              {plan.unit}
            </p>
            <p className="font-serif text-4xl font-bold mb-6">{plan.price}</p>
            <ul className="space-y-3 mb-8">
              {plan.features.map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-sm font-sans">
                  <Check size={14} className={`mt-0.5 flex-shrink-0 ${plan.featured ? 'text-ottone' : 'text-ottone'}`} />
                  <span className={plan.featured ? 'text-marmo/80' : 'text-espresso/70'}>{f}</span>
                </li>
              ))}
            </ul>
            <a
              href="#prenota"
              className={`btn-magnetic block text-center py-3 rounded-full font-sans font-semibold text-sm tracking-wide ${
                plan.featured
                  ? 'bg-ottone text-espresso'
                  : 'bg-espresso/5 text-espresso hover:bg-espresso hover:text-marmo'
              }`}
            >
              <span className={`btn-fill rounded-full ${plan.featured ? 'bg-marmo' : 'bg-ottone'}`} />
              <span className="relative z-10">Prenota ora</span>
            </a>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────────
   CTA — Prenota
───────────────────────────────────────────── */
function CTASection() {
  const sectionRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.cta-content > *', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
        },
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="prenota"
      className="relative py-32 md:py-44 overflow-hidden"
    >
      <div className="absolute inset-0 bg-espresso" />
      <div
        className="absolute inset-0 opacity-10 bg-cover bg-center"
        style={{
          backgroundImage:
            'url(https://images.unsplash.com/photo-1551218808-94e220e084d2?w=1920&q=80)',
        }}
      />
      <div className="cta-content relative z-10 text-center max-w-3xl mx-auto px-8">
        <p className="font-mono text-xs text-ottone tracking-[0.3em] uppercase mb-4">
          Inizio di un viaggio
        </p>
        <h2 className="font-serif italic text-5xl md:text-7xl text-marmo mb-6">
          Prenota la tua esperienza
        </h2>
        <p className="font-sans text-marmo/60 text-lg mb-10 leading-relaxed">
          Ogni serata è limitata a 12 coperti. Scegli la data, e lascia che
          il viaggio abbia inizio.
        </p>
        <a
          href="#"
          className="btn-magnetic inline-flex items-center gap-3 px-10 py-5 rounded-full bg-ottone text-espresso font-sans font-bold text-lg tracking-wide"
        >
          <span className="btn-fill bg-marmo rounded-full" />
          <span className="relative z-10 flex items-center gap-3">
            Prenota un'esperienza
            <ArrowRight size={20} />
          </span>
        </a>
      </div>
    </section>
  )
}

/* ─────────────────────────────────────────────
   FOOTER
───────────────────────────────────────────── */
function Footer() {
  return (
    <footer className="bg-espresso rounded-t-[4rem] px-8 md:px-16 pt-16 pb-10">
      <div className="max-w-6xl mx-auto grid md:grid-cols-4 gap-10 mb-12">
        {/* Brand */}
        <div className="md:col-span-1">
          <h4 className="font-serif text-2xl font-bold text-marmo mb-2">Aurea Kitchen</h4>
          <p className="font-sans text-sm text-marmo/40 leading-relaxed">
            Dove l'alta cucina diventa esperienza. Ogni piatto un'opera, ogni serata un viaggio.
          </p>
        </div>

        {/* Nav */}
        <div>
          <h5 className="font-sans text-xs text-marmo/30 tracking-widest uppercase mb-4">Navigazione</h5>
          <ul className="space-y-2">
            {['Filosofia', 'Metodo', 'Esperienze', 'Prenota'].map((item) => (
              <li key={item}>
                <a href={`#${item.toLowerCase()}`} className="font-sans text-sm text-marmo/60 hover:text-ottone transition-colors lift">
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h5 className="font-sans text-xs text-marmo/30 tracking-widest uppercase mb-4">Contatti</h5>
          <ul className="space-y-2 font-sans text-sm text-marmo/60">
            <li>info@aureakitchen.it</li>
            <li>+39 02 8900 1234</li>
            <li>Via Monte Napoleone, 8</li>
            <li>20121 Milano, Italia</li>
          </ul>
        </div>

        {/* Legal */}
        <div>
          <h5 className="font-sans text-xs text-marmo/30 tracking-widest uppercase mb-4">Legale</h5>
          <ul className="space-y-2">
            {['Privacy Policy', 'Termini & Condizioni', 'Cookie Policy'].map((item) => (
              <li key={item}>
                <a href="#" className="font-sans text-sm text-marmo/60 hover:text-ottone transition-colors lift">
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Status bar */}
      <div className="border-t border-marmo/10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="font-mono text-[10px] text-marmo/30">
          © 2026 Aurea Kitchen. Tutti i diritti riservati.
        </p>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500 pulse-dot" />
          <span className="font-mono text-[10px] text-marmo/30 tracking-widest">
            SISTEMA OPERATIVO · ONLINE
          </span>
        </div>
      </div>
    </footer>
  )
}

/* ─────────────────────────────────────────────
   APP ROOT
───────────────────────────────────────────── */
export default function App() {
  useEffect(() => {
    // Recalculate all ScrollTrigger pin positions after all children mount
    const timeout = setTimeout(() => {
      ScrollTrigger.refresh()
    }, 500)
    return () => clearTimeout(timeout)
  }, [])

  return (
    <div className="relative">
      <NoiseOverlay />
      <Navbar />
      <Hero />
      <SpreadVideo />
      <Features />
      <Philosophy />
      <Protocol />
      <Pricing />
      <CTASection />
      <Footer />
    </div>
  )
}
