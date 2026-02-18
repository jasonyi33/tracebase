import { motion } from 'framer-motion'

interface StageContentProps {
  stageIndex: number
}

/* ── Stage 1: Consent Collection ── */
const ConsentStage = () => (
  <div className="flex flex-col items-center justify-center h-full gap-6">
    {/* Mini consent card */}
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.75 }}
      className="w-72 bg-gradient-to-br from-slate-800/80 to-slate-900/80 rounded-2xl border border-violet-500/30 p-5 shadow-2xl shadow-violet-500/10"
    >
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center">
          <svg
            className="w-4 h-4 text-violet-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
            />
          </svg>
        </div>
        <span className="text-sm font-semibold text-white/80">
          Data Consent
        </span>
      </div>

      {/* ML Training toggle */}
      <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl mb-3">
        <div>
          <p className="text-sm font-medium text-white/90">ML Training</p>
          <p className="text-xs text-white/40">Use data for model training</p>
        </div>
        <motion.div
          initial={{ backgroundColor: 'rgba(100,100,100,0.3)' }}
          animate={{ backgroundColor: 'rgba(139,92,246,0.6)' }}
          transition={{ delay: 1.2, duration: 0.45 }}
          className="w-10 h-6 rounded-full relative"
        >
          <motion.div
            initial={{ x: 2 }}
            animate={{ x: 18 }}
            transition={{ delay: 1.2, duration: 0.45 }}
            className="absolute top-1 w-4 h-4 rounded-full bg-white"
          />
        </motion.div>
      </div>

      {/* Accept button */}
      <motion.button
        initial={{ scale: 1 }}
        animate={{ scale: [1, 0.95, 1] }}
        transition={{ delay: 2.25, duration: 0.3 }}
        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-medium"
      >
        Accept &amp; Continue
      </motion.button>
    </motion.div>

    {/* Floating data indicator */}
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 3, duration: 0.6 }}
      className="flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20"
    >
      <div className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
      <span className="text-xs text-violet-400 font-medium">
        Consent captured
      </span>
    </motion.div>
  </div>
)

/* ── Stage 2: Blockchain Anchor ── */
const AnchorStage = () => (
  <div className="flex flex-col items-center justify-center h-full gap-6">
    {/* Hash scramble → block */}
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center gap-4"
    >
      {/* Proof hash line */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75 }}
        className="px-4 py-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20"
      >
        <code className="text-xs font-mono text-cyan-300">0x4e8f...1a3b</code>
      </motion.div>

      {/* Arrow down */}
      <motion.div
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ delay: 0.75, duration: 0.45 }}
        className="w-0.5 h-8 bg-gradient-to-b from-cyan-400 to-cyan-600 origin-top"
      />

      {/* Blockchain block */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.5, duration: 0.75 }}
        className="relative w-48 h-28 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 flex flex-col items-center justify-center shadow-2xl shadow-cyan-500/10"
      >
        <svg
          className="w-8 h-8 text-cyan-400 mb-2"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
          />
        </svg>
        <span className="text-xs font-mono text-cyan-300">
          Block #1,847,293
        </span>
      </motion.div>

      {/* Anchored badge */}
      <motion.div
        initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ delay: 3, duration: 0.6, type: 'spring' }}
        className="flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/20 border border-cyan-500/30"
      >
        <svg
          className="w-4 h-4 text-cyan-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5 13l4 4L19 7"
          />
        </svg>
        <span className="text-sm font-semibold text-cyan-400">ANCHORED</span>
      </motion.div>
    </motion.div>
  </div>
)

/* ── Stage 3: Training Usage ── */
const TrainingStage = () => (
  <div className="flex flex-col items-center justify-center h-full gap-4">
    <div className="flex items-center gap-6">
      {/* Data icon */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center"
      >
        <svg
          className="w-8 h-8 text-emerald-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      </motion.div>

      {/* Flow arrow */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ delay: 0.75, duration: 0.75 }}
        className="flex items-center origin-left"
      >
        <div className="w-16 h-0.5 bg-gradient-to-r from-emerald-400 to-emerald-600" />
        <div className="w-0 h-0 border-y-[5px] border-y-transparent border-l-[8px] border-l-emerald-500" />
      </motion.div>

      {/* Model icon */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.5, duration: 0.6 }}
        className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 flex flex-col items-center justify-center"
      >
        <svg
          className="w-8 h-8 text-emerald-400 mb-1"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
          />
        </svg>
        <span className="text-[10px] font-mono text-emerald-300">
          GPT-4-mini
        </span>
      </motion.div>
    </div>

    {/* Commitment spent + nullifier */}
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 2.25, duration: 0.6 }}
      className="flex flex-col items-center gap-3 mt-4"
    >
      <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
        <span className="text-xs text-emerald-400 font-medium">
          Commitment spent
        </span>
      </div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 3.3, duration: 0.45 }}
        className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10"
      >
        <code className="text-xs font-mono text-white/60">
          nullifier: 0x9c8b...5a4f
        </code>
      </motion.div>
    </motion.div>
  </div>
)

