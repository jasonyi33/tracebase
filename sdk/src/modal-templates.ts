/**
 * Regulation-specific modal templates
 *
 * Provides pre-configured consent modal templates for different privacy regulations
 * with appropriate language, UI elements, and user guidance.
 *
 * @example
 * ```typescript
 * const template = getModalTemplate('GDPR', {
 *   privacyPolicyUrl: 'https://example.com/privacy'
 * });
 *
 * console.log(template.headerText); // "Your Privacy Choices"
 * console.log(template.customElements.legalBasisNotice); // "Processing is based on..."
 * ```
 */

export interface ModalTemplate {
  headerText: string;
  descriptionText: string;
  purposesSectionTitle: string;
  purposesHelpText: string;
  acceptButtonText: string;
  declineButtonText: string;
  customElements: {
    legalBasisNotice?: string;
    dataRightsLink?: {
      text: string;
      url: string;
    };
    doNotSellToggle?: boolean;
    gpcNotice?: string;
  };
}

export interface ModalTemplateOptions {
  title?: string;
  description?: string;
  privacyPolicyUrl?: string;
  dataRightsUrl?: string;
  gpcEnabled?: boolean;
}

/**
 * Get the appropriate modal template for a regulation type
 *
 * @param regulationType - Privacy regulation type (GDPR, CCPA, LGPD, PIPEDA)
 * @param options - Optional customizations for the template
 * @returns ModalTemplate with regulation-specific content and UI elements
 *
 * @example
 * ```typescript
 * // GDPR template with custom title
 * const gdprTemplate = getModalTemplate('GDPR', {
 *   title: 'Data Usage Preferences',
 *   privacyPolicyUrl: 'https://example.com/privacy'
 * });
 *
 * // CCPA template with GPC support
 * const ccpaTemplate = getModalTemplate('CCPA', {
 *   gpcEnabled: true
 * });
 * ```
 */
export function getModalTemplate(
  regulationType: string,
  options: ModalTemplateOptions = {}
): ModalTemplate {
  switch (regulationType) {
    case 'GDPR':
      return getGDPRTemplate(options);
    case 'CCPA':
    case 'CPRA':
      return getCCPATemplate(options);
    case 'LGPD':
      return getLGPDTemplate(options);
    case 'PIPEDA':
      return getPIPEDATemplate(options);
    default:
      return getDefaultTemplate(options);
  }
}

/**
 * GDPR template - Consent-based with explicit opt-in
 *
 * Features:
 * - Explicit consent language
 * - Legal basis notice (Article 6 GDPR)
 * - Data subject rights link
 * - Granular purpose toggles
 *
 * @private
 */
function getGDPRTemplate(options: ModalTemplateOptions): ModalTemplate {
  return {
    headerText: options.title || 'Your Privacy Choices',
    descriptionText: options.description ||
      'We value your privacy. Please review and consent to how we use your data.',
    purposesSectionTitle: 'I consent to my data being used for:',
    purposesHelpText: 'You can choose which purposes you consent to. You can withdraw your consent at any time.',
    acceptButtonText: 'Accept Selected',
    declineButtonText: 'Decline All',
    customElements: {
      legalBasisNotice: 'Processing is based on your consent under Article 6(1)(a) GDPR.',
      dataRightsLink: {
        text: 'Learn about your data rights',
        url: options.dataRightsUrl || `${options.privacyPolicyUrl || '#'}#data-rights`
      }
    }
  };
}

/**
 * CCPA template - Notice-based with opt-out
 *
 * Features:
 * - Notice-based language (not consent-based)
 * - "Do Not Sell My Personal Information" toggle
 * - Business purposes information
 * - Optional GPC notice
 * - No individual purpose toggles (informational only)
 *
 * @private
 */
function getCCPATemplate(options: ModalTemplateOptions): ModalTemplate {
  return {
    headerText: options.title || 'Notice of Collection',
    descriptionText: options.description ||
      'We collect and use personal information as described below. California residents have specific rights under CCPA.',
    purposesSectionTitle: 'Personal Information Uses:',
    purposesHelpText: 'We use your personal information for the following business purposes:',
    acceptButtonText: 'Acknowledge',
    declineButtonText: 'Learn More',
    customElements: {
      doNotSellToggle: true,
      gpcNotice: options.gpcEnabled ?
        'We honor Global Privacy Control (GPC) signals. If your browser sends a GPC signal, we will automatically opt you out of the sale of your personal information.'
        : undefined
    }
  };
}

/**
 * LGPD template - Similar to GDPR with Portuguese translations
 *
 * Features:
 * - Portuguese language support
 * - Consent-based model like GDPR
 * - Legal basis notice (LGPD)
 * - Data subject rights link
 *
 * @private
 */
function getLGPDTemplate(options: ModalTemplateOptions): ModalTemplate {
  return {
    headerText: options.title || 'Suas Escolhas de Privacidade',
    descriptionText: options.description ||
      'Valorizamos sua privacidade. Revise e consinta como usamos seus dados.',
    purposesSectionTitle: 'Eu consinto que meus dados sejam usados para:',
    purposesHelpText: 'Você pode escolher quais finalidades você consente. Você pode retirar seu consentimento a qualquer momento.',
    acceptButtonText: 'Aceitar Selecionados',
    declineButtonText: 'Recusar Todos',
    customElements: {
      legalBasisNotice: 'O tratamento é baseado no seu consentimento conforme a LGPD.',
      dataRightsLink: {
        text: 'Conheça seus direitos sobre dados',
        url: options.dataRightsUrl || `${options.privacyPolicyUrl || '#'}#direitos`
      }
    }
  };
}

/**
 * PIPEDA template - Canadian consent-based model
 *
 * Features:
 * - Express/implied consent model
 * - Fair Information Principles reference
 * - Data subject rights link
 * - Canadian-specific language
 *
 * @private
 */
function getPIPEDATemplate(options: ModalTemplateOptions): ModalTemplate {
  return {
    headerText: options.title || 'Your Privacy Choices',
    descriptionText: options.description ||
      'We are committed to protecting your privacy in accordance with PIPEDA principles.',
    purposesSectionTitle: 'We collect your information for:',
    purposesHelpText: 'Your consent helps us provide and improve our services.',
    acceptButtonText: 'I Consent',
    declineButtonText: 'Learn More',
    customElements: {
      dataRightsLink: {
        text: 'Your privacy rights under PIPEDA',
        url: options.dataRightsUrl || `${options.privacyPolicyUrl || '#'}#pipeda-rights`
      }
    }
  };
}

/**
 * Default template - Generic consent modal
 *
 * Used when regulation type is unknown or not specified.
 *
 * @private
 */
function getDefaultTemplate(options: ModalTemplateOptions): ModalTemplate {
  return {
    headerText: options.title || 'Privacy Preferences',
    descriptionText: options.description ||
      'Please review how we collect and use your information.',
    purposesSectionTitle: 'Data Usage:',
    purposesHelpText: 'Select your preferences below.',
    acceptButtonText: 'Accept',
    declineButtonText: 'Decline',
    customElements: {}
  };
}
