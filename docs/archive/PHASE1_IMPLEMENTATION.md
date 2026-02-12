# Phase 1 Implementation Plan: Compliance Suite

## Overview

This document provides the detailed technical implementation plan for Phase 1 of the Tracebase Compliance Suite strategy.

**Phase 1A:** Privacy Policy Generator (Weeks 1-2)
**Phase 1B:** Cookie Consent MVP (Weeks 3-4)

---

## Existing Assets Summary

Before building, here's what already exists that we'll leverage:

| Component | Location | Completeness |
|-----------|----------|--------------|
| Policy Schema | `/backend/app/schemas/policy.py` | 100% |
| Regulation Validator | `/backend/app/services/regulation_validator.py` | 100% |
| Consent Modal UI | `/sdk/src/modal.ts` | 95% |
| Geolocation Detection | `/sdk/src/geolocation.ts` | 100% |
| Consent Storage API | `/backend/app/api/v1/endpoints/consent.py` | 100% |
| Multi-regulation Support | Throughout | 100% |

---

## Phase 1A: Privacy Policy Generator

### Week 1: Backend

#### Day 1-2: Policy Generator Service

**Create:** `/backend/app/services/policy_generator.py`

```python
"""
Privacy Policy Generator Service

Generates regulation-compliant privacy policy documents from structured data.
Supports GDPR, CCPA, LGPD, and PIPEDA with automatic template selection.
"""

import hashlib
from typing import Dict, Any, Literal, Optional
from datetime import datetime, timezone
from jinja2 import Environment, FileSystemLoader, select_autoescape
from app.schemas.policy import RegulationType, PolicyResponse
from app.services.regulation_validator import RegulationValidator
import logging

logger = logging.getLogger(__name__)

class PolicyGeneratorService:
    """Generates privacy policy documents from policy schemas."""

    def __init__(self, template_dir: str = "app/services/templates"):
        self.env = Environment(
            loader=FileSystemLoader(template_dir),
            autoescape=select_autoescape(['html', 'xml'])
        )
        self.validator = RegulationValidator()

    async def generate_policy_document(
        self,
        policy: PolicyResponse,
        company_info: Dict[str, Any],
        format: Literal['html', 'markdown', 'pdf'] = 'html'
    ) -> Dict[str, Any]:
        """
        Generate a complete privacy policy document.

        Args:
            policy: The policy schema with regulation metadata
            company_info: Company name, address, contact info
            format: Output format (html, markdown, pdf)

        Returns:
            {
                "content": str,
                "format": str,
                "regulation_type": str,
                "generated_at": datetime,
                "content_hash": str
            }
        """
        # Select template based on regulation
        template_name = self._get_template_name(policy.regulation_type, format)
        template = self.env.get_template(template_name)

        # Build context for template
        context = self._build_template_context(policy, company_info)

        # Render template
        content = template.render(**context)

        # Generate content hash for verification
        content_hash = hashlib.sha256(content.encode()).hexdigest()

        return {
            "content": content,
            "format": format,
            "regulation_type": policy.regulation_type.value,
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "content_hash": content_hash,
            "sections": self._extract_sections(policy.regulation_type)
        }

    def _get_template_name(
        self,
        regulation: RegulationType,
        format: str
    ) -> str:
        """Get template filename for regulation and format."""
        regulation_templates = {
            RegulationType.GDPR: "gdpr_policy",
            RegulationType.CCPA: "ccpa_policy",
            RegulationType.CPRA: "ccpa_policy",  # CPRA uses CCPA base
            RegulationType.LGPD: "lgpd_policy",
            RegulationType.PIPEDA: "pipeda_policy",
            RegulationType.UNSPECIFIED: "base_policy"
        }
        base_name = regulation_templates.get(regulation, "base_policy")
        return f"{base_name}.{format}.jinja2"

    def _build_template_context(
        self,
        policy: PolicyResponse,
        company_info: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Build context dict for template rendering."""
        context = {
            # Company info
            "company_name": company_info.get("name", "Company"),
            "company_address": company_info.get("address", ""),
            "company_email": company_info.get("email", ""),
            "company_website": company_info.get("website", ""),

            # Policy basics
            "policy_name": policy.name,
            "policy_description": policy.description,
            "effective_date": datetime.now(timezone.utc).strftime("%B %d, %Y"),
            "last_updated": datetime.now(timezone.utc).strftime("%B %d, %Y"),

            # Data handling
            "purposes": policy.available_purposes or [],
            "data_types": policy.available_data_types or [],
            "retention_periods": policy.retention_periods or {},

            # Contact
            "privacy_contact": policy.privacy_contact,

            # Regulation-specific
            "regulation_type": policy.regulation_type.value,
            "jurisdictions": policy.jurisdictions or [],
            "legal_basis": policy.legal_basis,
        }

        # Add regulation-specific metadata
        if policy.regulation_type == RegulationType.GDPR and policy.gdpr_metadata:
            context.update({
                "dpo_contact": policy.gdpr_metadata.dpo_contact,
                "legal_basis_details": policy.gdpr_metadata.legal_basis,
                "automated_decision_making": policy.gdpr_metadata.automated_decision_making,
                "international_transfers": policy.gdpr_metadata.international_transfers,
                "third_country_safeguards": policy.gdpr_metadata.third_country_safeguards,
            })

        elif policy.regulation_type in [RegulationType.CCPA, RegulationType.CPRA] and policy.ccpa_metadata:
            context.update({
                "do_not_sell_link": policy.ccpa_metadata.do_not_sell_link,
                "opt_out_link": policy.ccpa_metadata.opt_out_link,
                "data_sale_disclosure": policy.ccpa_metadata.data_sale_disclosure,
                "financial_incentive_disclosure": policy.ccpa_metadata.financial_incentive_disclosure,
                "third_party_categories": policy.ccpa_metadata.third_party_categories,
            })

        elif policy.regulation_type == RegulationType.LGPD and policy.lgpd_metadata:
            context.update({
                "dpo_contact": policy.lgpd_metadata.dpo_contact,
                "legal_basis_details": policy.lgpd_metadata.legal_basis,
                "security_measures": policy.lgpd_metadata.security_measures,
                "international_transfer_safeguards": policy.lgpd_metadata.international_transfer_safeguards,
            })

        elif policy.regulation_type == RegulationType.PIPEDA and policy.pipeda_metadata:
            context.update({
                "consent_type": policy.pipeda_metadata.consent_type,
                "purpose_limitation": policy.pipeda_metadata.purpose_limitation,
                "safeguards": policy.pipeda_metadata.safeguards,
                "openness_statement": policy.pipeda_metadata.openness_statement,
            })

        return context

    def _extract_sections(self, regulation: RegulationType) -> list:
        """Get list of sections included in policy based on regulation."""
        common_sections = [
            "introduction",
            "data_collection",
            "data_use",
            "data_sharing",
            "data_retention",
            "user_rights",
            "contact_information",
        ]

        regulation_sections = {
            RegulationType.GDPR: [
                "legal_basis",
                "dpo_information",
                "international_transfers",
                "automated_decision_making",
                "right_to_lodge_complaint",
            ],
            RegulationType.CCPA: [
                "categories_of_information",
                "do_not_sell",
                "right_to_know",
                "right_to_delete",
                "non_discrimination",
            ],
            RegulationType.LGPD: [
                "legal_basis",
                "dpo_information",
                "international_transfers",
                "security_measures",
            ],
            RegulationType.PIPEDA: [
                "consent_type",
                "purpose_limitation",
                "safeguards",
            ],
        }

        return common_sections + regulation_sections.get(regulation, [])

    def get_required_fields(self, regulation: RegulationType) -> Dict[str, Any]:
        """Get required fields for a regulation type with help text."""
        requirements = {
            RegulationType.GDPR: {
                "required": [
                    "privacy_contact",
                    "dpo_contact",
                    "legal_basis",
                    "purposes",
                    "data_types",
                    "retention_periods",
                ],
                "optional": [
                    "automated_decision_making",
                    "international_transfers",
                ],
                "help_text": {
                    "dpo_contact": "Data Protection Officer email (required for organizations processing data at scale)",
                    "legal_basis": "Legal basis for processing (consent, contract, legitimate interest, etc.)",
                }
            },
            RegulationType.CCPA: {
                "required": [
                    "privacy_contact",
                    "purposes",
                    "data_types",
                    "do_not_sell_link",
                ],
                "optional": [
                    "opt_out_link",
                    "financial_incentive_disclosure",
                ],
                "help_text": {
                    "do_not_sell_link": "Link to your 'Do Not Sell My Personal Information' page",
                }
            },
            # Add LGPD, PIPEDA...
        }
        return requirements.get(regulation, {"required": [], "optional": [], "help_text": {}})
```