/* ── Stage 4: Model Certification / BOM ── */
const CertificationStage = () => {
  const leaves = ['C₁', 'C₂', 'C₃', 'C₄']
  const mids = ['H₁₂', 'H₃₄']

  return (
    <div className="flex flex-col items-center justify-center h-full gap-2">
      {/* Merkle tree */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center"
      >
        {/* Root */}
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 2.7, duration: 0.6 }}
          className="w-24 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center mb-1"
        >
          <span className="text-xs font-mono text-amber-400 font-bold">
            ROOT
          </span>
        </motion.div>

        {/* Connector */}
        <motion.div
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ delay: 2.1, duration: 0.3 }}
          className="w-0.5 h-4 bg-amber-500/40 origin-top"
        />

        {/* Mid level */}
        <div className="flex items-center gap-12">
          {mids.map((label, i) => (
            <motion.div key={label} className="flex flex-col items-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.5 + i * 0.3, duration: 0.45 }}
                className="w-16 h-8 rounded-lg bg-amber-500/15 border border-amber-500/20 flex items-center justify-center"
              >
                <span className="text-[10px] font-mono text-amber-300">
                  {label}
                </span>
              </motion.div>
            </motion.div>
          ))}
        </div>

        {/* Connectors to mid */}
        <motion.div
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ delay: 0.9, duration: 0.3 }}
          className="flex gap-12 my-1"
        >
          <div className="w-0.5 h-4 bg-amber-500/30 mx-auto" />
          <div className="w-0.5 h-4 bg-amber-500/30 mx-auto" />
        </motion.div>

        {/* Leaves */}
        <div className="flex items-center gap-3">
          {leaves.map((label, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.225, duration: 0.45 }}
              className="w-14 h-8 rounded-lg bg-amber-500/10 border border-amber-500/15 flex items-center justify-center"
            >
              <span className="text-[10px] font-mono text-amber-200">
                {label}
              </span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Certification seal */}
      <motion.div
        initial={{ opacity: 0, scale: 0, rotate: -180 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ delay: 3.75, duration: 0.9, type: 'spring' }}
        className="mt-4 flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-500/20 border-2 border-amber-500/40"
      >
        <svg
          className="w-5 h-5 text-amber-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
          />
        </svg>
        <span className="text-sm font-bold text-amber-400">CERTIFIED</span>
        <span className="text-xs text-amber-300/60">47,891 commitments</span>
      </motion.div>
    </div>
  )
}

/* ── Stage 5: Public Verification ── */
const VerificationStage = () => (
  <div className="flex flex-col items-center justify-center h-full gap-6">
    {/* Shield with checkmark */}
    <motion.div
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.9, type: 'spring' }}
      className="relative"
    >
      <svg className="w-24 h-28 text-green-400" viewBox="0 0 24 28" fill="none">
        <motion.path
          d="M12 2L3 6v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V6L12 2z"
          stroke="currentColor"
          strokeWidth={1}
          fill="rgba(34,197,94,0.1)"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.8 }}
        />
        <motion.path
          d="M8 14l3 3 5-5"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 1.8, duration: 0.75 }}
        />
      </svg>
    </motion.div>

    {/* QR code placeholder */}
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 2.7, duration: 0.6 }}
      className="w-24 h-24 bg-white rounded-lg p-2 shadow-lg shadow-green-500/10"
    >
      {/* Stylized QR pattern */}
      <div className="w-full h-full grid grid-cols-5 grid-rows-5 gap-0.5">
        {Array.from({ length: 25 }).map((_, i) => {
          const isCorner =
            i < 3 ||
            (i >= 5 && i < 8) ||
            (i >= 10 && i < 13) ||
            i === 4 ||
            i === 9 ||
            i === 14 ||
            i === 20 ||
            i === 21 ||
            i === 22 ||
            i === 15 ||
            i === 16
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              animate={{
                opacity: isCorner ? 1 : Math.random() > 0.4 ? 1 : 0.15,
              }}
              transition={{ delay: 2.7 + i * 0.03 }}
              className={`rounded-[1px] ${isCorner ? 'bg-slate-900' : 'bg-slate-700'}`}
            />
          )
        })}
      </div>
    </motion.div>

    {/* Verified badge */}
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 3.75, duration: 0.6 }}
      className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-green-500/20 border border-green-500/30"
    >
      <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
      <span className="text-sm font-bold text-green-400">
        VERIFIED ON-CHAIN
      </span>
    </motion.div>
  </div>
)

const stageComponents = [
  ConsentStage,
  AnchorStage,
  TrainingStage,
  CertificationStage,
  VerificationStage,
]

const StageContent = ({ stageIndex }: StageContentProps) => {
  const Component = stageComponents[stageIndex]
  return <Component />
}

export default StageContent
