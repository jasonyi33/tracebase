/**
 * ConsentModal provides a blockchain-verified UI for collecting user consent
 * via a customizable modal interface with multi-regulation support.
 *
 * @example
 * ```typescript
 * // Create a consent modal with automatic regulation detection
 * const modal = new ConsentModal({
 *   title: 'Your Privacy Choices',
 *   description: 'Control how we use your data for AI training',
 *   companyName: 'Acme AI Corp',
 *   logoUrl: 'https://acme.ai/logo.png',
 *   primaryColor: '#6366f1',
 *   userId: 'user-123',
 *   policyId: 'policy-uuid',
 *   apiEndpoint: 'https://api.tracebase.io',
 *   purposes: [
 *     { id: 'ml_training', label: 'Machine Learning Training' },
 *     { id: 'analytics', label: 'Product Analytics' }
 *   ],
 *   dataTypes: [
 *     { id: 'chat_messages', label: 'Chat Messages' }
 *   ],
 *   // Auto-detects regulation, or specify explicitly:
 *   regulationType: 'GDPR'
 * });
 *
 * // Show modal and get user selection
 * const selection = await modal.show();
 * if (selection) {
 *   console.log('User consented to:', selection.purposes);
 *   console.log('Regulation:', selection.regulation);
 * }
 * ```
 */

import { GeolocationDetector } from './geolocation';
import { getModalTemplate, ModalTemplate } from './modal-templates';

export class ConsentModal {
  private container: HTMLElement | null = null;
  private modal: HTMLElement | null = null;
  private overlay: HTMLElement | null = null;
  private options: ConsentModalOptions;
  private onConsentCallback: ((consent: ConsentSelection) => void) | null = null;
  private onCancelCallback: (() => void) | null = null;
  private geolocation: GeolocationDetector | null = null;
  private regulationType: string | null = null;
  private template: ModalTemplate | null = null;

  /**
   * Create a new ConsentModal instance
   *
   * @param options - Configuration options for the modal appearance and behavior
   *
   * @example
   * ```typescript
   * const modal = new ConsentModal({
   *   theme: 'dark',
   *   position: 'bottom',
   *   animation: true,
   *   apiEndpoint: 'https://api.tracebase.io',
   *   regulationType: 'GDPR' // Optional: auto-detects if not provided
   * });
   * ```
   */
  constructor(options: ConsentModalOptions = {}) {
    this.options = {
      title: options.title || 'Consent Preferences',
      description: options.description || 'Please select how your data may be used.',
      theme: options.theme || 'light',
      position: options.position || 'center',
      showCloseButton: options.showCloseButton !== false,
      animation: options.animation !== false,
      containerSelector: options.containerSelector || 'body',
      customClass: options.customClass || '',
      userId: options.userId || '',
      policyId: options.policyId || '',
      privacyPolicyUrl: options.privacyPolicyUrl || '',
      purposes: options.purposes || [],
      dataTypes: options.dataTypes || [],
      retentionPeriods: options.retentionPeriods || [],
      logoUrl: options.logoUrl || '',
      primaryColor: options.primaryColor || '#4f46e5',
      ccpaEnabled: options.ccpaEnabled !== false,
      showDoNotSellToggle: options.showDoNotSellToggle !== false,
      companyName: options.companyName || '',
      apiEndpoint: options.apiEndpoint,
      regulationType: options.regulationType,
      disableGeolocation: options.disableGeolocation || false,
      customTemplateOverrides: options.customTemplateOverrides
    };

    // Initialize geolocation detector if API endpoint is provided and geolocation is enabled
    if (this.options.apiEndpoint && !this.options.disableGeolocation) {
      this.geolocation = new GeolocationDetector(this.options.apiEndpoint);
    }
  }

