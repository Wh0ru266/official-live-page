import { useEffect, useState, useRef } from 'react'
import {
  ArrowUpRight,
  ArrowRight,
  Feather,
  ShieldCheck,
  Radio,
  BookOpen,
  AudioLines,
  ChevronRight,
  Compass,
} from 'lucide-react'
import { useApp } from './ui'
import hills from './art/hills.webp'
import small from './art/hills-sm.webp'
import rice from './art/rice.webp'
import field from './art/field.webp'
import root from './art/root.webp'
import { reduced } from './motion'
const images = [hills, rice, field]
const tools = [
  ['write', Feather, '话术生成', '从产业信息到直播口播'],
  ['risk', ShieldCheck, '风险诊断', '逐句核查表达与依据'],
  ['live', Radio, '直播实训', '练习回应观众提问'],
  ['guide', BookOpen, '行为指南', '整理个人直播建议'],
]
export function Home() {
  const { score, state: s } = useApp(),
    [scene, choose] = useState(0),
    [ready, set] = useState(-1),
    hero = useRef()
  useEffect(() => {
    if (reduced()) return
    const el = hero.current
    let frame
    const update = () => {
      if (frame || document.hidden) return
      frame = requestAnimationFrame(() => {
        frame = null
        el.style.setProperty('--drift', Math.min(21, window.scrollY * 0.055) + 'px')
      })
    }
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      cancelAnimationFrame(frame)
    }
  }, [])
  return (
    <>
      <section className="land" ref={hero}>
        <picture key={scene} className={ready === scene ? 'loaded' : ''}>
          {scene === 0 && <source media="(max-width: 760px)" srcSet={small} />}
          <img
            alt={['晨雾笼罩山野', '阳光下的梯田', '田间劳作'][scene]}
            fetchPriority="high"
            src={images[scene]}
            onLoad={() => set(scene)}
          />
        </picture>
        <div className="wrap landscape">
          <div className="motto">
            <AudioLines />
            以言助农　以智兴乡
          </div>
          <h1>
            <span>让乡村好物，</span>
            <span>
              被世界听见<span className="fall">。</span>
            </span>
          </h1>
          <p>
            面向基层干部的 AI <span>直播修辞与智能应答伙伴</span>
          </p>
          <div className="heroLinks">
            <a href="#test">
              <Compass />
              {score.primary ? '查看能力画像' : score.n ? '继续测评' : '开始智能测评'}
              <ArrowRight />
            </a>
            <a href="#types">
              了解修辞模型
              <ChevronRight />
            </a>
          </div>
          <div className="views" aria-label="切换乡村风景">
            {images.map((im, i) => (
              <button
                key={im}
                onClick={() => choose(i)}
                aria-label={'风景 ' + (i + 1)}
                aria-pressed={scene === i}
              />
            ))}
          </div>
        </div>
      </section>
      <div className="wrap story">
        <div className="deskTitle">
          <h2>AI 创作工作台</h2>
          <a href="#data">
            我的记录 <ArrowUpRight />
          </a>
        </div>
        <div className="entry">
          {tools.map(([to, Icon, label, desc], i) => (
            <a href={'#' + to} key={to} style={{ '--order': i }}>
              <i>
                <Icon />
              </i>
              <div>
                <strong>{label}</strong>
                <small>
                  {!i && s.parts.length ? '继续编辑文稿' : i === 2 && s.current ? '继续本次训练' : desc}
                </small>
              </div>
              <ChevronRight />
            </a>
          ))}
        </div>
        <div className="stories" data-reveal>
          <a href="#cases" className="chapter">
            <img src={root} alt="黄精切片示意" loading="lazy" />
            <div>
              <small>乡村案例　/　湖南 · 新化</small>
              <h2>从一味黄精讲起</h2>
              <p>如何把产地、工艺与乡土故事讲给直播间的观众？</p>
              <span>
                走进产业专题 <ArrowRight />
              </span>
            </div>
          </a>
          <a href="#research" className="chapter">
            <img src={field} alt="乡村田野风景示意" loading="lazy" />
            <div>
              <small>课题研究　/　陕西师范大学</small>
              <h2>乡村直播的语言艺术</h2>
              <p>探索政务身份、修辞情境与新媒体传播之间的关系。</p>
              <span>
                了解研究成果 <ArrowRight />
              </span>
            </div>
          </a>
        </div>
      </div>
    </>
  )
}
export function Cover({ kind, tag, title, desc }) {
  return (
    <header className={'cover ' + kind}>
      <img src={kind === 'cases' ? root : kind === 'live' ? rice : field} alt="" />
      <div>
        <small>{tag}</small>
        <h1>{title}</h1>
        <p>{desc}</p>
      </div>
    </header>
  )
}
