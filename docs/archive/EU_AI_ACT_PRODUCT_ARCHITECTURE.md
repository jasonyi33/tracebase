# EU AI Act Compliance Platform: Product Architecture

## Executive Summary

This document outlines the complete product architecture for Tracebase's EU AI Act Compliance Platform - a system that helps AI companies comply with Article 53 training data documentation requirements.

**Core Value Proposition:** "Generate your Article 53 template in minutes, not months"

---

## 1. Existing Infrastructure (What We Have)

Based on codebase analysis, Tracebase already has:

| Component | Status | Reusability |
|-----------|--------|-------------|
| Consent Collection API | ✅ Built | 100% - extend for datasets |
| Blockchain Anchoring (Midnight) | ✅ Built | 100% - add new event types |
| Merkle Batch Anchoring | ✅ Built | 100% - include dataset proofs |
| Multi-Regulation Validation | ✅ Built | 80% - add AI Act rules |
| Public Proof Pages | ✅ Built | 90% - add dataset/model proofs |
| Webhook Infrastructure | ✅ Built | 100% - use for opt-out notifications |
| API Key Authentication | ✅ Built | 100% |
| Dashboard (React) | ✅ Built | 70% - add new pages |

**Key Files:**
- `/backend/app/services/consent_service.py` - Consent business logic
- `/backend/app/services/midnight_blockchain_service.py` - Blockchain integration
- `/backend/app/jobs/batch_anchoring_job.py` - Merkle batching
- `/backend/app/services/merkle_tree.py` - Merkle tree implementation
- `/backend/app/services/regulation_validator.py` - Multi-regulation support

---

## 2. New Data Models

### 2.1 Dataset (Training Data Source)

```python
class Dataset(Base):
    __tablename__ = "datasets"

    dataset_id: UUID = Column(UUID, primary_key=True, default=uuid4)
    company_id: UUID = Column(UUID, ForeignKey("companies.id"), nullable=False)

    # Basic Info
    name: str = Column(String(255), nullable=False)
    description: str = Column(Text)

    # Source Information
    source_type: str = Column(String(50), nullable=False)
    # Options: public_dataset, licensed, scraped, user_generated, synthetic
    source_url: str = Column(String(2048))
    third_party_provider: str = Column(String(255))

    # Data Characteristics
    modality: str = Column(String(50), nullable=False)
    # Options: text, image, video, audio, multimodal
    size_bytes: int = Column(BigInteger)
    record_count: int = Column(BigInteger)

    # Coverage
    language_coverage: List[str] = Column(JSONB, default=[])  # ISO codes
    geographic_coverage: List[str] = Column(JSONB, default=[])  # Country codes
    content_types: List[str] = Column(JSONB, default=[])
    # Options: fiction, press, photography, audiobooks, music_videos, software, etc.

    # Licensing
    license_type: str = Column(String(100))
    license_url: str = Column(String(2048))

    # Integrity
    data_hash: str = Column(String(64))  # SHA-256 of dataset
    acquisition_date: datetime = Column(DateTime)

    # Metadata
    metadata: dict = Column(JSONB, default={})
    created_at: datetime = Column(DateTime, default=datetime.utcnow)
    updated_at: datetime = Column(DateTime, onupdate=datetime.utcnow)
    archived: bool = Column(Boolean, default=False)
```

### 2.2 Dataset Consent

```python
class DatasetConsent(Base):
    __tablename__ = "dataset_consents"

    consent_id: UUID = Column(UUID, primary_key=True, default=uuid4)
    dataset_id: UUID = Column(UUID, ForeignKey("datasets.dataset_id"), nullable=False)
    company_id: UUID = Column(UUID, ForeignKey("companies.id"), nullable=False)

    # Consent Type
    source_type: str = Column(String(50), nullable=False)
    # Options: rights_holder, data_subject, licensed, public_domain

    # Scope
    consent_scope: List[str] = Column(JSONB, default=[])
    # Options: training, inference, fine_tuning, evaluation, distribution

    # Legal Basis
    legal_basis: str = Column(String(50), nullable=False)
    # Options: consent, legitimate_interest, contract, legal_obligation, public_domain

    # Evidence
    consent_evidence: dict = Column(JSONB, default={})
    # Structure: {contract_id, signed_date, contract_hash, signatories, terms_url}

    # Validity
    granted_at: datetime = Column(DateTime, nullable=False)
    expires_at: datetime = Column(DateTime)

    # Status
    status: str = Column(String(20), default="active")
    # Options: active, expired, revoked
    revoked: bool = Column(Boolean, default=False)
    revoked_at: datetime = Column(DateTime)
    revocation_reason: str = Column(Text)

    # Blockchain
    proof_hash: str = Column(String(64))
    blockchain_tx_id: str = Column(String(128))
    merkle_root: str = Column(String(64))
    merkle_path: List[str] = Column(JSONB, default=[])
    anchored_at: datetime = Column(DateTime)

    created_at: datetime = Column(DateTime, default=datetime.utcnow)
```

### 2.3 Opt-Out Record