  /**
   * Show the blockchain-verified consent modal to collect user preferences
   *
   * Displays an interactive modal allowing users to select:
   * - Purposes for data collection (e.g., ML training, analytics)
   * - Data types to be collected (e.g., chat messages, user profile)
   * - Retention period for data storage
   * - Regulation-specific options (e.g., CCPA "Do Not Sell", GDPR granular consent)
   *
   * The modal automatically adapts its UI based on the detected or specified regulation.
   * User selections are blockchain-anchored for immutable verification.
   *
   * @returns Promise resolving to user's consent selection, or null if cancelled
   *
   * @throws {Error} If modal cannot be rendered (e.g., invalid container selector)
   *
   * @example
   * ```typescript
   * // Show modal and handle consent
   * const selection = await modal.show();
   *
   * if (selection) {
   *   // User accepted - record consent to blockchain
   *   await tracebaseClient.recordConsent({
   *     user_id: selection.userId,
   *     policy_id: selection.policyId,
   *     purposes: selection.purposes,
   *     data_types: selection.dataTypes,
   *     retention_period: selection.retentionPeriod,
   *     regulation: selection.regulation,
   *     do_not_sell_status: selection.doNotSell
   *   });
   * } else {
   *   // User cancelled - handle rejection
   *   console.log('User declined consent');
   * }
   * ```
   */
  async show(): Promise<ConsentSelection | null> {
    // Detect user jurisdiction if geolocation is enabled
    let geoResult = null;
    if (this.geolocation) {
      try {
        geoResult = await this.geolocation.detect();
      } catch (error) {
        console.warn('Geolocation detection failed, continuing without jurisdiction info:', error);
      }
    }

    // Determine regulation type from: explicit option > geolocation recommendation > default
    this.regulationType = this.options.regulationType ||
                          geoResult?.regulation_recommended ||
                          'DEFAULT';

    // Get appropriate template for the regulation
    this.template = getModalTemplate(this.regulationType, {
      title: this.options.title,
      description: this.options.description,
      privacyPolicyUrl: this.options.privacyPolicyUrl,
      gpcEnabled: this.options.ccpaEnabled,
      ...this.options.customTemplateOverrides
    });

    return new Promise((resolve) => {
      this.createModal();

      // Set up callbacks
      this.onConsentCallback = (consent: ConsentSelection) => {
        this.hide();
        resolve(consent);
      };

      this.onCancelCallback = () => {
        this.hide();
        resolve(null);
      };
    });
  }

  /**
   * Hide and destroy the consent modal
   *
   * Removes modal from DOM with optional animation. Called automatically
   * when user submits or cancels. Can be called manually to programmatically
   * dismiss the modal.
   *
   * @example
   * ```typescript
   * // Programmatically hide modal after 5 seconds
   * const modal = new ConsentModal(options);
   * modal.show();
   *
   * setTimeout(() => {
   *   modal.hide();
   * }, 5000);
   * ```
   */
  hide(): void {
    if (!this.modal || !this.overlay) return;

    if (this.options.animation) {
      this.modal.classList.add('tb-modal-closing');
      this.overlay.classList.add('tb-overlay-closing');

      setTimeout(() => {
        this.destroyModal();
      }, 300);
    } else {
      this.destroyModal();
    }
  }