#### Day 3-4: Policy Templates

**Create:** `/backend/app/services/templates/gdpr_policy.html.jinja2`

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Privacy Policy - {{ company_name }}</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; max-width: 800px; margin: 0 auto; padding: 20px; }
        h1 { color: #1a1a2e; }
        h2 { color: #16213e; border-bottom: 1px solid #e0e0e0; padding-bottom: 10px; }
        .effective-date { color: #666; font-size: 0.9em; }
        .section { margin-bottom: 30px; }
        .contact-info { background: #f5f5f5; padding: 15px; border-radius: 8px; }
        ul { padding-left: 20px; }
    </style>
</head>
<body>
    <h1>Privacy Policy</h1>
    <p class="effective-date">Effective Date: {{ effective_date }} | Last Updated: {{ last_updated }}</p>

    <div class="section" id="introduction">
        <h2>1. Introduction</h2>
        <p>{{ company_name }} ("we", "our", or "us") respects your privacy and is committed to protecting your personal data. This privacy policy explains how we collect, use, and protect your information in compliance with the General Data Protection Regulation (GDPR).</p>
    </div>

    <div class="section" id="data-controller">
        <h2>2. Data Controller</h2>
        <p>The data controller responsible for your personal data is:</p>
        <div class="contact-info">
            <strong>{{ company_name }}</strong><br>
            {% if company_address %}{{ company_address }}<br>{% endif %}
            Email: {{ privacy_contact }}
        </div>
        {% if dpo_contact %}
        <p><strong>Data Protection Officer:</strong> {{ dpo_contact }}</p>
        {% endif %}
    </div>

    <div class="section" id="data-collection">
        <h2>3. Data We Collect</h2>
        <p>We collect the following types of personal data:</p>
        <ul>
            {% for data_type in data_types %}
            <li>{{ data_type | replace('_', ' ') | title }}</li>
            {% endfor %}
        </ul>
    </div>

    <div class="section" id="purposes">
        <h2>4. How We Use Your Data</h2>
        <p>We use your personal data for the following purposes:</p>
        <ul>
            {% for purpose in purposes %}
            <li>{{ purpose | replace('_', ' ') | title }}</li>
            {% endfor %}
        </ul>
    </div>

    <div class="section" id="legal-basis">
        <h2>5. Legal Basis for Processing</h2>
        <p>We process your personal data based on the following legal grounds:</p>
        <p><strong>{{ legal_basis | default('Consent') }}</strong></p>
        {% if legal_basis_details %}
        <p>{{ legal_basis_details }}</p>
        {% endif %}
    </div>

    <div class="section" id="retention">
        <h2>6. Data Retention</h2>
        <p>We retain your personal data for the following periods:</p>
        <ul>
            {% for purpose, period in retention_periods.items() %}
            <li><strong>{{ purpose | replace('_', ' ') | title }}:</strong> {{ period }}</li>
            {% endfor %}
        </ul>
    </div>

    <div class="section" id="your-rights">
        <h2>7. Your Rights Under GDPR</h2>
        <p>You have the following rights regarding your personal data:</p>
        <ul>
            <li><strong>Right of Access:</strong> Request a copy of your personal data</li>
            <li><strong>Right to Rectification:</strong> Request correction of inaccurate data</li>
            <li><strong>Right to Erasure:</strong> Request deletion of your data ("right to be forgotten")</li>
            <li><strong>Right to Restriction:</strong> Request limited processing of your data</li>
            <li><strong>Right to Data Portability:</strong> Receive your data in a portable format</li>
            <li><strong>Right to Object:</strong> Object to processing based on legitimate interests</li>
            <li><strong>Right to Withdraw Consent:</strong> Withdraw consent at any time</li>
        </ul>
        <p>To exercise any of these rights, contact us at: <strong>{{ privacy_contact }}</strong></p>
    </div>

    {% if international_transfers %}
    <div class="section" id="international-transfers">
        <h2>8. International Data Transfers</h2>
        <p>We may transfer your data outside the European Economic Area (EEA). When we do, we ensure appropriate safeguards are in place:</p>
        <p>{{ third_country_safeguards | default('Standard Contractual Clauses (SCCs)') }}</p>
    </div>
    {% endif %}

    {% if automated_decision_making %}
    <div class="section" id="automated-decisions">
        <h2>9. Automated Decision-Making</h2>
        <p>{{ automated_decision_making }}</p>
    </div>
    {% endif %}

    <div class="section" id="complaints">
        <h2>10. Right to Lodge a Complaint</h2>
        <p>If you believe we have not handled your personal data properly, you have the right to lodge a complaint with your local data protection authority.</p>
    </div>

    <div class="section" id="contact">
        <h2>11. Contact Us</h2>
        <div class="contact-info">
            <p>For any questions about this privacy policy or our data practices, contact us at:</p>
            <p>Email: <a href="mailto:{{ privacy_contact }}">{{ privacy_contact }}</a></p>
            {% if dpo_contact %}
            <p>Data Protection Officer: <a href="mailto:{{ dpo_contact }}">{{ dpo_contact }}</a></p>
            {% endif %}
        </div>
    </div>

    <footer style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e0e0e0; font-size: 0.85em; color: #666;">
        <p>Policy ID: {{ policy_id | default('N/A') }}</p>
        <p>Generated by Tracebase Compliance Suite</p>
    </footer>
</body>
</html>
```

**Create:** `/backend/app/services/templates/ccpa_policy.html.jinja2`

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Privacy Policy - {{ company_name }}</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; max-width: 800px; margin: 0 auto; padding: 20px; }
        h1 { color: #1a1a2e; }
        h2 { color: #16213e; border-bottom: 1px solid #e0e0e0; padding-bottom: 10px; }
        .effective-date { color: #666; font-size: 0.9em; }
        .section { margin-bottom: 30px; }
        .highlight-box { background: #fff3cd; padding: 15px; border-radius: 8px; border-left: 4px solid #ffc107; margin: 20px 0; }
        .contact-info { background: #f5f5f5; padding: 15px; border-radius: 8px; }
        .rights-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        .rights-table th, .rights-table td { border: 1px solid #ddd; padding: 12px; text-align: left; }
        .rights-table th { background: #f5f5f5; }
    </style>
</head>
<body>
    <h1>Privacy Policy</h1>
    <p class="effective-date">Effective Date: {{ effective_date }} | Last Updated: {{ last_updated }}</p>

    <div class="highlight-box">
        <strong>California Residents:</strong> This policy includes disclosures required by the California Consumer Privacy Act (CCPA) and California Privacy Rights Act (CPRA).
    </div>

    <div class="section" id="introduction">
        <h2>1. Introduction</h2>
        <p>{{ company_name }} ("we", "our", or "us") values your privacy. This policy describes how we collect, use, and share personal information of California residents in accordance with the California Consumer Privacy Act (CCPA) and California Privacy Rights Act (CPRA).</p>
    </div>

    <div class="section" id="categories">
        <h2>2. Categories of Personal Information We Collect</h2>
        <p>In the past 12 months, we have collected the following categories of personal information:</p>
        <ul>
            {% for data_type in data_types %}
            <li>{{ data_type | replace('_', ' ') | title }}</li>
            {% endfor %}
        </ul>
    </div>

    <div class="section" id="purposes">
        <h2>3. How We Use Your Information</h2>
        <p>We use the personal information we collect for the following purposes:</p>
        <ul>
            {% for purpose in purposes %}
            <li>{{ purpose | replace('_', ' ') | title }}</li>
            {% endfor %}
        </ul>
    </div>

    {% if data_sale_disclosure %}
    <div class="section" id="sale-disclosure">
        <h2>4. Sale or Sharing of Personal Information</h2>
        <p>{{ data_sale_disclosure }}</p>
        {% if third_party_categories %}
        <p><strong>Categories of third parties:</strong></p>
        <ul>
            {% for category in third_party_categories %}
            <li>{{ category }}</li>
            {% endfor %}
        </ul>
        {% endif %}
    </div>
    {% endif %}

    <div class="section" id="your-rights">
        <h2>5. Your California Privacy Rights</h2>
        <p>As a California resident, you have the following rights:</p>
        <table class="rights-table">
            <tr>
                <th>Right</th>
                <th>Description</th>
            </tr>
            <tr>
                <td><strong>Right to Know</strong></td>
                <td>Request disclosure of personal information collected, used, and shared</td>
            </tr>
            <tr>
                <td><strong>Right to Delete</strong></td>
                <td>Request deletion of your personal information</td>
            </tr>
            <tr>
                <td><strong>Right to Correct</strong></td>
                <td>Request correction of inaccurate personal information</td>
            </tr>
            <tr>
                <td><strong>Right to Opt-Out</strong></td>
                <td>Opt-out of the sale or sharing of your personal information</td>
            </tr>
            <tr>
                <td><strong>Right to Limit Use</strong></td>
                <td>Limit use of sensitive personal information</td>
            </tr>
            <tr>
                <td><strong>Right to Non-Discrimination</strong></td>
                <td>Not be discriminated against for exercising your rights</td>
            </tr>
        </table>
    </div>

    <div class="section" id="do-not-sell">
        <h2>6. Do Not Sell or Share My Personal Information</h2>
        <div class="highlight-box">
            <p>To opt-out of the sale or sharing of your personal information, please visit:</p>
            <p><a href="{{ do_not_sell_link }}"><strong>{{ do_not_sell_link }}</strong></a></p>
            {% if opt_out_link %}
            <p>Or use our opt-out mechanism: <a href="{{ opt_out_link }}">{{ opt_out_link }}</a></p>
            {% endif %}
        </div>
    </div>

    <div class="section" id="exercising-rights">
        <h2>7. How to Exercise Your Rights</h2>
        <p>To exercise any of the rights described above, you may:</p>
        <ul>
            <li>Email us at: <a href="mailto:{{ privacy_contact }}">{{ privacy_contact }}</a></li>
            <li>Visit our privacy portal: {{ opt_out_link | default('[Privacy Portal URL]') }}</li>
        </ul>
        <p>We will verify your identity before processing your request. We will respond to your request within 45 days.</p>
    </div>

    {% if financial_incentive_disclosure %}
    <div class="section" id="financial-incentives">
        <h2>8. Financial Incentives</h2>
        <p>{{ financial_incentive_disclosure }}</p>
    </div>
    {% endif %}

    <div class="section" id="contact">
        <h2>9. Contact Us</h2>
        <div class="contact-info">
            <p>For questions about this privacy policy or to exercise your rights, contact us at:</p>
            <p>Email: <a href="mailto:{{ privacy_contact }}">{{ privacy_contact }}</a></p>
            {% if company_address %}
            <p>Address: {{ company_address }}</p>
            {% endif %}
        </div>
    </div>

    <footer style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e0e0e0; font-size: 0.85em; color: #666;">
        <p>Policy ID: {{ policy_id | default('N/A') }}</p>
        <p>Generated by Tracebase Compliance Suite</p>
    </footer>
</body>
</html>
```

#### Day 5: Policy Generator API Endpoint

**Create:** `/backend/app/api/v1/endpoints/policy_generator.py`

```python
"""
Policy Generator API Endpoints

Provides endpoints for generating privacy policy documents from policy schemas.
"""

from fastapi import APIRouter, Depends, HTTPException, status, Response
from typing import Literal, Optional
from uuid import UUID
from app.services.policy_generator import PolicyGeneratorService
from app.core.security import get_api_key, get_secret_key
from app.schemas.policy import RegulationType
from pydantic import BaseModel
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

# Initialize service
policy_generator = PolicyGeneratorService()


class CompanyInfo(BaseModel):
    name: str
    address: Optional[str] = None
    email: Optional[str] = None
    website: Optional[str] = None


class GenerateDocumentRequest(BaseModel):
    company_info: CompanyInfo
    format: Literal['html', 'markdown', 'pdf'] = 'html'


@router.post("/policies/{policy_id}/generate")
async def generate_policy_document(
    policy_id: UUID,
    request: GenerateDocumentRequest,
    api_key_data: dict = Depends(get_secret_key)
):
    """
    Generate a privacy policy document from a policy schema.

    Returns the document in the specified format (html, markdown, or pdf).
    """
    try:
        # Get policy from storage (mock or real)
        # This would use the existing policy service
        from app.api.v1.endpoints.policies import get_policy_by_id
        policy = await get_policy_by_id(policy_id, api_key_data)

        if not policy:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Policy {policy_id} not found"
            )

        # Generate document
        result = await policy_generator.generate_policy_document(
            policy=policy,
            company_info=request.company_info.model_dump(),
            format=request.format
        )

        # Return appropriate content type
        if request.format == 'html':
            return Response(
                content=result["content"],
                media_type="text/html"
            )
        elif request.format == 'markdown':
            return Response(
                content=result["content"],
                media_type="text/markdown"
            )
        elif request.format == 'pdf':
            return Response(
                content=result["content"],
                media_type="application/pdf"
            )

        return result

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to generate policy document: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate document: {str(e)}"
        )


@router.get("/policies/requirements/{regulation_type}")
async def get_regulation_requirements(
    regulation_type: RegulationType
):
    """
    Get required and optional fields for a regulation type.

    Useful for building policy generator forms.
    """
    try:
        requirements = policy_generator.get_required_fields(regulation_type)
        return {
            "regulation_type": regulation_type.value,
            **requirements
        }
    except Exception as e:
        logger.error(f"Failed to get requirements: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.get("/policies/templates")
async def list_available_templates():
    """
    List available policy templates by regulation type.
    """
    return {
        "templates": [
            {
                "regulation": "GDPR",
                "name": "EU General Data Protection Regulation",
                "sections": policy_generator._extract_sections(RegulationType.GDPR)
            },
            {
                "regulation": "CCPA",
                "name": "California Consumer Privacy Act",
                "sections": policy_generator._extract_sections(RegulationType.CCPA)
            },
            {
                "regulation": "LGPD",
                "name": "Brazil Lei Geral de Proteção de Dados",
                "sections": policy_generator._extract_sections(RegulationType.LGPD)
            },
            {
                "regulation": "PIPEDA",
                "name": "Canada Personal Information Protection",
                "sections": policy_generator._extract_sections(RegulationType.PIPEDA)
            }
        ]
    }
```

---

### Week 2: Frontend

#### Day 1-2: Policy Generator Page

**Create:** `/frontend/src/pages/PolicyGenerator.tsx`

```tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

type RegulationType = 'GDPR' | 'CCPA' | 'LGPD' | 'PIPEDA';
type Step = 'regulation' | 'company' | 'data' | 'review';

interface PolicyFormData {
  regulation_type: RegulationType;
  company_name: string;
  company_email: string;
  company_address: string;
  company_website: string;
  privacy_contact: string;
  dpo_contact?: string;
  purposes: string[];
  data_types: string[];
  retention_periods: Record<string, string>;
  do_not_sell_link?: string;
}

const PURPOSES = [
  { id: 'service_delivery', label: 'Service Delivery' },
  { id: 'analytics', label: 'Analytics & Improvement' },
  { id: 'marketing', label: 'Marketing Communications' },
  { id: 'personalization', label: 'Personalization' },
  { id: 'ml_training', label: 'Machine Learning Training' },
];

const DATA_TYPES = [
  { id: 'contact_info', label: 'Contact Information (name, email)' },
  { id: 'usage_data', label: 'Usage Data (pages visited, clicks)' },
  { id: 'device_info', label: 'Device Information (browser, OS)' },
  { id: 'location_data', label: 'Location Data' },
  { id: 'payment_info', label: 'Payment Information' },
];

export default function PolicyGenerator() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('regulation');
  const [formData, setFormData] = useState<PolicyFormData>({
    regulation_type: 'GDPR',
    company_name: '',
    company_email: '',
    company_address: '',
    company_website: '',
    privacy_contact: '',
    purposes: [],
    data_types: [],
    retention_periods: {},
  });
  const [generatedPolicy, setGeneratedPolicy] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const steps: Step[] = ['regulation', 'company', 'data', 'review'];
  const currentStepIndex = steps.indexOf(step);

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setStep(steps[currentStepIndex + 1]);
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setStep(steps[currentStepIndex - 1]);
    }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/v1/policies/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('api_key')}`,
        },
        body: JSON.stringify({
          ...formData,
          format: 'html',
        }),
      });

      if (response.ok) {
        const html = await response.text();
        setGeneratedPolicy(html);
      }
    } catch (error) {
      console.error('Failed to generate policy:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const renderStepContent = () => {
    switch (step) {
      case 'regulation':
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold">Select Your Regulation</h2>
            <p className="text-gray-400">Choose the privacy regulation that applies to your business.</p>

            <div className="grid grid-cols-2 gap-4">
              {(['GDPR', 'CCPA', 'LGPD', 'PIPEDA'] as RegulationType[]).map((reg) => (
                <button
                  key={reg}
                  onClick={() => setFormData({ ...formData, regulation_type: reg })}
                  className={`p-4 rounded-lg border-2 text-left transition-all ${
                    formData.regulation_type === reg
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-gray-700 hover:border-gray-600'
                  }`}
                >
                  <div className="font-semibold">{reg}</div>
                  <div className="text-sm text-gray-400">
                    {reg === 'GDPR' && 'European Union'}
                    {reg === 'CCPA' && 'California, USA'}
                    {reg === 'LGPD' && 'Brazil'}
                    {reg === 'PIPEDA' && 'Canada'}
                  </div>
                </button>
              ))}
            </div>
          </div>
        );

      case 'company':
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold">Company Information</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Company Name *</label>
                <input
                  type="text"
                  value={formData.company_name}
                  onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg"
                  placeholder="Acme Inc."
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Privacy Contact Email *</label>
                <input
                  type="email"
                  value={formData.privacy_contact}
                  onChange={(e) => setFormData({ ...formData, privacy_contact: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg"
                  placeholder="privacy@company.com"
                />
              </div>

              {formData.regulation_type === 'GDPR' && (
                <div>
                  <label className="block text-sm font-medium mb-1">DPO Contact Email</label>
                  <input
                    type="email"
                    value={formData.dpo_contact || ''}
                    onChange={(e) => setFormData({ ...formData, dpo_contact: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg"
                    placeholder="dpo@company.com"
                  />
                </div>
              )}

              {formData.regulation_type === 'CCPA' && (
                <div>
                  <label className="block text-sm font-medium mb-1">Do Not Sell Link *</label>
                  <input
                    type="url"
                    value={formData.do_not_sell_link || ''}
                    onChange={(e) => setFormData({ ...formData, do_not_sell_link: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg"
                    placeholder="https://yoursite.com/do-not-sell"
                  />
                </div>
              )}
            </div>
          </div>
        );

      case 'data':
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold">Data Collection</h2>

            <div>
              <label className="block text-sm font-medium mb-3">What data do you collect?</label>
              <div className="space-y-2">
                {DATA_TYPES.map((type) => (
                  <label key={type.id} className="flex items-center space-x-3 p-3 bg-gray-800 rounded-lg cursor-pointer hover:bg-gray-750">
                    <input
                      type="checkbox"
                      checked={formData.data_types.includes(type.id)}
                      onChange={(e) => {
                        const newTypes = e.target.checked
                          ? [...formData.data_types, type.id]
                          : formData.data_types.filter((t) => t !== type.id);
                        setFormData({ ...formData, data_types: newTypes });
                      }}
                      className="w-4 h-4"
                    />
                    <span>{type.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-3">Why do you collect this data?</label>
              <div className="space-y-2">
                {PURPOSES.map((purpose) => (
                  <label key={purpose.id} className="flex items-center space-x-3 p-3 bg-gray-800 rounded-lg cursor-pointer hover:bg-gray-750">
                    <input
                      type="checkbox"
                      checked={formData.purposes.includes(purpose.id)}
                      onChange={(e) => {
                        const newPurposes = e.target.checked
                          ? [...formData.purposes, purpose.id]
                          : formData.purposes.filter((p) => p !== purpose.id);
                        setFormData({ ...formData, purposes: newPurposes });
                      }}
                      className="w-4 h-4"
                    />
                    <span>{purpose.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );

      case 'review':
        return (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold">Review & Generate</h2>

            {!generatedPolicy ? (
              <>
                <div className="bg-gray-800 rounded-lg p-4 space-y-3">
                  <div><strong>Regulation:</strong> {formData.regulation_type}</div>
                  <div><strong>Company:</strong> {formData.company_name}</div>
                  <div><strong>Contact:</strong> {formData.privacy_contact}</div>
                  <div><strong>Data Types:</strong> {formData.data_types.length} selected</div>
                  <div><strong>Purposes:</strong> {formData.purposes.length} selected</div>
                </div>

                <button
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold disabled:opacity-50"
                >
                  {isGenerating ? 'Generating...' : 'Generate Privacy Policy'}
                </button>
              </>
            ) : (
              <div className="space-y-4">
                <div className="flex gap-4">
                  <button
                    onClick={() => {
                      const blob = new Blob([generatedPolicy], { type: 'text/html' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'privacy-policy.html';
                      a.click();
                    }}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg"
                  >
                    Download HTML
                  </button>
                  <button
                    onClick={() => navigator.clipboard.writeText(generatedPolicy)}
                    className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg"
                  >
                    Copy to Clipboard
                  </button>
                </div>

                <div className="border border-gray-700 rounded-lg overflow-hidden">
                  <iframe
                    srcDoc={generatedPolicy}
                    className="w-full h-96 bg-white"
                    title="Policy Preview"
                  />
                </div>
              </div>
            )}
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Privacy Policy Generator</h1>

        {/* Progress bar */}
        <div className="flex mb-8">
          {steps.map((s, i) => (
            <div key={s} className="flex-1 flex items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  i <= currentStepIndex ? 'bg-blue-600' : 'bg-gray-700'
                }`}
              >
                {i + 1}
              </div>
              {i < steps.length - 1 && (
                <div
                  className={`flex-1 h-1 mx-2 ${
                    i < currentStepIndex ? 'bg-blue-600' : 'bg-gray-700'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {renderStepContent()}

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <button
            onClick={handleBack}
            disabled={currentStepIndex === 0}
            className="px-6 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg disabled:opacity-50"
          >
            Back
          </button>
          {step !== 'review' && (
            <button
              onClick={handleNext}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg"
            >
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
```

---

## Phase 1B: Cookie Consent MVP

### Week 3: Cookie Banner Component

#### Day 1-2: Cookie Banner

**Create:** `/sdk/src/cookieBanner.ts`

```typescript
/**
 * Cookie Consent Banner Component
 *
 * A customizable cookie consent banner that integrates with Tracebase
 * consent management. Supports GDPR, CCPA, and other regulations.
 */

import { TracebaseClient } from './client';
import { GeolocationDetector } from './geolocation';
import { ConsentModal, ConsentModalOptions } from './modal';

export interface CookieCategory {
  id: string;
  name: string;
  description: string;
  required?: boolean;
  cookies?: CookieInfo[];
}

export interface CookieInfo {
  name: string;
  domain: string;
  duration: string;
  description: string;
}

export interface CookieBannerConfig {
  apiKey: string;
  userId: string;
  policyId: string;
  companyName: string;

  // Appearance
  position?: 'top' | 'bottom' | 'bottom-left' | 'bottom-right';
  theme?: 'light' | 'dark';
  primaryColor?: string;

  // Behavior
  dismissible?: boolean;
  blockScripts?: boolean;
  respectDoNotTrack?: boolean;

  // Content
  categories?: CookieCategory[];
  privacyPolicyUrl?: string;
  cookiePolicyUrl?: string;

  // Callbacks
  onAccept?: (preferences: ConsentPreferences) => void;
  onReject?: () => void;
  onPreferencesChange?: (preferences: ConsentPreferences) => void;
}

export interface ConsentPreferences {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
  personalization: boolean;
  timestamp: number;
  regulation: string;
}

const DEFAULT_CATEGORIES: CookieCategory[] = [
  {
    id: 'essential',
    name: 'Essential',
    description: 'Required for the website to function properly.',
    required: true,
  },
  {
    id: 'analytics',
    name: 'Analytics',
    description: 'Help us understand how visitors interact with our website.',
    required: false,
  },
  {
    id: 'marketing',
    name: 'Marketing',
    description: 'Used to deliver personalized advertisements.',
    required: false,
  },
];

export class CookieBanner {
  private config: CookieBannerConfig;
  private client: TracebaseClient;
  private geolocation: GeolocationDetector;
  private banner: HTMLElement | null = null;
  private preferences: ConsentPreferences | null = null;
  private detectedRegulation: string = 'GDPR';

  constructor(config: CookieBannerConfig) {
    this.config = {
      position: 'bottom',
      theme: 'dark',
      dismissible: false,
      blockScripts: true,
      respectDoNotTrack: true,
      categories: DEFAULT_CATEGORIES,
      ...config,
    };

    this.client = new TracebaseClient({
      apiKey: config.apiKey,
    });

    this.geolocation = new GeolocationDetector(config.apiKey);
  }

  /**
   * Initialize and show the cookie banner if consent not yet given
   */
  async show(): Promise<void> {
    // Check if consent already exists
    if (this.hasValidConsent()) {
      this.applyConsent(this.getStoredPreferences()!);
      return;
    }

    // Check Do Not Track
    if (this.config.respectDoNotTrack && navigator.doNotTrack === '1') {
      await this.handleRejectAll();
      return;
    }

    // Detect regulation
    try {
      const detection = await this.geolocation.detectRegulation();
      this.detectedRegulation = detection.regulation || 'GDPR';
    } catch {
      this.detectedRegulation = 'GDPR'; // Default to strictest
    }

    // Block scripts until consent
    if (this.config.blockScripts) {
      this.blockThirdPartyScripts();
    }

    // Render banner
    this.render();
  }

  /**
   * Hide the banner
   */
  hide(): void {
    if (this.banner) {
      this.banner.remove();
      this.banner = null;
    }
  }

  /**
   * Check if user has valid consent stored
   */
  private hasValidConsent(): boolean {
    const stored = this.getStoredPreferences();
    if (!stored) return false;

    // Check if consent is expired (13 months for GDPR)
    const thirteenMonths = 13 * 30 * 24 * 60 * 60 * 1000;
    return Date.now() - stored.timestamp < thirteenMonths;
  }

  /**
   * Get stored consent preferences
   */
  private getStoredPreferences(): ConsentPreferences | null {
    try {
      const stored = localStorage.getItem('tracebase_consent');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }

  /**
   * Store consent preferences
   */
  private storePreferences(preferences: ConsentPreferences): void {
    localStorage.setItem('tracebase_consent', JSON.stringify(preferences));
  }

  /**
   * Apply consent preferences (unblock scripts, etc.)
   */
  private applyConsent(preferences: ConsentPreferences): void {
    this.preferences = preferences;

    if (preferences.analytics) {
      this.unblockCategory('analytics');
    }
    if (preferences.marketing) {
      this.unblockCategory('marketing');
    }
    if (preferences.personalization) {
      this.unblockCategory('personalization');
    }

    this.config.onAccept?.(preferences);
  }

  /**
   * Block third-party scripts until consent
   */
  private blockThirdPartyScripts(): void {
    // Convert script tags with data-category to text/plain
    document.querySelectorAll('script[data-category]').forEach((script) => {
      if (script.getAttribute('type') !== 'text/plain') {
        script.setAttribute('data-original-type', script.getAttribute('type') || 'text/javascript');
        script.setAttribute('type', 'text/plain');
      }
    });
  }

  /**
   * Unblock scripts for a category
   */
  private unblockCategory(category: string): void {
    document.querySelectorAll(`script[data-category="${category}"]`).forEach((script) => {
      const originalType = script.getAttribute('data-original-type') || 'text/javascript';

      // Create new script to execute
      const newScript = document.createElement('script');
      newScript.type = originalType;

      if (script.getAttribute('src')) {
        newScript.src = script.getAttribute('src')!;
      } else {
        newScript.textContent = script.textContent;
      }

      script.parentNode?.replaceChild(newScript, script);
    });
  }

  /**
   * Handle accept all
   */
  private async handleAcceptAll(): Promise<void> {
    const preferences: ConsentPreferences = {
      essential: true,
      analytics: true,
      marketing: true,
      personalization: true,
      timestamp: Date.now(),
      regulation: this.detectedRegulation,
    };

    await this.submitConsent(preferences);
    this.storePreferences(preferences);
    this.applyConsent(preferences);
    this.hide();
  }

  /**
   * Handle reject all (essential only)
   */
  private async handleRejectAll(): Promise<void> {
    const preferences: ConsentPreferences = {
      essential: true,
      analytics: false,
      marketing: false,
      personalization: false,
      timestamp: Date.now(),
      regulation: this.detectedRegulation,
    };

    await this.submitConsent(preferences);
    this.storePreferences(preferences);
    this.applyConsent(preferences);
    this.hide();
    this.config.onReject?.();
  }

  /**
   * Submit consent to Tracebase API
   */
  private async submitConsent(preferences: ConsentPreferences): Promise<void> {
    try {
      const purposes = [];
      if (preferences.analytics) purposes.push('analytics');
      if (preferences.marketing) purposes.push('marketing');
      if (preferences.personalization) purposes.push('personalization');

      await this.client.recordConsent({
        user_id: this.config.userId,
        policy_id: this.config.policyId,
        purposes,
        data_types: ['cookies'],
        regulation: this.detectedRegulation,
        metadata: {
          consent_type: 'cookie_banner',
          user_agent: navigator.userAgent,
          url: window.location.href,
        },
      });
    } catch (error) {
      console.error('Failed to record consent:', error);
    }
  }

  /**
   * Render the banner HTML
   */
  private render(): void {
    const isDark = this.config.theme === 'dark';

    this.banner = document.createElement('div');
    this.banner.id = 'tracebase-cookie-banner';
    this.banner.innerHTML = `
      <style>
        #tracebase-cookie-banner {
          position: fixed;
          ${this.config.position === 'top' ? 'top: 0;' : 'bottom: 0;'}
          left: 0;
          right: 0;
          z-index: 999999;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        .tb-banner-container {
          background: ${isDark ? '#1a1a2e' : '#ffffff'};
          color: ${isDark ? '#e0e0e0' : '#333333'};
          padding: 20px;
          box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 16px;
        }

        .tb-banner-text {
          flex: 1;
          min-width: 300px;
        }

        .tb-banner-text h3 {
          margin: 0 0 8px 0;
          font-size: 16px;
          font-weight: 600;
        }

        .tb-banner-text p {
          margin: 0;
          font-size: 14px;
          opacity: 0.9;
        }

        .tb-banner-text a {
          color: ${this.config.primaryColor || '#3b82f6'};
          text-decoration: underline;
        }

        .tb-banner-buttons {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .tb-banner-btn {
          padding: 10px 20px;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          border: none;
          transition: opacity 0.2s;
        }

        .tb-banner-btn:hover {
          opacity: 0.9;
        }

        .tb-banner-btn-primary {
          background: ${this.config.primaryColor || '#3b82f6'};
          color: white;
        }

        .tb-banner-btn-secondary {
          background: ${isDark ? '#374151' : '#e5e7eb'};
          color: ${isDark ? '#e0e0e0' : '#333333'};
        }

        .tb-banner-btn-link {
          background: transparent;
          color: ${isDark ? '#9ca3af' : '#6b7280'};
          text-decoration: underline;
        }
      </style>

      <div class="tb-banner-container">
        <div class="tb-banner-text">
          <h3>We use cookies</h3>
          <p>
            We use cookies to enhance your experience. By continuing to visit this site you agree to our use of cookies.
            ${this.config.privacyPolicyUrl ? `<a href="${this.config.privacyPolicyUrl}" target="_blank">Privacy Policy</a>` : ''}
          </p>
        </div>
        <div class="tb-banner-buttons">
          <button class="tb-banner-btn tb-banner-btn-secondary" id="tb-reject-btn">
            Reject All
          </button>
          <button class="tb-banner-btn tb-banner-btn-link" id="tb-preferences-btn">
            Preferences
          </button>
          <button class="tb-banner-btn tb-banner-btn-primary" id="tb-accept-btn">
            Accept All
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(this.banner);

    // Add event listeners
    document.getElementById('tb-accept-btn')?.addEventListener('click', () => this.handleAcceptAll());
    document.getElementById('tb-reject-btn')?.addEventListener('click', () => this.handleRejectAll());
    document.getElementById('tb-preferences-btn')?.addEventListener('click', () => this.showPreferences());
  }

  /**
   * Show preferences modal
   */
  private showPreferences(): void {
    // Use existing ConsentModal for detailed preferences
    const modal = new ConsentModal({
      apiKey: this.config.apiKey,
      userId: this.config.userId,
      policyId: this.config.policyId,
      purposes: this.config.categories?.map(c => c.id) || [],
      theme: this.config.theme,
      onComplete: async (consent) => {
        const preferences: ConsentPreferences = {
          essential: true,
          analytics: consent.purposes?.includes('analytics') || false,
          marketing: consent.purposes?.includes('marketing') || false,
          personalization: consent.purposes?.includes('personalization') || false,
          timestamp: Date.now(),
          regulation: this.detectedRegulation,
        };

        await this.submitConsent(preferences);
        this.storePreferences(preferences);
        this.applyConsent(preferences);
        this.hide();
      },
    });

    modal.show();
  }
}

// Export for direct use
export default CookieBanner;
```

---

## Files Summary

### Phase 1A: Create
```
/backend/app/services/policy_generator.py
/backend/app/api/v1/endpoints/policy_generator.py
/backend/app/services/templates/gdpr_policy.html.jinja2
/backend/app/services/templates/ccpa_policy.html.jinja2
/backend/app/services/templates/lgpd_policy.html.jinja2
/backend/app/services/templates/pipeda_policy.html.jinja2
/frontend/src/pages/PolicyGenerator.tsx
```

### Phase 1A: Modify
```
/backend/requirements.txt (add jinja2)
/backend/app/main.py (register policy_generator router)
/frontend/src/App.tsx (add PolicyGenerator route)
```

### Phase 1B: Create
```
/sdk/src/cookieBanner.ts
/sdk/src/cookieBanner.css
/sdk/src/consentStorage.ts
```

### Phase 1B: Modify
```
/sdk/src/index.ts (export CookieBanner)
/sdk/package.json (update exports)
```

---

## Dependencies to Add

### Backend (`/backend/requirements.txt`)
```
jinja2>=3.1.0
weasyprint>=60.0  # Optional, for PDF
```

### SDK (`/sdk/package.json`)
```json
{
  "dependencies": {
    "js-cookie": "^3.0.5"
  }
}
```

---

## Testing Checklist

### Phase 1A
- [ ] GDPR policy generates with all required sections
- [ ] CCPA policy includes Do Not Sell section
- [ ] Policy download works (HTML, PDF)
- [ ] Wizard validates required fields per regulation
- [ ] Generated policy renders correctly

### Phase 1B
- [ ] Banner shows on first visit
- [ ] Banner doesn't show if consent exists
- [ ] Accept All enables all scripts
- [ ] Reject All blocks non-essential
- [ ] Preferences modal works
- [ ] Consent is recorded in Tracebase
- [ ] Scripts are blocked until consent

---

*Implementation Plan v1.0 - February 2025*