```python
class OptOutRecord(Base):
    __tablename__ = "opt_out_records"

    opt_out_id: UUID = Column(UUID, primary_key=True, default=uuid4)
    company_id: UUID = Column(UUID, ForeignKey("companies.id"), nullable=False)

    # Source Identification
    source_identifier: str = Column(String(2048), nullable=False)
    # Could be: domain, URL, rights holder ID, organization name
    source_type: str = Column(String(50), nullable=False)
    # Options: domain, url, rights_holder, organization

    # Opt-Out Details
    opt_out_type: str = Column(String(50), nullable=False)
    # Options: robots_txt, terms_of_use, direct_notice, rights_holder_request
    opt_out_scope: List[str] = Column(JSONB, default=[])
    # Options: text_mining, image_mining, all_mining, specific_purposes

    # Detection
    detected_at: datetime = Column(DateTime, nullable=False)
    detection_method: str = Column(String(50))
    # Options: automated_scan, manual_report, api, email

    # Evidence
    evidence_url: str = Column(String(2048))
    evidence_hash: str = Column(String(64))
    evidence_snapshot: dict = Column(JSONB, default={})

    # Status
    status: str = Column(String(20), default="active")
    # Options: active, expired, disputed, acknowledged
    acknowledged: bool = Column(Boolean, default=False)
    acknowledged_at: datetime = Column(DateTime)
    acknowledgment_action: str = Column(String(50))
    # Options: removed, exemption_claimed, disputed

    # Blockchain
    proof_hash: str = Column(String(64))
    blockchain_tx_id: str = Column(String(128))

    created_at: datetime = Column(DateTime, default=datetime.utcnow)
    updated_at: datetime = Column(DateTime, onupdate=datetime.utcnow)
```

### 2.4 AI Model

```python
class AIModel(Base):
    __tablename__ = "ai_models"

    model_id: UUID = Column(UUID, primary_key=True, default=uuid4)
    company_id: UUID = Column(UUID, ForeignKey("companies.id"), nullable=False)

    # Model Info
    name: str = Column(String(255), nullable=False)
    version: str = Column(String(50), nullable=False)
    description: str = Column(Text)

    # Characteristics
    modalities: List[str] = Column(JSONB, default=[])
    # Options: text, image, video, audio, code
    training_compute_flops: float = Column(Float)  # For systemic risk threshold
    parameters_count: int = Column(BigInteger)
    architecture: str = Column(String(100))

    # Release Info
    release_date: datetime = Column(DateTime)
    knowledge_cutoff: datetime = Column(DateTime)
    is_open_source: bool = Column(Boolean, default=False)

    # Computed Fields
    systemic_risk: bool = Column(Boolean, default=False)
    # True if training_compute_flops > 10^25

    # Metadata
    metadata: dict = Column(JSONB, default={})
    created_at: datetime = Column(DateTime, default=datetime.utcnow)
    updated_at: datetime = Column(DateTime, onupdate=datetime.utcnow)
    archived: bool = Column(Boolean, default=False)
```

### 2.5 Model-Dataset Link (Lineage)

```python
class ModelDatasetLink(Base):
    __tablename__ = "model_dataset_links"

    link_id: UUID = Column(UUID, primary_key=True, default=uuid4)
    model_id: UUID = Column(UUID, ForeignKey("ai_models.model_id"), nullable=False)
    dataset_id: UUID = Column(UUID, ForeignKey("datasets.dataset_id"), nullable=False)
    company_id: UUID = Column(UUID, ForeignKey("companies.id"), nullable=False)

    # Usage Details
    usage_type: str = Column(String(50), nullable=False)
    # Options: pre_training, fine_tuning, evaluation, rlhf, preference_data
    usage_percentage: float = Column(Float)  # What % of training data

    # Timestamps
    added_at: datetime = Column(DateTime, default=datetime.utcnow)
    removed_at: datetime = Column(DateTime)  # If dataset later excluded

    # Blockchain
    proof_hash: str = Column(String(64))
    blockchain_tx_id: str = Column(String(128))

    # Unique constraint: one link per model-dataset pair
    __table_args__ = (
        UniqueConstraint('model_id', 'dataset_id', name='uq_model_dataset'),
    )
```

### 2.6 Template Snapshot

```python
class TemplateSnapshot(Base):
    __tablename__ = "template_snapshots"

    snapshot_id: UUID = Column(UUID, primary_key=True, default=uuid4)
    model_id: UUID = Column(UUID, ForeignKey("ai_models.model_id"), nullable=False)
    company_id: UUID = Column(UUID, ForeignKey("companies.id"), nullable=False)

    # Template Version
    version: str = Column(String(20), nullable=False)

    # Content
    template_content: dict = Column(JSONB, nullable=False)
    template_hash: str = Column(String(64))

    # Status
    status: str = Column(String(20), default="draft")
    # Options: draft, published, superseded
    published_at: datetime = Column(DateTime)
    public_url: str = Column(String(2048))

    # Blockchain
    proof_hash: str = Column(String(64))
    blockchain_tx_id: str = Column(String(128))

    created_at: datetime = Column(DateTime, default=datetime.utcnow)
```

---

## 3. API Endpoints

### 3.1 Dataset Management

