export interface MetadataField {
  key: string
  value: string
  isHash?: boolean
}

export interface PipelineStage {
  name: string
  label: string
  color: string // tailwind color name: violet, cyan, emerald, amber, green
  accentClass: string // e.g. 'text-violet-400'
  bgClass: string // e.g. 'bg-violet-500/20'
  borderClass: string // e.g. 'border-violet-500/30'
  glowClass: string // e.g. 'shadow-violet-500/20'
  duration: number // ms to auto-advance
  metadata: MetadataField[]
  statusLabel: string
}

export const STAGES: PipelineStage[] = [
  {
    name: 'consent',
    label: 'Consent Collection',
    color: 'violet',
    accentClass: 'text-violet-400',
    bgClass: 'bg-violet-500/20',
    borderClass: 'border-violet-500/30',
    glowClass: 'shadow-violet-500/20',
    duration: 9000,
    statusLabel: 'pending_anchor',
    metadata: [
      { key: 'consent_id', value: 'cns_8f3a2b1c4d5e6f7a', isHash: true },
      { key: 'user_id', value: 'usr_d4e5f6a7b8c9d0e1', isHash: true },
      { key: 'purposes', value: '["ml_training"]' },
      { key: 'data_types', value: '["images"]' },
      { key: 'regulation', value: 'GDPR' },
      { key: 'retention_period', value: '730 days' },
      { key: 'source_url', value: 'app.example.com/upload' },
      { key: 'content_hash', value: '0x7a3b...f41e', isHash: true },
    ],
  },
  {
    name: 'anchor',
    label: 'Blockchain Anchor',
    color: 'cyan',
    accentClass: 'text-cyan-400',
    bgClass: 'bg-cyan-500/20',
    borderClass: 'border-cyan-500/30',
    glowClass: 'shadow-cyan-500/20',
    duration: 9000,
    statusLabel: 'anchored',
    metadata: [
      {
        key: 'proof_hash',
        value: '0x4e8f2a1b3c5d7e9f0a2b4c6d8e0f1a3b',
        isHash: true,
      },
      {
        key: 'blockchain_tx_id',
        value: '0xa7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2',
        isHash: true,
      },
      {
        key: 'merkle_root',
        value: '0x3f4e5d6c7b8a9f0e1d2c3b4a5f6e7d8c',
        isHash: true,
      },
      { key: 'block_number', value: '1,847,293' },
      { key: 'anchored_at', value: '2026-02-17T14:32:08Z' },
    ],
  },
  {
    name: 'training',
    label: 'Training Usage',
    color: 'emerald',
    accentClass: 'text-emerald-400',
    bgClass: 'bg-emerald-500/20',
    borderClass: 'border-emerald-500/30',
    glowClass: 'shadow-emerald-500/20',
    duration: 9000,
    statusLabel: 'spent',
    metadata: [
      { key: 'model_id', value: 'mdl_gpt4mini_v2.1' },
      { key: 'training_run', value: 'run_2026Q1_batch_47' },
      {
        key: 'nullifier_hash',
        value: '0x9c8b7a6f5e4d3c2b1a0f9e8d7c6b5a4f',
        isHash: true,
      },
      {
        key: 'spend_tx_id',
        value: '0xb1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6',
        isHash: true,
      },
      { key: 'spent_at', value: '2026-02-17T15:01:44Z' },
    ],
  },
  {
    name: 'certification',
    label: 'Model Certification',
    color: 'amber',
    accentClass: 'text-amber-400',
    bgClass: 'bg-amber-500/20',
    borderClass: 'border-amber-500/30',
    glowClass: 'shadow-amber-500/20',
    duration: 9000,
    statusLabel: 'certified',
    metadata: [
      {
        key: 'model_hash',
        value: '0xf1e2d3c4b5a6f7e8d9c0b1a2f3e4d5c6',
        isHash: true,
      },
      {
        key: 'bom_merkle_root',
        value: '0x2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d',
        isHash: true,
      },
      { key: 'commitment_count', value: '47,891' },
      { key: 'certified_at', value: '2026-02-17T16:22:31Z' },
      { key: 'certification_id', value: 'cert_tracebase_2026Q1' },
    ],
  },
  {
    name: 'verification',
    label: 'Public Verification',
    color: 'green',
    accentClass: 'text-green-400',
    bgClass: 'bg-green-500/20',
    borderClass: 'border-green-500/30',
    glowClass: 'shadow-green-500/20',
    duration: 9000,
    statusLabel: 'verified',
    metadata: [
      { key: 'verification_url', value: 'tracebase.io/verify/cert_2026Q1' },
      { key: 'verification_method', value: 'zk_proof' },
      {
        key: 'certificate_hash',
        value: '0x8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a',
        isHash: true,
      },
      { key: 'verified_at', value: '2026-02-17T16:23:02Z' },
      { key: 'status', value: 'VERIFIED ON-CHAIN' },
    ],
  },
]
