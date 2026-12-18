import { useState, useEffect, useRef, useLayoutEffect } from 'react'
import { CheckCircle, AlertCircle } from 'lucide-react'
export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
export function Mark() {
  return (
    <svg viewBox="0 0 54 48" className="seal" aria-hidden="true">
      <circle cx="36" cy="9" r="5.7" fill="#c5a16a" />
      {[9, 21, 31, 23, 13, 20, 12, 6].map((h, i) => (
        <path
          key={i}
          d={'M' + (5 + 6.2 * i) + ' ' + (37 - h + Math.max(0, 3 - i)) + 'v' + h}
          stroke="currentColor"
          strokeWidth="4.15"
          strokeLinecap="round"
          style={{ '--order': i }}
        />
      ))}
      <path
        d="M4 44 Q17 49 30 43 T51 40"
        fill="none"
        stroke="#c5a16a"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
    </svg>
  )
}
export function BrandLoader() {
  const [show, set] = useState(() => {
    try {
      return !sessionStorage.getItem('xy-brand-v3') && !reduced()
    } catch {
      return false
    }
  })
  useEffect(() => {
    if (!show) return
    try {
      sessionStorage.setItem('xy-brand-v3', '1')
    } catch {
      /* 隐私浏览无法跨刷新记忆 */
    }
    const id = setTimeout(() => set(false), 1050)
    return () => clearTimeout(id)
  }, [show])
  return show ? (
    <div
      className="brandLoad"
      aria-hidden="true"
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) set(false)
      }}
    >
      <Mark />
      <div>
        乡音智播<small>XIANGYIN AI</small>
      </div>
    </div>
  ) : null
}
export function SkeletonLoader() {
  return (
    <div className="skeleton" aria-hidden="true">
      <i />
      <i />
      <i />
    </div>
  )
}
export function InlineLoader() {
  return (
    <span className="loader" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  )
}
export function AIThinkingOrb() {
  return <span aria-hidden="true" className="orb" />
}
export function SuccessMotion() {
  return <CheckCircle className="success" />
}
export function ErrorMotion() {
  return <AlertCircle className="failure" />
}
export function ProgressIndicator({ value, max, label = '答题进度' }) {
  return (
    <div
      className="progressTrack"
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={Number(max)}
    >
      <i style={{ '--amount': value / max }} />
    </div>
  )
}
export function NumberMotion({ value }) {
  const ref = useRef()
  useEffect(() => {
    const el = ref.current
    if (reduced() || !el || !el.getBoundingClientRect().height) return
    let frame
    const start = performance.now()
    const draw = (now) => {
      const x = Math.min(1, Math.max(0, (now - start) / 430))
      el.textContent = String(Math.round(value * (1 - (1 - x) ** 3)))
      if (x < 1) frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [value])
  return <span ref={ref}>{value}</span>
}
export function useRoutes(page, go, close) {
  const positions = useRef(new Map()),
    last = useRef(''),
    restoring = useRef(false)
  useLayoutEffect(() => {
    const prev = history.scrollRestoration
    history.scrollRestoration = 'manual'
    function identify() {
      if (!history.state?.xy)
        history.replaceState({ ...history.state, xy: performance.timeOrigin + performance.now() }, '')
      last.current = history.state.xy
    }
    identify()
    function change() {
      positions.current.set(last.current, window.scrollY)
      restoring.current = positions.current.has(history.state?.xy)
      identify()
      close()
      go()
    }
    window.addEventListener('popstate', change)
    const pause = () => document.documentElement.classList.toggle('inactive', document.hidden)
    document.addEventListener('visibilitychange', pause)
    return () => {
      window.removeEventListener('popstate', change)
      history.scrollRestoration = prev
      document.removeEventListener('visibilitychange', pause)
    }
  }, [])
  useLayoutEffect(() => {
    const main = document.querySelector('main')
    main.classList.toggle('returning', restoring.current)
    window.scrollTo({ top: positions.current.get(last.current) || 0, behavior: 'instant' })
    if (!('IntersectionObserver' in window) || reduced()) return
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.remove('ahead')
            observer.unobserve(e.target)
          }
        }),
      { rootMargin: '0px 0px 35px' },
    )
    main.querySelectorAll('[data-reveal]').forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight) {
        el.classList.add('ahead')
        observer.observe(el)
      }
    })
    return () => observer.disconnect()
  }, [page])
}