```
POST   /api/v1/datasets
       Register a new dataset
       Body: {name, source_type, source_url, modality, size_bytes, ...}
       Returns: Dataset object with dataset_id

GET    /api/v1/datasets
       List all datasets (paginated)
       Query: ?page=1&limit=20&source_type=licensed&modality=text
       Returns: {datasets: [...], total: 100, page: 1}

GET    /api/v1/datasets/{dataset_id}
       Get dataset details
       Returns: Dataset object with consent status

PUT    /api/v1/datasets/{dataset_id}
       Update dataset metadata
       Body: {name?, description?, metadata?, ...}
       Returns: Updated dataset

DELETE /api/v1/datasets/{dataset_id}
       Archive dataset (soft delete)
       Returns: {success: true}

POST   /api/v1/datasets/{dataset_id}/hash
       Compute and store dataset hash
       Body: {file_path: "/data/dataset.parquet"} OR {file_url: "s3://..."}
       Returns: {data_hash: "sha256:..."}

GET    /api/v1/datasets/{dataset_id}/compliance
       Get compliance status
       Returns: {
         has_consent: true,
         consent_valid: true,
         affected_by_opt_outs: false,
         opt_outs_pending: 0,
         used_by_models: ["model_123", "model_456"]
       }
```

### 3.2 Dataset Consent

```
POST   /api/v1/datasets/{dataset_id}/consent
       Record consent for dataset
       Body: {
         source_type: "licensed",
         legal_basis: "contract",
         consent_scope: ["training", "fine_tuning"],
         evidence: {contract_id: "...", signed_date: "..."},
         expires_at: "2027-01-15"
       }
       Returns: Consent object with proof_hash

GET    /api/v1/datasets/{dataset_id}/consent
       List all consents for dataset
       Returns: {consents: [...], current_valid: true}

GET    /api/v1/datasets/{dataset_id}/consent/{consent_id}
       Get specific consent details
       Returns: Consent object with blockchain proof

DELETE /api/v1/datasets/{dataset_id}/consent/{consent_id}
       Revoke consent
       Body: {reason: "Contract expired"}
       Returns: {success: true, revoked_at: "..."}

GET    /api/v1/datasets/{dataset_id}/consent/verify
       Verify dataset has valid consent
       Returns: {
         is_valid: true,
         consent_type: "licensed",
         expires_at: "2027-01-15",
         proof_url: "https://app.tracebase.io/proof/..."
       }
```

### 3.3 Opt-Out Management

```
POST   /api/v1/opt-outs
       Register an opt-out
       Body: {
         source_identifier: "nytimes.com",
         source_type: "domain",
         opt_out_type: "robots_txt",
         opt_out_scope: ["text_mining"],
         evidence_url: "https://nytimes.com/robots.txt"
       }
       Returns: OptOut object

GET    /api/v1/opt-outs
       List all opt-outs
       Query: ?status=active&acknowledged=false
       Returns: {opt_outs: [...], pending_count: 3}

POST   /api/v1/opt-outs/scan
       Scan URL/domain for opt-outs
       Body: {url: "https://example.com"}
       Returns: {
         has_opt_out: true,
         opt_out_type: "robots_txt",
         scope: ["all_mining"],
         evidence: {...}
       }

POST   /api/v1/opt-outs/check
       Check if source has opted out
       Body: {source: "example.com"}
       Returns: {opted_out: true, opt_out_id: "...", scope: [...]}

GET    /api/v1/opt-outs/{opt_out_id}/affected
       Get affected datasets and models
       Returns: {
         affected_datasets: [{id, name, overlap_percentage}],
         affected_models: [{id, name, datasets_affected}]
       }

POST   /api/v1/opt-outs/{opt_out_id}/acknowledge
       Acknowledge opt-out
       Body: {
         action: "removed",  // or "exemption_claimed", "disputed"
         evidence: {removal_date: "...", records_removed: 1500000}
       }
       Returns: OptOut with acknowledgment proof
```

### 3.4 AI Model Registry

```
POST   /api/v1/models
       Register an AI model
       Body: {
         name: "MyGPT",
         version: "1.0.0",
         modalities: ["text"],
         training_compute_flops: 1e24,
         release_date: "2026-03-01",
         is_open_source: false
       }
       Returns: Model object

GET    /api/v1/models
       List all models
       Returns: {models: [...], total: 5}

GET    /api/v1/models/{model_id}
       Get model details with compliance status
       Returns: Model with {
         compliance_status: "compliant",
         datasets_count: 5,
         all_consented: true,
         pending_opt_outs: 0
       }

PUT    /api/v1/models/{model_id}
       Update model metadata
       Returns: Updated model

POST   /api/v1/models/{model_id}/datasets
       Link dataset to model
       Body: {
         dataset_id: "...",
         usage_type: "pre_training",
         usage_percentage: 0.15
       }
       Returns: Link object with proof

DELETE /api/v1/models/{model_id}/datasets/{dataset_id}
       Unlink dataset from model
       Returns: {success: true, removed_at: "..."}

GET    /api/v1/models/{model_id}/lineage
       Get full dataset lineage
       Returns: {
         model: {...},
         datasets: [
           {dataset: {...}, usage_type: "pre_training", percentage: 0.45, consent_status: "valid"},
           ...
         ],
         total_consented: 5,
         total_pending: 0,
         coverage_percentage: 100
       }
```

### 3.5 EU AI Act Compliance

