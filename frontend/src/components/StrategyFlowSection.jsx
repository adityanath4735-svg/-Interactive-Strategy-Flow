import { useMemo, useRef, useState } from 'react'
import { motion as Motion, useScroll, useTransform, useSpring } from 'framer-motion'
import { strategySteps } from '../data/strategySteps'

function clampIndex(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

export function StrategyFlowSection({ onInterested }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  })

  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28 })
  const progressPct = useTransform(progress, [0, 1], ['0%', '100%'])

  const [selectedId, setSelectedId] = useState(strategySteps[0].id)
  const selected = useMemo(
    () => strategySteps.find((s) => s.id === selectedId) || strategySteps[0],
    [selectedId],
  )

  // Derive an "active" index from scroll progress (used for indicator emphasis)
  const activeIndex = useTransform(progress, (v) => {
    const raw = Math.round(v * (strategySteps.length - 1))
    return clampIndex(raw, 0, strategySteps.length - 1)
  })

  const orbY = useTransform(progress, [0, 1], ['-10%', '110%'])
  const orbX = useTransform(progress, [0, 1], ['-15%', '15%'])
  const orbBlur = useTransform(progress, [0, 1], [10, 40])

  return (
    <section className="flowSection" ref={ref} id="strategy-flow">
      <div className="flowIntro">
        <div className="kicker">Interactive Strategy Flow</div>
        <h2 className="flowTitle">How SniperThink works</h2>
        <p className="flowSubtitle">
          A scroll-based, step-by-step story with clear checkpoints, progress feedback, and one-click
          selection.
        </p>
      </div>

      <div className="flowGrid">
        <div className="flowIndicator" aria-hidden="true">
          <div className="indicatorTrack" />
          <Motion.div className="indicatorFill" style={{ height: progressPct }} />
          <Motion.div className="indicatorOrb" style={{ top: orbY, x: orbX, filter: orbBlur }}>
            <div className="orbCore" />
          </Motion.div>

          <div className="indicatorDots">
            {strategySteps.map((step, idx) => (
              <Motion.button
                key={step.id}
                className={`dot ${selectedId === step.id ? 'active' : ''}`}
                onClick={() => setSelectedId(step.id)}
                whileHover={{ scale: 1.12 }}
                whileTap={{ scale: 0.98 }}
                style={{ ['--dot-accent']: step.accent }}
                aria-label={`Select step ${idx + 1}: ${step.title}`}
              />
            ))}
          </div>
        </div>

        <div className="flowSticky">
          <Motion.div
            className="stickyCard"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-20% 0px -20% 0px' }}
            transition={{ type: 'spring', stiffness: 220, damping: 26 }}
          >
            <div className="stickyHeader">
              <div className="stickyTag">Selected</div>
              <div className="stickyTitle">{selected.title}</div>
              <div className="stickySubtitle">{selected.subtitle}</div>
            </div>

            <div className="stickyBody">
              <p className="stickyDesc">{selected.description}</p>
              <div className="chipRow">
                {selected.bullets.map((b) => (
                  <Motion.div
                    key={b}
                    className="chip"
                    whileHover={{ y: -2 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                    style={{ borderColor: selected.accent }}
                  >
                    {b}
                  </Motion.div>
                ))}
              </div>
            </div>

            <div className="stickyActions">
              <button
                className="primaryButton"
                onClick={() => onInterested?.(selected)}
                style={{ background: selected.accent }}
              >
                I’m Interested
              </button>
              <div className="microcopy">We’ll follow up with next steps.</div>
            </div>
          </Motion.div>
        </div>

        <div className="flowSteps">
          {strategySteps.map((step, idx) => (
            <FlowStep
              key={step.id}
              step={step}
              index={idx}
              activeIndex={activeIndex}
              selectedId={selectedId}
              onSelect={() => setSelectedId(step.id)}
              progress={progress}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

function FlowStep({ step, index, selectedId, onSelect, progress, activeIndex }) {
  const isSelected = selectedId === step.id

  // Scroll-reactive animation for step 3
  const parallax = useTransform(progress, [0.45, 0.75], [-18, 18])

  const headerVariants = {
    hidden: { opacity: 0, y: 18 },
    visible: { opacity: 1, y: 0 },
  }

  const uniqueMotion =
    index === 0
      ? {
          initial: { opacity: 0, y: 28, rotateX: 10 },
          whileInView: { opacity: 1, y: 0, rotateX: 0 },
          transition: { type: 'spring', stiffness: 240, damping: 26 },
        }
      : index === 1
        ? {
            initial: { opacity: 0, clipPath: 'inset(10% 0% 90% 0% round 16px)' },
            whileInView: { opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 16px)' },
            transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
          }
        : index === 2
          ? {
              initial: { opacity: 0, y: 22 },
              whileInView: { opacity: 1, y: 0 },
              transition: { type: 'spring', stiffness: 240, damping: 26 },
            }
          : {
              initial: { opacity: 0, y: 22 },
              whileInView: { opacity: 1, y: 0 },
              transition: { type: 'spring', stiffness: 240, damping: 26 },
            }

  return (
    <Motion.article
      className={`stepCard ${isSelected ? 'selected' : ''}`}
      style={{ ['--accent']: step.accent }}
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onSelect()
      }}
      {...uniqueMotion}
      viewport={{ margin: '-15% 0px -15% 0px' }}
      whileHover={{ y: -4 }}
    >
      <Motion.div
        className="stepHeader"
        variants={headerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ margin: '-15% 0px -15% 0px' }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="stepIndex">Step {index + 1}</div>
        <div className="stepTitleRow">
          <div className="stepTitle">{step.title}</div>
          <Motion.div
            className="stepBadge"
            whileHover={{ scale: 1.04 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          >
            {isSelected ? 'Selected' : 'Click to select'}
          </Motion.div>
        </div>
        <div className="stepSubtitle">{step.subtitle}</div>
      </Motion.div>

      <div className="stepBody">
        <p className="stepDesc">{step.description}</p>

        {index === 2 ? (
          <div className="scrollWidget" aria-hidden="true">
            <Motion.div className="scrollBar" style={{ y: parallax }} />
            <div className="scrollHint">Scroll-reactive</div>
          </div>
        ) : null}

        {index === 3 ? (
          <Motion.ul
            className="bulletList"
            initial="hidden"
            whileInView="visible"
            viewport={{ margin: '-20% 0px -20% 0px' }}
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.08 } },
            }}
          >
            {step.bullets.map((b) => (
              <Motion.li
                key={b}
                variants={{
                  hidden: { opacity: 0, x: -10 },
                  visible: { opacity: 1, x: 0 },
                }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                {b}
              </Motion.li>
            ))}
          </Motion.ul>
        ) : (
          <div className="bulletRow">
            {step.bullets.map((b) => (
              <span key={b} className="bulletPill">
                {b}
              </span>
            ))}
          </div>
        )}
      </div>

      <Motion.div
        className="stepFooter"
        style={{ opacity: useTransform(activeIndex, (ai) => (ai === index ? 1 : 0.5)) }}
      >
        <div className="stepFooterLine" />
      </Motion.div>
    </Motion.article>
  )
}

