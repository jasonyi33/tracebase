import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { MetadataField, PipelineStage } from './pipelineData'

interface MetadataPanelProps {
  stage: PipelineStage
  stageIndex: number
}

const HEX_CHARS = '0123456789abcdef'

function useHashScramble(target: string, active: boolean, duration = 500) {
  const [display, setDisplay] = useState(target)
  const frameRef = useRef<number>(0)

  useEffect(() => {
    if (!active) {
      setDisplay(target)
      return
    }

    const startTime = Date.now()

    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)

      // Progressively reveal characters from left to right
      const revealed = Math.floor(progress * target.length)
      let result = ''
      for (let i = 0; i < target.length; i++) {
        if (i < revealed) {
          result += target[i]
        } else if (
          target[i] === '.' ||
          target[i] === '/' ||
          target[i] === ':' ||
          target[i] === ' '
        ) {
          result += target[i]
        } else {
          result += HEX_CHARS[Math.floor(Math.random() * HEX_CHARS.length)]
        }
      }
      setDisplay(result)

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate)
      } else {
        setDisplay(target)
      }
    }

    frameRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameRef.current)
  }, [target, active, duration])

  return display
}

const MetadataRow = ({
  field,
  index,
  stageIndex,
}: {
  field: MetadataField
  index: number
  stageIndex: number
}) => {
  const [isNew, setIsNew] = useState(true)
  const scrambledValue = useHashScramble(
    field.value,
    field.isHash ? isNew : false,
    750
  )

  useEffect(() => {
    setIsNew(true)
    const timer = setTimeout(() => setIsNew(false), 900)
    return () => clearTimeout(timer)
  }, [stageIndex])

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ delay: index * 0.18, duration: 0.45 }}
      className="flex flex-col gap-1 py-2.5 border-b border-white/[0.06] last:border-0"
    >
      <p className="text-xs text-white/50 uppercase tracking-wider">
        {field.key}
      </p>
      <code className="text-sm font-mono text-white/90 tracking-tight break-all">
        {field.isHash ? scrambledValue : field.value}
      </code>
    </motion.div>
  )
}

const MetadataPanel = ({ stage, stageIndex }: MetadataPanelProps) => {
  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider">
          Metadata
        </h3>
        <span
          className={`
          inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border
          ${stage.bgClass} ${stage.borderClass} ${stage.accentClass}
        `}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
          {stage.statusLabel}
        </span>
      </div>

      {/* Fields */}
      <div className="flex-1 overflow-y-auto pr-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={stageIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {stage.metadata.map((field: MetadataField, index: number) => (
              <MetadataRow
                key={`${stageIndex}-${field.key}`}
                field={field}
                index={index}
                stageIndex={stageIndex}
              />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

export default MetadataPanel