```
GET    /api/v1/eu-ai-act/status
       Get overall compliance status
       Returns: {
         overall_score: 85,
         models_compliant: 3,
         models_with_issues: 1,
         datasets_consented: 12,
         datasets_pending: 2,
         opt_outs_pending: 1,
         next_template_update: "2026-07-15"
       }

GET    /api/v1/eu-ai-act/template/{model_id}
       Generate Article 53 template
       Returns: {
         template: {
           section1_general_info: {...},
           section2_data_sources: {...},
           section3_copyright: {...}
         },
         gaps: [
           {section: 2, field: "datasets[3].consent", message: "Missing consent"}
         ],
         is_complete: false
       }

POST   /api/v1/eu-ai-act/template/{model_id}/export
       Export template
       Body: {format: "json"} or {format: "pdf"}
       Returns: File download or {url: "..."}

POST   /api/v1/eu-ai-act/template/{model_id}/publish
       Publish template (anchors to blockchain)
       Returns: {
         snapshot_id: "...",
         version: "1.0",
         public_url: "https://app.tracebase.io/template/...",
         proof_url: "https://app.tracebase.io/proof/...",
         blockchain_tx_id: "..."
       }

GET    /api/v1/eu-ai-act/gaps
       Identify all compliance gaps
       Returns: {
         gaps: [
           {
             type: "missing_consent",
             severity: "critical",
             model_id: "...",
             dataset_id: "...",
             description: "Dataset 'ImageNet-2023' has no consent recorded",
             recommended_action: "Record consent or unlink dataset"
           }
         ],
         critical_count: 2,
         warning_count: 3
       }

POST   /api/v1/eu-ai-act/report
       Generate compliance report
       Body: {model_id: "...", date_range: {from: "...", to: "..."}}
       Returns: PDF report with full audit trail
```

### 3.6 Verification (Extended)

```
GET    /api/v1/verify/dataset/{dataset_id}
       Verify dataset compliance (public, no auth)
       Returns: {
         is_valid: true,
         dataset_name: "Common Crawl 2024",
         has_consent: true,
         consent_type: "licensed",
         consent_expires: "2027-01-15",
         affected_by_opt_outs: false,
         proof_hash: "sha256:...",
         blockchain_tx_id: "...",
         verified_at: "2026-02-09T..."
       }

GET    /api/v1/verify/model/{model_id}
       Verify model's training data compliance (public)
       Returns: {
         is_valid: true,
         model_name: "MyGPT v1.0",
         datasets_count: 5,
         all_consented: true,
         consent_coverage: 100,
         pending_opt_outs: 0,
         template_published: true,
         template_url: "https://...",
         proof_url: "https://..."
       }

GET    /api/v1/verify/proof/{proof_hash}
       Verify specific proof on blockchain
       Returns: {
         is_valid: true,
         proof_type: "dataset_consent",
         anchored_at: "2026-02-09T...",
         blockchain_tx_id: "...",
         merkle_root: "...",
         merkle_path: [...],
         explorer_url: "https://explorer.midnight.network/tx/..."
       }
```

---

## 4. Service Architecture

### 4.1 Dataset Service

```python
# /backend/app/services/dataset_service.py

class DatasetService:
    def __init__(self, db: AsyncSession, blockchain: BlockchainService):
        self.db = db
        self.blockchain = blockchain

    async def register_dataset(
        self,
        company_id: UUID,
        data: DatasetCreate
    ) -> Dataset:
        """Register a new dataset with metadata."""
        dataset = Dataset(
            company_id=company_id,
            **data.dict()
        )
        self.db.add(dataset)
        await self.db.commit()
        return dataset

    async def compute_hash(
        self,
        dataset_id: UUID,
        file_path: str = None,
        file_url: str = None
    ) -> str:
        """Compute SHA-256 hash of dataset for integrity verification."""
        if file_path:
            hash_value = await self._hash_local_file(file_path)
        elif file_url:
            hash_value = await self._hash_remote_file(file_url)
        else:
            raise ValueError("Either file_path or file_url required")

        dataset = await self.get_dataset(dataset_id)
        dataset.data_hash = hash_value
        await self.db.commit()
        return hash_value

    async def get_compliance_status(
        self,
        dataset_id: UUID
    ) -> DatasetComplianceStatus:
        """Get comprehensive compliance status for dataset."""
        dataset = await self.get_dataset(dataset_id)

        # Check consent
        consent = await self._get_active_consent(dataset_id)
        has_valid_consent = consent is not None and not consent.is_expired

        # Check opt-outs
        opt_outs = await self._get_affecting_opt_outs(dataset)
        pending_opt_outs = [o for o in opt_outs if not o.acknowledged]

        # Get models using this dataset
        models = await self._get_using_models(dataset_id)

        return DatasetComplianceStatus(
            has_consent=consent is not None,
            consent_valid=has_valid_consent,
            consent_expires=consent.expires_at if consent else None,
            affected_by_opt_outs=len(opt_outs) > 0,
            opt_outs_pending=len(pending_opt_outs),
            used_by_models=[m.model_id for m in models]
        )
```

### 4.2 Opt-Out Service

