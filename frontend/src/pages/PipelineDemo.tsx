import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import PipelineStepper from '../components/pipeline/PipelineStepper'
import MetadataPanel from '../components/pipeline/MetadataPanel'
import StageContent from '../components/pipeline/StageContent'
import { STAGES } from '../components/pipeline/pipelineData'

const PipelineDemo = () => {
  const [currentStage, setCurrentStage] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)

  const goToStage = useCallback((index: number) => {
    setCurrentStage(Math.max(0, Math.min(index, STAGES.length - 1)))
  }, [])

  const nextStage = useCallback(() => {
    setCurrentStage(prev => {
      if (prev >= STAGES.length - 1) {
        setIsPlaying(false)
        return prev
      }
      return prev + 1
    })
  }, [])

  const prevStage = useCallback(() => {
    setCurrentStage(prev => Math.max(0, prev - 1))
  }, [])

  // Auto-play timer
  useEffect(() => {
    if (!isPlaying) return
    const timer = setTimeout(nextStage, STAGES[currentStage].duration)
    return () => clearTimeout(timer)
  }, [isPlaying, currentStage, nextStage])

  // Keyboard controls
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') nextStage()
      else if (e.key === 'ArrowLeft') prevStage()
      else if (e.key === ' ') {
        e.preventDefault()
        setIsPlaying(p => !p)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [nextStage, prevStage])

  const stage = STAGES[currentStage]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/10 to-slate-900">
      {/* Background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute top-40 right-20 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '1s' }}
        />
        <div
          className="absolute bottom-20 left-1/3 w-80 h-80 bg-blue-500/8 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '2s' }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-px w-12 bg-gradient-to-r from-transparent via-violet-400/70 to-transparent animate-pulse" />
            <span className="animate-gradient bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-[length:200%_auto] bg-clip-text text-transparent text-sm font-medium tracking-[0.2em] uppercase">
              End-to-End Lifecycle
            </span>
            <div className="h-px w-12 bg-gradient-to-r from-transparent via-violet-400/70 to-transparent animate-pulse" />
          </div>
          <h1
            className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-2"
            style={{
              fontFamily:
                '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif',
            }}
          >
            AI Training Data Compliance Pipeline
          </h1>
          <p className="text-lg text-white/50">
            From consent capture through blockchain anchoring to public
            verification
          </p>
        </div>

        {/* Stepper */}
        <div className="mb-16 px-4">
          <PipelineStepper
            currentStage={currentStage}
            onStageClick={goToStage}
          />
        </div>

        {/* Main content area */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-8">
          {/* Stage visual — 3 cols */}
          <div className="lg:col-span-3 rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-8 min-h-[400px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStage}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.35 }}
                className="h-full"
              >
                <StageContent stageIndex={currentStage} />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Metadata panel — 2 cols */}
          <div className="lg:col-span-2 rounded-3xl bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/[0.08] backdrop-blur-xl p-6 min-h-[400px]">
            <MetadataPanel stage={stage} stageIndex={currentStage} />
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={prevStage}
            disabled={currentStage === 0}
            className="px-5 py-2.5 rounded-xl bg-white/[0.06] border border-white/[0.1] text-white/70 hover:bg-white/[0.1] hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed text-sm font-medium"
          >
            <span className="flex items-center gap-2">
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Prev
            </span>
          </button>

          <button
            onClick={() => {
              if (!isPlaying && currentStage >= STAGES.length - 1) {
                setCurrentStage(0)
              }
              setIsPlaying(p => !p)
            }}
            className={`px-6 py-2.5 rounded-xl text-sm font-medium transition-all ${
              isPlaying
                ? 'bg-white/10 border border-white/20 text-white hover:bg-white/15'
                : 'bg-gradient-to-r from-violet-600 to-blue-600 text-white hover:from-violet-700 hover:to-blue-700'
            }`}
          >
            <span className="flex items-center gap-2">
              {isPlaying ? (
                <>
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M10 9v6m4-6v6"
                    />
                  </svg>
                  Pause
                </>
              ) : (
                <>
                  <svg
                    className="w-4 h-4"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  {currentStage >= STAGES.length - 1 ? 'Replay' : 'Play'}
                </>
              )}
            </span>
          </button>

          <button
            onClick={nextStage}
            disabled={currentStage >= STAGES.length - 1}
            className="px-5 py-2.5 rounded-xl bg-white/[0.06] border border-white/[0.1] text-white/70 hover:bg-white/[0.1] hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed text-sm font-medium"
          >
            <span className="flex items-center gap-2">
              Next
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </span>
          </button>
        </div>

        {/* Keyboard hint */}
        <p className="text-center text-xs text-white/20 mt-4">
          Use arrow keys to navigate, space to play/pause
        </p>
      </div>
    </div>
  )
}

export default PipelineDemo