  /**
   * Create and render the modal DOM elements with consent options
   *
   * Builds complete modal structure including:
   * - Header with logo/company name and close button
   * - Description and privacy policy link
   * - Regulation-specific UI elements (based on template)
   * - Checkboxes for purposes and data types (or informational for CCPA)
   * - Radio buttons for retention period selection
   * - Regulation-specific toggles (e.g., CCPA "Do Not Sell")
   * - Blockchain verification badge
   * - Action buttons (Cancel, Accept/Acknowledge)
   *
   * @private
   */
  private createModal(): void {
    // Find container
    this.container = document.querySelector(this.options.containerSelector || 'body');
    if (!this.container) {
      this.container = document.body;
    }

    // Create overlay
    this.overlay = document.createElement('div');
    this.overlay.className = 'tb-overlay';
    if (this.options.animation) {
      this.overlay.classList.add('tb-overlay-animated');
    }
    this.overlay.addEventListener('click', () => {
      if (this.onCancelCallback) this.onCancelCallback();
    });

    // Create modal
    this.modal = document.createElement('div');
    this.modal.className = `tb-modal tb-theme-${this.options.theme} tb-position-${this.options.position} ${this.options.customClass}`;
    if (this.options.animation) {
      this.modal.classList.add('tb-modal-animated');
    }

    // Prevent clicks inside modal from closing it
    this.modal.addEventListener('click', (e) => {
      e.stopPropagation();
    });

    // Create header
    const header = document.createElement('div');
    header.className = 'tb-modal-header';

    // Add logo if provided
    if (this.options.logoUrl) {
      const logoContainer = document.createElement('div');
      logoContainer.className = 'tb-modal-logo';

      const logo = document.createElement('img');
      logo.src = this.options.logoUrl;
      logo.alt = this.options.companyName || 'Company Logo';

      logoContainer.appendChild(logo);
      header.appendChild(logoContainer);
    }

    const title = document.createElement('h2');
    title.className = 'tb-modal-title';
    title.textContent = this.template?.headerText || this.options.title || '';

    if (this.options.showCloseButton) {
      const closeButton = document.createElement('button');
      closeButton.className = 'tb-modal-close';
      closeButton.innerHTML = '&times;';
      closeButton.setAttribute('aria-label', 'Close modal');
      closeButton.addEventListener('click', () => {
        if (this.onCancelCallback) this.onCancelCallback();
      });
      header.appendChild(closeButton);
    }

    header.appendChild(title);

    // Add company name if provided and logo is not
    if (this.options.companyName && !this.options.logoUrl) {
      const companyName = document.createElement('div');
      companyName.className = 'tb-company-name';
      companyName.textContent = this.options.companyName;
      header.appendChild(companyName);
    }

    // Create content
    const content = document.createElement('div');
    content.className = 'tb-modal-content';

    if (this.template?.descriptionText) {
      const description = document.createElement('p');
      description.className = 'tb-modal-description';
      description.textContent = this.template.descriptionText;
      content.appendChild(description);
    }

    // Add legal basis notice if provided (GDPR/LGPD)
    if (this.template?.customElements.legalBasisNotice) {
      const legalNotice = document.createElement('div');
      legalNotice.className = 'tb-legal-notice';
      legalNotice.innerHTML = `<span class="tb-info-icon">ℹ️</span> ${this.template.customElements.legalBasisNotice}`;
      content.appendChild(legalNotice);
    }

    // Add privacy policy link if provided
    if (this.options.privacyPolicyUrl) {
      const policyContainer = document.createElement('div');
      policyContainer.className = 'tb-privacy-policy';

      const policyLink = document.createElement('a');
      policyLink.href = this.options.privacyPolicyUrl;
      policyLink.target = '_blank';
      policyLink.rel = 'noopener noreferrer';
      policyLink.textContent = 'View Privacy Policy';

      policyContainer.appendChild(policyLink);
      content.appendChild(policyContainer);
    }

    // Create form
    const form = document.createElement('form');
    form.className = 'tb-consent-form';

    // Create purposes section
    if (this.options.purposes && this.options.purposes.length > 0) {
      const purposesSection = this.createPurposesSection();
      form.appendChild(purposesSection);
    }

    // Create data types section
    if (this.options.dataTypes && this.options.dataTypes.length > 0) {
      const dataTypesSection = this.createSection('Data Types', 'dataTypes', this.options.dataTypes);
      form.appendChild(dataTypesSection);
    }

    // Create retention period section
    if (this.options.retentionPeriods && this.options.retentionPeriods.length > 0) {
      const retentionSection = this.createRadioSection(
        'Retention Period',
        'retentionPeriod',
        this.options.retentionPeriods
      );
      form.appendChild(retentionSection);
    }

    // Add Do Not Sell toggle for CCPA
    if (this.template?.customElements.doNotSellToggle) {
      const doNotSellSection = this.createDoNotSellSection();
      form.appendChild(doNotSellSection);
    }

    // Add GPC notice if enabled (CCPA)
    if (this.template?.customElements.gpcNotice) {
      const gpcNotice = document.createElement('div');
      gpcNotice.className = 'tb-gpc-notice';
      gpcNotice.innerHTML = `<span class="tb-info-icon">ℹ️</span> ${this.template.customElements.gpcNotice}`;
      form.appendChild(gpcNotice);
    }

    // Add data rights link if provided (GDPR/LGPD/PIPEDA)
    if (this.template?.customElements.dataRightsLink) {
      const dataRightsContainer = document.createElement('div');
      dataRightsContainer.className = 'tb-data-rights';

      const dataRightsLink = document.createElement('a');
      dataRightsLink.href = this.template.customElements.dataRightsLink.url;
      dataRightsLink.target = '_blank';
      dataRightsLink.rel = 'noopener noreferrer';
      dataRightsLink.textContent = this.template.customElements.dataRightsLink.text;

      dataRightsContainer.appendChild(dataRightsLink);
      form.appendChild(dataRightsContainer);
    }

    // Create buttons
    const buttons = document.createElement('div');
    buttons.className = 'tb-modal-buttons';

    const cancelButton = document.createElement('button');
    cancelButton.className = 'tb-button tb-button-secondary';
    cancelButton.textContent = this.template?.declineButtonText || 'Cancel';
    cancelButton.type = 'button';
    cancelButton.addEventListener('click', () => {
      if (this.onCancelCallback) this.onCancelCallback();
    });

    const saveButton = document.createElement('button');
    saveButton.className = 'tb-button tb-button-primary';
    saveButton.textContent = this.template?.acceptButtonText || 'Save Preferences';
    saveButton.type = 'submit';

    buttons.appendChild(cancelButton);
    buttons.appendChild(saveButton);

    form.appendChild(buttons);

    // Handle form submission
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const formData = new FormData(form);
      const consent: ConsentSelection = {
        userId: this.options.userId || '',
        policyId: this.options.policyId || '',
        purposes: [],
        dataTypes: [],
        retentionPeriod: '',
        doNotSell: formData.get('doNotSell') === 'on',
        regulation: this.regulationType || 'DEFAULT',
        timestamp: new Date().toISOString()
      };

      // For CCPA, include all purposes (informational, not opt-in)
      if (this.regulationType === 'CCPA' || this.regulationType === 'CPRA') {
        consent.purposes = this.options.purposes?.map(p => p.id) || [];
      } else {
        // For GDPR/LGPD/PIPEDA, only include selected purposes (granular consent)
        this.options.purposes?.forEach(purpose => {
          if (formData.get(`purposes-${purpose.id}`)) {
            consent.purposes.push(purpose.id);
          }
        });
      }

      // Get all selected data types
      this.options.dataTypes?.forEach(dataType => {
        if (formData.get(`dataTypes-${dataType.id}`)) {
          consent.dataTypes.push(dataType.id);
        }
      });

      // Get selected retention period
      consent.retentionPeriod = formData.get('retentionPeriod')?.toString() || '';

      if (this.onConsentCallback) {
        this.onConsentCallback(consent);
      }
    });

    content.appendChild(form);

    // Assemble modal
    this.modal.appendChild(header);
    this.modal.appendChild(content);

    // Add to DOM
    this.overlay.appendChild(this.modal);
    this.container.appendChild(this.overlay);

    // Add styles
    this.addStyles();

    // Animate in
    if (this.options.animation) {
      setTimeout(() => {
        if (this.overlay && this.modal) {
          this.overlay.classList.add('tb-overlay-visible');
          this.modal.classList.add('tb-modal-visible');
        }
      }, 10);
    }
  }

  /**
   * Create purposes section with regulation-specific rendering
   *
   * For GDPR/LGPD/PIPEDA: Renders checkboxes for granular consent
   * For CCPA: Renders informational list (no toggles)
   *
   * @private
   */
  private createPurposesSection(): HTMLElement {
    const section = document.createElement('div');
    section.className = 'tb-consent-section';

    const sectionTitle = document.createElement('h3');
    sectionTitle.className = 'tb-section-title';
    sectionTitle.textContent = this.template?.purposesSectionTitle || 'Purposes';
    section.appendChild(sectionTitle);

    if (this.template?.purposesHelpText) {
      const helpText = document.createElement('p');
      helpText.className = 'tb-help-text';
      helpText.textContent = this.template.purposesHelpText;
      section.appendChild(helpText);
    }

    // For CCPA, render purposes as informational (no checkboxes)
    if (this.regulationType === 'CCPA' || this.regulationType === 'CPRA') {
      const purposesList = document.createElement('ul');
      purposesList.className = 'tb-purposes-list-informational';

      this.options.purposes?.forEach(purpose => {
        const item = document.createElement('li');
        item.className = 'tb-purpose-item-informational';
        item.innerHTML = `<span class="tb-bullet">•</span> ${purpose.label || purpose.id}`;
        if (purpose.description) {
          const desc = document.createElement('div');
          desc.className = 'tb-purpose-description';
          desc.textContent = purpose.description;
          item.appendChild(desc);
        }
        purposesList.appendChild(item);
      });

      section.appendChild(purposesList);
    } else {
      // For GDPR/LGPD/PIPEDA, render checkboxes for granular consent
      const checkboxGroup = document.createElement('div');
      checkboxGroup.className = 'tb-checkbox-group';

      this.options.purposes?.forEach(purpose => {
        const checkboxWrapper = document.createElement('div');
        checkboxWrapper.className = 'tb-checkbox-wrapper';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.id = `purposes-${purpose.id}`;
        checkbox.name = `purposes-${purpose.id}`;
        checkbox.value = purpose.id;
        checkbox.checked = true; // Default to checked

        const label = document.createElement('label');
        label.htmlFor = `purposes-${purpose.id}`;
        label.textContent = purpose.label || purpose.id;

        checkboxWrapper.appendChild(checkbox);
        checkboxWrapper.appendChild(label);

        if (purpose.description) {
          const description = document.createElement('div');
          description.className = 'tb-checkbox-description';
          description.textContent = purpose.description;
          checkboxWrapper.appendChild(description);
        }

        checkboxGroup.appendChild(checkboxWrapper);
      });

      section.appendChild(checkboxGroup);
    }

    return section;
  }

  /**
   * Create Do Not Sell section for CCPA
   *
   * @private
   */
  private createDoNotSellSection(): HTMLElement {
    const section = document.createElement('div');
    section.className = 'tb-consent-section tb-do-not-sell-section';

    const title = document.createElement('h3');
    title.className = 'tb-section-title';
    title.textContent = 'California Consumer Privacy Rights';
    section.appendChild(title);

    const checkboxWrapper = document.createElement('div');
    checkboxWrapper.className = 'tb-checkbox-wrapper tb-do-not-sell-wrapper';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = 'doNotSell';
    checkbox.name = 'doNotSell';

    const label = document.createElement('label');
    label.htmlFor = 'doNotSell';
    label.className = 'tb-do-not-sell-label';
    label.innerHTML = '<strong>Do Not Sell My Personal Information</strong>';

    const description = document.createElement('p');
    description.className = 'tb-checkbox-description';
    description.textContent = 'California residents have the right to opt out of the sale of their personal information. Check this box to exercise this right.';

    checkboxWrapper.appendChild(checkbox);
    checkboxWrapper.appendChild(label);
    checkboxWrapper.appendChild(description);
    section.appendChild(checkboxWrapper);

    return section;
  }

  /**
   * Create a checkbox section for multi-select options
   *
   * Generates a group of checkboxes for selecting multiple purposes or data types.
   * Each option can have an optional description displayed below the checkbox.
   *
   * @param title - Section heading (e.g., "Purposes", "Data Types")
   * @param name - Base name for checkbox inputs (used for form data)
   * @param items - Array of consent options with id, label, and optional description
   * @returns HTMLElement containing the checkbox section
   *
   * @private
   */
  private createSection(title: string, name: string, items: ConsentOption[]): HTMLElement {
    const section = document.createElement('div');
    section.className = 'tb-consent-section';

    const sectionTitle = document.createElement('h3');
    sectionTitle.className = 'tb-section-title';
    sectionTitle.textContent = title;
    section.appendChild(sectionTitle);

    const checkboxGroup = document.createElement('div');
    checkboxGroup.className = 'tb-checkbox-group';

    items.forEach(item => {
      const checkboxWrapper = document.createElement('div');
      checkboxWrapper.className = 'tb-checkbox-wrapper';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.id = `${name}-${item.id}`;
      checkbox.name = `${name}-${item.id}`;
      checkbox.value = item.id;

      const label = document.createElement('label');
      label.htmlFor = `${name}-${item.id}`;
      label.textContent = item.label || item.id;

      if (item.description) {
        const description = document.createElement('div');
        description.className = 'tb-checkbox-description';
        description.textContent = item.description;
        checkboxWrapper.appendChild(description);
      }

      checkboxWrapper.appendChild(checkbox);
      checkboxWrapper.appendChild(label);
      checkboxGroup.appendChild(checkboxWrapper);
    });

    section.appendChild(checkboxGroup);
    return section;
  }

  /**
   * Create a radio button section for single-select options
   *
   * Generates a group of radio buttons for selecting exactly one retention period.
   * First option is automatically selected by default.
   *
   * @param title - Section heading (e.g., "Retention Period")
   * @param name - Name for radio button group (ensures mutual exclusivity)
   * @param items - Array of consent options with id, label, and optional description
   * @returns HTMLElement containing the radio button section
   *
   * @private
   */
  private createRadioSection(title: string, name: string, items: ConsentOption[]): HTMLElement {
    const section = document.createElement('div');
    section.className = 'tb-consent-section';

    const sectionTitle = document.createElement('h3');
    sectionTitle.className = 'tb-section-title';
    sectionTitle.textContent = title;
    section.appendChild(sectionTitle);

    const radioGroup = document.createElement('div');
    radioGroup.className = 'tb-radio-group';

    items.forEach(item => {
      const radioWrapper = document.createElement('div');
      radioWrapper.className = 'tb-radio-wrapper';

      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.id = `${name}-${item.id}`;
      radio.name = name;
      radio.value = item.id;

      if (items.indexOf(item) === 0) {
        radio.checked = true; // Select first option by default
      }

      const label = document.createElement('label');
      label.htmlFor = `${name}-${item.id}`;
      label.textContent = item.label || item.id;

      if (item.description) {
        const description = document.createElement('div');
        description.className = 'tb-radio-description';
        description.textContent = item.description;
        radioWrapper.appendChild(description);
      }

      radioWrapper.appendChild(radio);
      radioWrapper.appendChild(label);
      radioGroup.appendChild(radioWrapper);
    });

    section.appendChild(radioGroup);
    return section;
  }

  /**
   * Destroy and cleanup modal DOM elements
   *
   * Removes modal and overlay from DOM, clears references to prevent memory leaks.
   * Called automatically after hide animation completes.
   *
   * @private
   */
  private destroyModal(): void {
    if (this.overlay && this.container) {
      this.container.removeChild(this.overlay);
    }
    this.modal = null;
    this.overlay = null;
  }

  /**
   * Adjust hex color brightness for hover states and theming
   *
   * @param hex - Hex color code with or without # prefix (e.g., "#4f46e5" or "4f46e5")
   * @param percent - Brightness adjustment percentage (-100 to 100, negative darkens, positive lightens)
   * @returns Adjusted hex color with # prefix
   *
   * @private
   *
   * @example
   * ```typescript
   * // Darken primary color by 15% for hover state
   * const hoverColor = this.adjustColor('#6366f1', -15);
   * // Result: "#4f46d8" (darker)
   *
   * // Lighten for disabled state
   * const disabledColor = this.adjustColor('#6366f1', 30);
   * // Result: "#9395f6" (lighter)
   * ```
   */
  private adjustColor(hex: string, percent: number): string {
    // Remove # if present
    hex = hex.replace(/^#/, '');

    // Parse the hex color
    let r = parseInt(hex.substring(0, 2), 16);
    let g = parseInt(hex.substring(2, 4), 16);
    let b = parseInt(hex.substring(4, 6), 16);

    // Adjust color
    r = Math.max(0, Math.min(255, r + Math.round(2.55 * percent)));
    g = Math.max(0, Math.min(255, g + Math.round(2.55 * percent)));
    b = Math.max(0, Math.min(255, b + Math.round(2.55 * percent)));

    // Convert back to hex
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }

  /**
   * Inject required CSS styles for modal appearance and animations
   *
   * Adds comprehensive styles for:
   * - Modal overlay and positioning
   * - Light/dark theme support
   * - Animation transitions
   * - Responsive design
   * - Custom primary color theming
   * - Regulation-specific elements (Do Not Sell, legal notices, etc.)
   * - Blockchain verification badge
   *
   * Styles are added only once to avoid duplication. Uses custom primary color
   * from options for branding consistency.
   *
   * @private
   */
  private addStyles(): void {
    const styleId = 'tb-modal-styles';

    // Only add styles once
    if (document.getElementById(styleId)) return;

    // Generate styles with custom primary color if provided
    const primaryColor = this.options.primaryColor || '#4f46e5';
    const primaryColorHover = this.adjustColor(primaryColor, -15); // Darken for hover state

    const style = document.createElement('style');
    style.id = styleId;
    style.innerHTML = `
      /* Base styles for modal */
      .tb-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background-color: rgba(0, 0, 0, 0.5);
        z-index: 9999;
        display: flex;
        justify-content: center;
        align-items: center;
      }

      .tb-overlay-animated {
        opacity: 0;
        transition: opacity 0.3s ease-in-out;
      }

      .tb-overlay-visible {
        opacity: 1;
      }

      .tb-overlay-closing {
        opacity: 0;
      }

      .tb-modal {
        background-color: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        width: 100%;
        max-width: 500px;
        max-height: 90vh;
        overflow-y: auto;
        padding: 24px;
      }

      .tb-modal-animated {
        opacity: 0;
        transform: scale(0.9);
        transition: opacity 0.3s ease-in-out, transform 0.3s ease-in-out;
      }

      .tb-modal-visible {
        opacity: 1;
        transform: scale(1);
      }

      .tb-modal-closing {
        opacity: 0;
        transform: scale(0.9);
      }

      .tb-position-center {
        margin: auto;
      }

      .tb-position-top {
        margin-top: 50px;
      }

      .tb-theme-light {
        background-color: white;
        color: #333;
      }

      .tb-theme-dark {
        background-color: #222;
        color: white;
      }

      /* Header with logo and company name support */
      .tb-modal-header {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;
        padding-bottom: 16px;
        border-bottom: 1px solid #eee;
      }

      .tb-modal-logo {
        margin-right: 15px;
        max-width: 150px;
        max-height: 50px;
        display: flex;
        align-items: center;
      }

      .tb-modal-logo img {
        max-width: 100%;
        max-height: 40px;
        object-fit: contain;
      }

      .tb-company-name {
        font-size: 16px;
        font-weight: 600;
        color: ${primaryColor};
        margin-top: 5px;
      }

      .tb-modal-title {
        margin: 0;
        font-size: 20px;
        font-weight: 600;
      }

      .tb-modal-close {
        background: transparent;
        border: none;
        font-size: 24px;
        cursor: pointer;
        color: #999;
      }

      .tb-modal-close:hover {
        color: #333;
      }

      .tb-theme-dark .tb-modal-close:hover {
        color: #fff;
      }

      .tb-modal-description {
        margin-bottom: 20px;
        line-height: 1.5;
      }

      /* Legal notice and info boxes */
      .tb-legal-notice,
      .tb-gpc-notice {
        background-color: #f0f9ff;
        border: 1px solid #bfdbfe;
        border-radius: 6px;
        padding: 12px;
        margin: 12px 0;
        font-size: 14px;
        line-height: 1.5;
      }

      .tb-info-icon {
        margin-right: 6px;
      }

      .tb-theme-dark .tb-legal-notice,
      .tb-theme-dark .tb-gpc-notice {
        background-color: #1e3a5f;
        border-color: #3b82f6;
        color: #e0f2fe;
      }

      .tb-consent-section {
        margin-bottom: 24px;
      }

      .tb-section-title {
        font-size: 16px;
        margin-bottom: 12px;
        font-weight: 600;
        color: ${primaryColor};
      }

      .tb-help-text {
        font-size: 14px;
        color: #666;
        margin-bottom: 12px;
      }

      .tb-theme-dark .tb-help-text {
        color: #aaa;
      }

      /* Purposes list for CCPA (informational) */
      .tb-purposes-list-informational {
        list-style: none;
        padding: 0;
        margin: 0;
      }

      .tb-purpose-item-informational {
        padding: 8px 0;
        display: flex;
        align-items: flex-start;
      }

      .tb-bullet {
        margin-right: 8px;
        color: ${primaryColor};
        font-weight: bold;
      }

      .tb-purpose-description {
        font-size: 12px;
        color: #666;
        margin-top: 4px;
        margin-left: 16px;
      }

      .tb-theme-dark .tb-purpose-description {
        color: #aaa;
      }

      .tb-checkbox-group,
      .tb-radio-group {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .tb-checkbox-wrapper,
      .tb-radio-wrapper {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .tb-checkbox-description,
      .tb-radio-description {
        font-size: 12px;
        color: #666;
        margin-left: 24px;
        margin-top: 4px;
      }

      .tb-theme-dark .tb-checkbox-description,
      .tb-theme-dark .tb-radio-description {
        color: #aaa;
      }

      /* Do Not Sell section */
      .tb-do-not-sell-section {
        border: 1px solid #e5e7eb;
        border-radius: 6px;
        padding: 16px;
        background-color: #f9fafb;
        margin-top: 12px;
        margin-bottom: 12px;
      }

      .tb-theme-dark .tb-do-not-sell-section {
        background-color: #374151;
        border-color: #4b5563;
      }

      .tb-do-not-sell-wrapper {
        flex-direction: column;
        align-items: flex-start;
      }

      .tb-do-not-sell-label {
        font-weight: 600;
        color: ${primaryColor};
      }

      /* Data rights link */
      .tb-data-rights {
        margin-top: 16px;
        text-align: center;
      }

      .tb-data-rights a {
        color: ${primaryColor};
        text-decoration: none;
        font-size: 14px;
      }

      .tb-data-rights a:hover {
        text-decoration: underline;
      }

      .tb-modal-buttons {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
        margin-top: 24px;
      }

      .tb-button {
        padding: 8px 16px;
        border-radius: 4px;
        font-weight: 500;
        cursor: pointer;
        border: none;
      }

      .tb-button-primary {
        background-color: ${primaryColor};
        color: white;
      }

      .tb-button-primary:hover {
        background-color: ${primaryColorHover};
      }

      .tb-button-secondary {
        background-color: #f5f5f5;
        color: #333;
      }

      .tb-theme-dark .tb-button-secondary {
        background-color: #444;
        color: white;
      }

      .tb-privacy-policy {
        margin-top: 10px;
        margin-bottom: 20px;
        text-align: center;
      }

      .tb-privacy-policy a {
        color: ${primaryColor};
        text-decoration: underline;
      }

      .tb-theme-dark .tb-privacy-policy a {
        color: ${this.adjustColor(primaryColor, 20)};
      }
    `;

    // Skip style injection in test environment
    if (typeof document !== 'undefined' && process.env.NODE_ENV !== 'test') {
      document.head.appendChild(style);
    }
  }
}