```python
# /backend/app/services/opt_out_service.py

class OptOutService:
    def __init__(self, db: AsyncSession, webhook_service: WebhookService):
        self.db = db
        self.webhook_service = webhook_service

    async def scan_robots_txt(self, domain: str) -> OptOutScanResult:
        """Scan domain's robots.txt for AI training opt-outs."""
        robots_url = f"https://{domain}/robots.txt"
        content = await self._fetch_url(robots_url)

        # Check for common AI opt-out patterns
        opt_out_patterns = [
            "User-agent: GPTBot",
            "User-agent: ChatGPT-User",
            "User-agent: CCBot",
            "User-agent: Google-Extended",
            "User-agent: anthropic-ai",
            "User-agent: Bytespider",
        ]

        found_opt_outs = []
        for pattern in opt_out_patterns:
            if pattern in content:
                # Check if Disallow follows
                # ... parsing logic
                found_opt_outs.append(pattern)

        return OptOutScanResult(
            domain=domain,
            has_opt_out=len(found_opt_outs) > 0,
            opt_out_type="robots_txt",
            patterns_found=found_opt_outs,
            evidence=content,
            scanned_at=datetime.utcnow()
        )

    async def detect_affected_datasets(
        self,
        opt_out: OptOutRecord
    ) -> List[Dataset]:
        """Find datasets that contain content from opted-out source."""
        # Match by source URL domain
        datasets = await self.db.execute(
            select(Dataset).where(
                Dataset.source_url.contains(opt_out.source_identifier)
            )
        )
        return datasets.scalars().all()

    async def propagate_opt_out(
        self,
        opt_out_id: UUID
    ) -> PropagationResult:
        """Notify affected companies about opt-out."""
        opt_out = await self.get_opt_out(opt_out_id)
        affected_datasets = await self.detect_affected_datasets(opt_out)

        # Get affected models through lineage
        affected_models = set()
        for dataset in affected_datasets:
            links = await self._get_model_links(dataset.dataset_id)
            for link in links:
                affected_models.add(link.model_id)

        # Send webhooks to affected companies
        companies = set(d.company_id for d in affected_datasets)
        for company_id in companies:
            await self.webhook_service.send(
                company_id=company_id,
                event="opt_out.detected",
                payload={
                    "opt_out_id": str(opt_out.opt_out_id),
                    "source": opt_out.source_identifier,
                    "scope": opt_out.opt_out_scope,
                    "affected_datasets": [
                        str(d.dataset_id) for d in affected_datasets
                        if d.company_id == company_id
                    ],
                    "action_required_by": (
                        datetime.utcnow() + timedelta(days=14)
                    ).isoformat()
                }
            )

        return PropagationResult(
            opt_out_id=opt_out_id,
            affected_datasets=len(affected_datasets),
            affected_models=len(affected_models),
            companies_notified=len(companies)
        )
```

### 4.3 Model Lineage Service

```python
# /backend/app/services/model_lineage_service.py

class ModelLineageService:
    def __init__(self, db: AsyncSession, blockchain: BlockchainService):
        self.db = db
        self.blockchain = blockchain

    async def link_dataset(
        self,
        model_id: UUID,
        dataset_id: UUID,
        usage_type: str,
        usage_percentage: float = None
    ) -> ModelDatasetLink:
        """Create lineage link between model and dataset."""
        # Verify both exist
        model = await self.get_model(model_id)
        dataset = await self.get_dataset(dataset_id)

        # Check for existing link
        existing = await self._get_link(model_id, dataset_id)
        if existing and not existing.removed_at:
            raise ValueError("Dataset already linked to model")

        # Create link
        link = ModelDatasetLink(
            model_id=model_id,
            dataset_id=dataset_id,
            company_id=model.company_id,
            usage_type=usage_type,
            usage_percentage=usage_percentage
        )

        # Generate proof hash
        link.proof_hash = self._generate_proof_hash(link)

        self.db.add(link)
        await self.db.commit()

        return link

    async def get_lineage(self, model_id: UUID) -> ModelLineage:
        """Get complete dataset lineage for model."""
        model = await self.get_model(model_id)

        links = await self.db.execute(
            select(ModelDatasetLink)
            .where(ModelDatasetLink.model_id == model_id)
            .where(ModelDatasetLink.removed_at.is_(None))
        )
        links = links.scalars().all()

        # Enrich with dataset and consent info
        datasets_with_status = []
        for link in links:
            dataset = await self.get_dataset(link.dataset_id)
            consent = await self._get_active_consent(link.dataset_id)

            datasets_with_status.append(DatasetLineageItem(
                dataset=dataset,
                usage_type=link.usage_type,
                usage_percentage=link.usage_percentage,
                consent_status="valid" if consent and not consent.is_expired else "missing",
                consent_expires=consent.expires_at if consent else None
            ))

        # Calculate totals
        total_consented = sum(1 for d in datasets_with_status if d.consent_status == "valid")

        return ModelLineage(
            model=model,
            datasets=datasets_with_status,
            total_datasets=len(datasets_with_status),
            total_consented=total_consented,
            coverage_percentage=(total_consented / len(datasets_with_status) * 100) if datasets_with_status else 100
        )

    async def check_compliance(self, model_id: UUID) -> ModelComplianceResult:
        """Check if model's training data is fully compliant."""
        lineage = await self.get_lineage(model_id)

        gaps = []

        # Check each dataset
        for item in lineage.datasets:
            if item.consent_status != "valid":
                gaps.append(ComplianceGap(
                    type="missing_consent",
                    severity="critical",
                    dataset_id=item.dataset.dataset_id,
                    description=f"Dataset '{item.dataset.name}' has no valid consent",
                    recommended_action="Record consent or unlink dataset"
                ))

            # Check opt-outs
            opt_outs = await self._get_pending_opt_outs(item.dataset.dataset_id)
            for opt_out in opt_outs:
                gaps.append(ComplianceGap(
                    type="pending_opt_out",
                    severity="warning",
                    dataset_id=item.dataset.dataset_id,
                    opt_out_id=opt_out.opt_out_id,
                    description=f"Opt-out from '{opt_out.source_identifier}' pending acknowledgment",
                    recommended_action="Acknowledge opt-out within 14 days"
                ))

        return ModelComplianceResult(
            model_id=model_id,
            is_compliant=len([g for g in gaps if g.severity == "critical"]) == 0,
            gaps=gaps,
            coverage_percentage=lineage.coverage_percentage
        )
```

