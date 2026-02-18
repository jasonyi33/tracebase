import { motion } from 'framer-motion'
import { STAGES } from './pipelineData'

interface PipelineStepperProps {
  currentStage: number
  onStageClick: (index: number) => void
}

const colorMap: Record<
  string,
  { ring: string; bg: string; text: string; line: string }
> = {
  violet: {
    ring: 'ring-violet-400',
    bg: 'bg-violet-500',
    text: 'text-violet-400',
    line: 'bg-violet-500/60',
  },
  cyan: {
    ring: 'ring-cyan-400',
    bg: 'bg-cyan-500',
    text: 'text-cyan-400',
    line: 'bg-cyan-500/60',
  },
  emerald: {
    ring: 'ring-emerald-400',
    bg: 'bg-emerald-500',
    text: 'text-emerald-400',
    line: 'bg-emerald-500/60',
  },
  amber: {
    ring: 'ring-amber-400',
    bg: 'bg-amber-500',
    text: 'text-amber-400',
    line: 'bg-amber-500/60',
  },
  green: {
    ring: 'ring-green-400',
    bg: 'bg-green-500',
    text: 'text-green-400',
    line: 'bg-green-500/60',
  },
}

const PipelineStepper = ({
  currentStage,
  onStageClick,
}: PipelineStepperProps) => {
  return (
    <div className="flex items-center justify-between w-full max-w-3xl mx-auto">
      {STAGES.map((stage, index) => {
        const isCompleted = index < currentStage
        const isActive = index === currentStage
        const colors = colorMap[stage.color]

        return (
          <div
            key={stage.name}
            className="flex items-center flex-1 last:flex-none"
          >
            {/* Circle */}
            <button
              onClick={() => onStageClick(index)}
              className="relative flex flex-col items-center group cursor-pointer"
            >
              <motion.div
                className={`
                  w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold
                  border-2 transition-colors duration-300
                  ${
                    isCompleted
                      ? `${colors.bg} border-transparent text-white`
                      : isActive
                        ? `bg-transparent border-current ${colors.text} ring-2 ${colors.ring} ring-offset-2 ring-offset-slate-900`
                        : 'bg-white/5 border-white/20 text-white/40'
                  }
                `}
                animate={isActive ? { scale: [1, 1.1, 1] } : {}}
                transition={
                  isActive
                    ? { duration: 3, repeat: Infinity, ease: 'easeInOut' }
                    : {}
                }
              >
                {isCompleted ? (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                ) : (
                  index + 1
                )}
              </motion.div>

              {/* Label */}
              <span
                className={`
                absolute -bottom-7 whitespace-nowrap text-xs font-medium tracking-wide
                ${isActive ? colors.text : isCompleted ? 'text-white/60' : 'text-white/30'}
              `}
              >
                {stage.label}
              </span>
            </button>

            {/* Connecting line */}
            {index < STAGES.length - 1 && (
              <div className="flex-1 h-0.5 mx-2 rounded-full overflow-hidden bg-white/10">
                <motion.div
                  className={`h-full ${isCompleted ? colors.line : 'bg-transparent'}`}
                  initial={{ width: '0%' }}
                  animate={{ width: isCompleted ? '100%' : '0%' }}
                  transition={{ duration: 0.75, ease: 'easeOut' }}
                />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

export default PipelineStepper