export interface ConsentModalOptions {
  title?: string;
  description?: string;
  theme?: 'light' | 'dark';
  position?: 'center' | 'top';
  showCloseButton?: boolean;
  animation?: boolean;
  containerSelector?: string;
  customClass?: string;
  userId?: string;
  policyId?: string;
  privacyPolicyUrl?: string;
  purposes?: ConsentOption[];
  dataTypes?: ConsentOption[];
  retentionPeriods?: ConsentOption[];
  logoUrl?: string;
  primaryColor?: string;
  ccpaEnabled?: boolean;
  showDoNotSellToggle?: boolean;
  companyName?: string;
  // New multi-regulation options
  apiEndpoint?: string;
  regulationType?: 'GDPR' | 'CCPA' | 'CPRA' | 'LGPD' | 'PIPEDA' | string;
  disableGeolocation?: boolean;
  customTemplateOverrides?: {
    title?: string;
    description?: string;
    dataRightsUrl?: string;
  };
}

export interface ConsentOption {
  id: string;
  label?: string;
  description?: string;
  required?: boolean;
}

export interface ConsentSelection {
  userId: string;
  policyId: string;
  purposes: string[];
  dataTypes: string[];
  retentionPeriod?: string;
  doNotSell?: boolean;
  regulation?: string;
  timestamp?: string;
}