### 4.4 Template Generator Service

```python
# /backend/app/services/template_generator_service.py

class TemplateGeneratorService:
    def __init__(self, db: AsyncSession, lineage_service: ModelLineageService):
        self.db = db
        self.lineage_service = lineage_service

    async def generate_template(self, model_id: UUID) -> Article53Template:
        """Generate complete Article 53 template for model."""
        model = await self.get_model(model_id)
        company = await self.get_company(model.company_id)
        lineage = await self.lineage_service.get_lineage(model_id)

        # Section 1: General Information
        section1 = await self._generate_section1(model, company, lineage)

        # Section 2: Data Sources
        section2 = await self._generate_section2(lineage)

        # Section 3: Copyright Compliance
        section3 = await self._generate_section3(model.company_id, lineage)

        # Identify gaps
        gaps = await self._identify_template_gaps(section1, section2, section3)

        return Article53Template(
            model_id=model_id,
            version=await self._get_next_version(model_id),
            section1_general_info=section1,
            section2_data_sources=section2,
            section3_copyright=section3,
            gaps=gaps,
            is_complete=len(gaps) == 0,
            generated_at=datetime.utcnow()
        )

    async def _generate_section1(
        self,
        model: AIModel,
        company: Company,
        lineage: ModelLineage
    ) -> Section1GeneralInfo:
        """Generate Section 1: General Information."""
        # Aggregate data characteristics from all datasets
        all_languages = set()
        all_geographies = set()
        all_content_types = set()
        size_by_modality = defaultdict(int)

        for item in lineage.datasets:
            all_languages.update(item.dataset.language_coverage or [])
            all_geographies.update(item.dataset.geographic_coverage or [])
            all_content_types.update(item.dataset.content_types or [])
            size_by_modality[item.dataset.modality] += item.dataset.size_bytes or 0

        return Section1GeneralInfo(
            provider_info=ProviderInfo(
                name=company.name,
                contact_email=company.contact_email,
                address=company.address,
                eu_representative=company.eu_representative
            ),
            model_info=ModelInfo(
                name=model.name,
                version=model.version,
                identifier=str(model.model_id),
                release_date=model.release_date,
                knowledge_cutoff=model.knowledge_cutoff
            ),
            modalities=model.modalities,
            training_data_size={
                modality: self._format_size_range(size)
                for modality, size in size_by_modality.items()
            },
            language_coverage=list(all_languages),
            geographic_coverage=list(all_geographies),
            content_types=list(all_content_types)
        )

    async def _generate_section2(
        self,
        lineage: ModelLineage
    ) -> Section2DataSources:
        """Generate Section 2: Data Sources."""
        public_datasets = []
        licensed_datasets = []
        scraped_summary = None
        user_generated_summary = None
        synthetic_summary = None

        for item in lineage.datasets:
            ds = item.dataset

            if ds.source_type == "public_dataset":
                public_datasets.append(PublicDatasetEntry(
                    name=ds.name,
                    description=ds.description,
                    source_url=ds.source_url,
                    size=ds.size_bytes,
                    modality=ds.modality,
                    license=ds.license_type
                ))

            elif ds.source_type == "licensed":
                licensed_datasets.append(LicensedDatasetEntry(
                    provider=ds.third_party_provider,
                    description=ds.description or f"Commercially licensed {ds.modality} dataset",
                    modality=ds.modality,
                    license_type="Commercial"
                ))

            elif ds.source_type == "scraped":
                # Aggregate scraped datasets
                if not scraped_summary:
                    scraped_summary = ScrapedDataSummary(
                        description="Content collected from publicly accessible websites",
                        domains_count=0,
                        main_domains=[]
                    )
                scraped_summary.domains_count += 1
                if ds.source_url:
                    domain = urlparse(ds.source_url).netloc
                    scraped_summary.main_domains.append(domain)

            # Similar for user_generated and synthetic...

        return Section2DataSources(
            public_datasets=public_datasets,
            licensed_datasets=licensed_datasets,
            web_scraped=scraped_summary,
            user_generated=user_generated_summary,
            synthetic=synthetic_summary
        )

    async def _generate_section3(
        self,
        company_id: UUID,
        lineage: ModelLineage
    ) -> Section3Copyright:
        """Generate Section 3: Copyright Compliance."""
        # Get all opt-outs for this company
        opt_outs = await self.db.execute(
            select(OptOutRecord)
            .where(OptOutRecord.company_id == company_id)
            .where(OptOutRecord.status == "active")
        )
        opt_outs = opt_outs.scalars().all()

        # Count acknowledged vs pending
        acknowledged = [o for o in opt_outs if o.acknowledged]
        pending = [o for o in opt_outs if not o.acknowledged]

        return Section3Copyright(
            opt_out_policies=OptOutPolicies(
                robots_txt_respected=True,
                tdm_reservation_honored=True,
                direct_requests_processed=True,
                processing_time_days=14
            ),
            opt_out_mechanisms=[
                OptOutMechanism(
                    mechanism="robots.txt",
                    description="Standard web crawler exclusion protocol",
                    implementation="Crawler respects Disallow and AI-specific user-agents"
                ),
                OptOutMechanism(
                    mechanism="Direct notice",
                    description="Rights holders can submit opt-out requests",
                    contact="optout@company.com"  # From company settings
                )
            ],
            content_moderation=ContentModeration(
                illegal_content_filtering=True,
                csam_filtering="PhotoDNA and custom classifiers",
                pii_filtering="NER-based PII detection and removal"
            ),
            pending_opt_outs=len(pending),
            acknowledged_opt_outs=len(acknowledged)
        )

    async def publish_template(
        self,
        model_id: UUID,
        template: Article53Template
    ) -> TemplateSnapshot:
        """Publish template and anchor to blockchain."""
        # Create snapshot
        snapshot = TemplateSnapshot(
            model_id=model_id,
            company_id=template.company_id,
            version=template.version,
            template_content=template.dict(),
            template_hash=self._hash_template(template),
            status="published",
            published_at=datetime.utcnow()
        )

        # Generate proof hash for blockchain
        snapshot.proof_hash = self._generate_proof_hash(snapshot)

        self.db.add(snapshot)
        await self.db.commit()

        # Public URL
        snapshot.public_url = f"https://app.tracebase.io/template/{snapshot.snapshot_id}"
        await self.db.commit()

        return snapshot

    async def export_pdf(self, template: Article53Template) -> bytes:
        """Export template as PDF."""
        # Use WeasyPrint or similar to generate PDF
        html = await self._render_template_html(template)
        pdf = HTML(string=html).write_pdf()
        return pdf
```

