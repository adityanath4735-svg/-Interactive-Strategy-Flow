import './App.css'
import { useMemo, useState } from 'react'
import { StrategyFlowSection } from './components/StrategyFlowSection'
import { Modal } from './components/Modal'
import { InterestForm } from './components/InterestForm'

function App() {
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedStep, setSelectedStep] = useState(null)

  const modalTitle = useMemo(() => {
    if (!selectedStep) return 'I’m Interested'
    return `I’m Interested — ${selectedStep.title}`
  }, [selectedStep])

  return (
    <>
      <div className="page">
        <header className="topbar">
          <div className="brand">
            <div className="brandMark" aria-hidden="true" />
            <div className="brandName">SniperThink</div>
          </div>
          <nav className="nav">
            <a href="#strategy-flow">Strategy Flow</a>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault()
                setModalOpen(true)
              }}
            >
              I’m Interested
            </a>
          </nav>
        </header>

        <main className="content">
          <section className="heroSection">
            <div className="heroCopy">
              <div className="kicker">Scroll-driven storytelling</div>
              <h1 className="heroTitle">A strategy system you can feel</h1>
              <p className="heroSubtitle">
                A production-style interactive section that explains the SniperThink method through
                motion, progress, and guided selection.
              </p>
              <div className="heroActions">
                <a className="primaryButton" href="#strategy-flow">
                  Explore the flow
                </a>
                <button
                  className="secondaryButton"
                  onClick={() => {
                    setSelectedStep(null)
                    setModalOpen(true)
                  }}
                >
                  I’m Interested
                </button>
              </div>
            </div>

            <div className="heroVisual" aria-hidden="true">
              <div className="glassCard">
                <div className="glassTitle">Progress</div>
                <div className="glassBody">
                  <div className="miniBar" />
                  <div className="miniBar dim" />
                  <div className="miniBar dim2" />
                </div>
              </div>
              <div className="orb orb1" />
              <div className="orb orb2" />
            </div>
          </section>

          <StrategyFlowSection
            onInterested={(step) => {
              setSelectedStep(step)
              setModalOpen(true)
            }}
          />
        </main>

        <footer className="footer">
          <div className="footerInner">
            <div>Built for the SniperThink hiring assignment.</div>
            <div className="footerNote">Frontend: React + Framer Motion • Backend: Express + Redis queue</div>
          </div>
        </footer>
      </div>

      <Modal
        open={modalOpen}
        title={modalTitle}
        onClose={() => {
          setModalOpen(false)
        }}
      >
        <InterestForm
          selectedStep={selectedStep}
          onDone={() => {
            setTimeout(() => setModalOpen(false), 900)
          }}
        />
      </Modal>
    </>
  )
}

export default App