---

## 5. Blockchain Integration

### 5.1 What Gets Anchored

| Event Type | Hash Components | Article 53 Value |
|------------|-----------------|------------------|
| Dataset Registration | dataset_id + name + source_url + data_hash + timestamp | Proves dataset provenance |
| Dataset Consent | dataset_id + consent_type + legal_basis + scope + timestamp | Evidence of lawful acquisition |
| Opt-Out Acknowledgment | opt_out_id + source + action + evidence_hash + timestamp | Copyright compliance proof |
| Model-Dataset Link | model_id + dataset_id + usage_type + timestamp | Training data lineage |
| Template Publication | model_id + template_version + template_hash + timestamp | Regulatory compliance evidence |

### 5.2 Extended Batch Anchoring Job

```python
# /backend/app/jobs/batch_anchoring_job.py

async def batch_anchor_all_events():
    """Anchor all pending events to blockchain every 15 minutes."""

    # Collect all pending proofs
    pending_proofs = []

    # 1. Existing consent records
    consent_proofs = await get_pending_consent_proofs()
    pending_proofs.extend(consent_proofs)

    # 2. NEW: Dataset consents
    dataset_consent_proofs = await get_pending_dataset_consent_proofs()
    pending_proofs.extend(dataset_consent_proofs)

    # 3. NEW: Model-dataset links
    lineage_proofs = await get_pending_lineage_proofs()
    pending_proofs.extend(lineage_proofs)

    # 4. NEW: Opt-out acknowledgments
    opt_out_proofs = await get_pending_opt_out_proofs()
    pending_proofs.extend(opt_out_proofs)

    # 5. NEW: Template snapshots
    template_proofs = await get_pending_template_proofs()
    pending_proofs.extend(template_proofs)

    if not pending_proofs:
        return

    # Build Merkle tree
    merkle_tree = MerkleTree([p.proof_hash for p in pending_proofs])
    merkle_root = merkle_tree.get_root()

    # Anchor to Midnight
    tx_id = await blockchain.anchor_batch(merkle_root)

    # Store Merkle proofs for each record
    for i, proof in enumerate(pending_proofs):
        merkle_path = merkle_tree.get_proof(i)
        await update_proof_with_anchor(
            proof=proof,
            blockchain_tx_id=tx_id,
            merkle_root=merkle_root,
            merkle_path=merkle_path,
            anchored_at=datetime.utcnow()
        )

    logger.info(f"Anchored {len(pending_proofs)} proofs in tx {tx_id}")
```

---

## 6. Python SDK

```python
# tracebase-sdk/tracebase/__init__.py

from tracebase.client import Tracebase
from tracebase.models import Dataset, Model, Consent, OptOut, Template

__all__ = ["Tracebase", "Dataset", "Model", "Consent", "OptOut", "Template"]
```

```python
# tracebase-sdk/tracebase/client.py

class Tracebase:
    def __init__(
        self,
        api_key: str,
        environment: str = "production",
        base_url: str = None
    ):
        self.api_key = api_key
        self.environment = environment
        self.base_url = base_url or "https://api.tracebase.io/v1"

        # Initialize sub-clients
        self.datasets = DatasetClient(self)
        self.models = ModelClient(self)
        self.opt_outs = OptOutClient(self)
        self.verify = VerifyClient(self)
        self.webhooks = WebhookClient(self)

    async def _request(
        self,
        method: str,
        path: str,
        **kwargs
    ) -> dict:
        """Make authenticated API request."""
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        async with aiohttp.ClientSession() as session:
            async with session.request(
                method,
                f"{self.base_url}{path}",
                headers=headers,
                **kwargs
            ) as response:
                response.raise_for_status()
                return await response.json()


class DatasetClient:
    def __init__(self, client: Tracebase):
        self.client = client

    async def register(
        self,
        name: str,
        source_type: str,
        modality: str,
        **kwargs
    ) -> Dataset:
        """Register a new dataset."""
        data = {
            "name": name,
            "source_type": source_type,
            "modality": modality,
            **kwargs
        }
        response = await self.client._request("POST", "/datasets", json=data)
        return Dataset(**response)

    async def get(self, dataset_id: str) -> Dataset:
        """Get dataset by ID."""
        response = await self.client._request("GET", f"/datasets/{dataset_id}")
        return Dataset(**response)

    async def list(
        self,
        page: int = 1,
        limit: int = 20,
        **filters
    ) -> List[Dataset]:
        """List datasets with optional filters."""
        params = {"page": page, "limit": limit, **filters}
        response = await self.client._request("GET", "/datasets", params=params)
        return [Dataset(**d) for d in response["datasets"]]

    async def record_consent(
        self,
        dataset_id: str,
        consent_type: str,
        legal_basis: str,
        scope: List[str],
        evidence: dict = None,
        expires_at: str = None
    ) -> Consent:
        """Record consent for dataset."""
        data = {
            "source_type": consent_type,
            "legal_basis": legal_basis,
            "consent_scope": scope,
            "evidence": evidence or {},
            "expires_at": expires_at
        }
        response = await self.client._request(
            "POST",
            f"/datasets/{dataset_id}/consent",
            json=data
        )
        return Consent(**response)

    async def verify(self, dataset_id: str) -> VerificationResult:
        """Verify dataset compliance."""
        response = await self.client._request(
            "GET",
            f"/datasets/{dataset_id}/consent/verify"
        )
        return VerificationResult(**response)


class ModelClient:
    def __init__(self, client: Tracebase):
        self.client = client

    async def register(
        self,
        name: str,
        version: str,
        modalities: List[str],
        **kwargs
    ) -> Model:
        """Register an AI model."""
        data = {
            "name": name,
            "version": version,
            "modalities": modalities,
            **kwargs
        }
        response = await self.client._request("POST", "/models", json=data)
        return Model(**response)

    async def link_dataset(
        self,
        model_id: str,
        dataset_id: str,
        usage_type: str,
        usage_percentage: float = None
    ) -> ModelDatasetLink:
        """Link dataset to model (create lineage)."""
        data = {
            "dataset_id": dataset_id,
            "usage_type": usage_type,
            "usage_percentage": usage_percentage
        }
        response = await self.client._request(
            "POST",
            f"/models/{model_id}/datasets",
            json=data
        )
        return ModelDatasetLink(**response)

    async def get_lineage(self, model_id: str) -> ModelLineage:
        """Get full dataset lineage for model."""
        response = await self.client._request(
            "GET",
            f"/models/{model_id}/lineage"
        )
        return ModelLineage(**response)

    async def check_compliance(self, model_id: str) -> ComplianceResult:
        """Check if model's training data is compliant."""
        response = await self.client._request(
            "GET",
            f"/models/{model_id}"
        )
        return ComplianceResult(
            is_compliant=response["compliance_status"] == "compliant",
            gaps=response.get("gaps", []),
            coverage=response.get("coverage_percentage", 0)
        )

    async def generate_template(self, model_id: str) -> Template:
        """Generate Article 53 template."""
        response = await self.client._request(
            "GET",
            f"/eu-ai-act/template/{model_id}"
        )
        return Template(**response)

    async def publish_template(self, model_id: str) -> PublishedTemplate:
        """Publish template (anchor to blockchain)."""
        response = await self.client._request(
            "POST",
            f"/eu-ai-act/template/{model_id}/publish"
        )
        return PublishedTemplate(**response)
```

---

## 7. Implementation Roadmap

| Phase | Duration | Deliverables |
|-------|----------|--------------|
| **Phase 1: Foundation** | Weeks 1-4 | Database models, CRUD APIs for datasets/models/lineage |
| **Phase 2: Blockchain** | Weeks 5-6 | Extended batch anchoring, verification APIs |
| **Phase 3: Opt-Outs** | Weeks 7-8 | Opt-out service, scanning, webhooks |
| **Phase 4: Template** | Weeks 9-10 | Template generator, JSON/PDF export, publishing |
| **Phase 5: Dashboard** | Weeks 11-12 | Compliance dashboard, gap analysis, visualizations |
| **Phase 6: SDK** | Weeks 13-14 | Python SDK, CLI, integrations |
| **Phase 7: Launch** | Weeks 15-16 | Testing, security, documentation, launch |

---

## 8. Competitive Advantages

| Advantage | Competitors | Tracebase |
|-----------|-------------|-----------|
| Consent verification | Self-attestation | Cryptographic proof |
| Audit trail | Database records | Blockchain-anchored |
| Opt-out handling | Manual tracking | Automated detection + propagation |
| Template generation | Manual filling | One-click auto-generation |
| Data lineage | MLOps (experiments) | Legal compliance focus |

---

## 9. Pricing

| Tier | Price | Target | Features |
|------|-------|--------|----------|
| **Data Provider** | $99-299/mo | Dataset sellers | Dataset registry, consent, verification badge |
| **AI Company** | $499-999/mo | Model trainers | + Models, lineage, template generator |
| **Enterprise** | $2,000-5,000/mo | High-risk AI | + Unlimited, SLA, dedicated support |

---

*Document created: February 2026*
*Based on EU AI Act Article 53 requirements and Tracebase infrastructure analysis*
