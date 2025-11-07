import { GeolocationDetector, type GeolocationResult } from './geolocation';

/**
 * ConsentModal provides a blockchain-verified UI for collecting user consent
 * via a customizable modal interface with multi-regulation compliance support.
 * 
 * Supports GDPR, CCPA/CPRA, LGPD, and PIPEDA regulations with automatic
 * jurisdiction detection and regulation-specific UI adaptations.
 * 
 * @example
 * ```typescript
 * // Create a consent modal with auto geolocation detection
 * const modal = new ConsentModal({
 *   title: 'Your Privacy Choices',
 *   description: 'Control how we use your data for AI training',
 *   companyName: 'Acme AI Corp',
 *   logoUrl: 'https://acme.ai/logo.png',
 *   primaryColor: '#6366f1',
 *   userId: 'user-123',
 *   policyId: 'policy-uuid',
 *   purposes: [
 *     { id: 'ml_training', label: 'Machine Learning Training' },
 *     { id: 'analytics', label: 'Product Analytics' }
 *   ],
 *   dataTypes: [
 *     { id: 'chat_messages', label: 'Chat Messages' }
 *   ],
 *   autoDetectRegulation: true,
 *   apiUrl: 'https://api.tracebase.io'
 * });
 * 
 * // Show modal and get user selection
 * const selection = await modal.show();
 * if (selection) {
 *   console.log('User consented to:', selection.purposes);
 *   console.log('Detected regulation:', selection.regulation);
 * }
 * ```
 */
export class ConsentModal {
  private container: HTMLElement | null = null;
  private modal: HTMLElement | null = null;
  private overlay: HTMLElement | null = null;
  private options: ConsentModalOptions;
  private onConsentCallback: ((consent: ConsentSelection) => void) | null = null;
  private onCancelCallback: (() => void) | null = null;
  private geoDetector: GeolocationDetector | null = null;
  private detectedRegulation: string | null = null;
  private detectedJurisdiction: string | null = null;
  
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
   *   ccpaEnabled: true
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
      autoDetectRegulation: options.autoDetectRegulation || false,
      apiUrl: options.apiUrl,
      regulation: options.regulation
    };
    
    // initialize geolocation detector if auto-detection enabled
    if (this.options.autoDetectRegulation && this.options.apiUrl) {
      this.geoDetector = new GeolocationDetector(this.options.apiUrl);
    }
  }
  
  /**
   * Show the blockchain-verified consent modal to collect user preferences
   * 
   * Displays an interactive modal allowing users to select:
   * - Purposes for data collection (e.g., ML training, analytics)
   * - Data types to be collected (e.g., chat messages, user profile)
   * - Retention period for data storage
   * - Regulation-specific options (GDPR explicit consent, CCPA opt-out, etc.)
   * 
   * If autoDetectRegulation is enabled, automatically detects user's jurisdiction
   * and adapts modal UI based on applicable regulation (GDPR/CCPA/LGPD/PIPEDA).
   * 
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
   *     regulation: selection.regulation
   *   });
   * } else {
   *   // User cancelled - handle rejection
   *   console.log('User declined consent');
   * }
   * ```
   */
  async show(): Promise<ConsentSelection | null> {
    // detect geolocation if enabled
    if (this.geoDetector && !this.options.regulation) {
      try {
        const geoResult = await this.geoDetector.detect();
        this.detectedRegulation = geoResult.regulation_recommended;
        this.detectedJurisdiction = geoResult.jurisdiction;
        
        // adapt modal based on detected regulation
        this.adaptModalForRegulation(geoResult.regulation_recommended);
      } catch (error) {
        console.warn('geolocation detection failed, using default modal:', error);
      }
    } else if (this.options.regulation) {
      // use explicitly specified regulation
      this.detectedRegulation = this.options.regulation;
      this.adaptModalForRegulation(this.options.regulation);
    }
    
    return new Promise((resolve) => {
      this.createModal();
      
      // Set up callbacks
      this.onConsentCallback = (consent: ConsentSelection) => {
        // include detected regulation in consent
        consent.regulation = this.detectedRegulation || undefined;
        consent.jurisdiction = this.detectedJurisdiction || undefined;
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
   * Adapt modal configuration based on detected regulation
   * 
   * GDPR: emphasis on explicit consent, granular purpose selection
   * CCPA/CPRA: opt-out model with "Do Not Sell" toggle
   * LGPD: similar to GDPR with Brazilian context
   * PIPEDA: Canadian privacy requirements
   * 
   * @private
   */
  private adaptModalForRegulation(regulation: string | null): void {
    if (!regulation) return;
    
    switch (regulation) {
      case 'GDPR':
        // gdpr requires explicit consent - all options unchecked by default
        this.options.title = this.options.title || 'Cookie & Data Consent (GDPR)';
        this.options.description = this.options.description || 
          'We respect your privacy. Please select which data processing purposes you consent to.';
        this.options.showDoNotSellToggle = false;
        break;
        
      case 'CCPA':
      case 'CPRA':
        // ccpa uses opt-out model - show do not sell toggle
        this.options.title = this.options.title || 'Your Privacy Rights (CCPA)';
        this.options.description = this.options.description || 
          'California residents have the right to opt out of the sale of personal information.';
        this.options.ccpaEnabled = true;
        this.options.showDoNotSellToggle = true;
        break;
        
      case 'LGPD':
        // brazilian lgpd similar to gdpr
        this.options.title = this.options.title || 'Consentimento de Dados (LGPD)';
        this.options.description = this.options.description || 
          'Respeitamos sua privacidade. Selecione os fins de processamento de dados aos quais você consente.';
        this.options.showDoNotSellToggle = false;
        break;
        
      case 'PIPEDA':
        // canadian pipeda
        this.options.title = this.options.title || 'Privacy Consent (PIPEDA)';
        this.options.description = this.options.description || 
          'We are committed to protecting your personal information. Please review and consent to our data practices.';
        this.options.showDoNotSellToggle = false;
        break;
    }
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
   * - Checkboxes for purposes and data types
   * - Radio buttons for retention period selection
   * - CCPA "Do Not Sell" toggle (if enabled)
   * - Blockchain verification badge
   * - Action buttons (Cancel, Save Preferences)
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
    title.textContent = this.options.title || '';
    
    if (this.options.showCloseButton) {
      const closeButton = document.createElement('button');
      closeButton.className = 'tb-modal-close';
      closeButton.innerHTML = '&times;';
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
    
    if (this.options.description) {
      const description = document.createElement('p');
      description.className = 'tb-modal-description';
      description.textContent = this.options.description;
      content.appendChild(description);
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
      const purposesSection = this.createSection('Purposes', 'purposes', this.options.purposes);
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
    
    // Add CCPA Do Not Sell My Personal Information checkbox (if CCPA is enabled)
    if (this.options.ccpaEnabled) {
      const ccpaSection = document.createElement('div');
      ccpaSection.className = 'tb-consent-section tb-ccpa-section';
      
      // Add CCPA title
      const ccpaTitle = document.createElement('h3');
      ccpaTitle.className = 'tb-section-title';
      ccpaTitle.textContent = 'California Consumer Privacy Act (CCPA)';
      ccpaSection.appendChild(ccpaTitle);
      
      const ccpaCheckboxContainer = document.createElement('div');
      ccpaCheckboxContainer.className = 'tb-checkbox-item';
      
      const ccpaCheckbox = document.createElement('input');
      ccpaCheckbox.type = 'checkbox';
      ccpaCheckbox.id = 'doNotSell';
      ccpaCheckbox.name = 'doNotSell';
      
      const ccpaLabel = document.createElement('label');
      ccpaLabel.htmlFor = 'doNotSell';
      ccpaLabel.innerHTML = '<span class="tb-ccpa-toggle">Do Not Sell My Personal Information</span>';
      
      const ccpaDescription = document.createElement('p');
      ccpaDescription.className = 'tb-checkbox-description';
      ccpaDescription.innerHTML = 
        'California residents have the right to opt out of the sale of their personal information. ' +
        'By checking this box, you are exercising this right. Learn more about how we handle your data in our ' +
        (this.options.privacyPolicyUrl ? 
          `<a href="${this.options.privacyPolicyUrl}" target="_blank" rel="noopener noreferrer">Privacy Policy</a>.` : 
          'Privacy Policy.');
      
      ccpaCheckboxContainer.appendChild(ccpaCheckbox);
      ccpaCheckboxContainer.appendChild(ccpaLabel);
      ccpaCheckboxContainer.appendChild(ccpaDescription);
      
      // Add verification timestamp
      const verificationInfo = document.createElement('div');
      verificationInfo.className = 'tb-verified-badge';
      verificationInfo.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="#0891B2" stroke-width="2"/>
        <path d="M8 12L11 15L16 9" stroke="#0891B2" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <span>Your choices will be blockchain-verified for legal compliance</span>`;
      ccpaSection.appendChild(verificationInfo);
      
      ccpaSection.appendChild(ccpaCheckboxContainer);
      form.appendChild(ccpaSection);
    }
    
    // Create buttons
    const buttons = document.createElement('div');
    buttons.className = 'tb-modal-buttons';
    
    const cancelButton = document.createElement('button');
    cancelButton.className = 'tb-button tb-button-secondary';
    cancelButton.textContent = 'Cancel';
    cancelButton.type = 'button';
    cancelButton.addEventListener('click', () => {
      if (this.onCancelCallback) this.onCancelCallback();
    });
    
    const saveButton = document.createElement('button');
    saveButton.className = 'tb-button tb-button-primary';
    saveButton.textContent = 'Save Preferences';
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
        doNotSell: formData.get('doNotSell') === 'on'
      };
      
      // Get all selected purposes
      this.options.purposes?.forEach(purpose => {
        if (formData.get(`purposes-${purpose.id}`)) {
          consent.purposes.push(purpose.id);
        }
      });
      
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
   * - CCPA section styling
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
      
      .tb-section-title {
        color: ${primaryColor};
        margin-bottom: 10px;
      }
      
      /* CCPA specific styling */
      .tb-ccpa-section {
        border: 1px solid #e5e7eb;
        border-radius: 6px;
        padding: 12px;
        background-color: #f9fafb;
        margin-top: 12px;
        margin-bottom: 12px;
      }
      
      .tb-ccpa-toggle {
        font-weight: 700;
        color: ${primaryColor};
      }
      
      .tb-button-primary {
        background-color: ${primaryColor};
        color: white;
        border: none;
        padding: 8px 16px;
        border-radius: 4px;
        font-weight: 500;
        cursor: pointer;
      }
      
      .tb-button-primary:hover {
        background-color: ${primaryColorHover};
      }
      
      .tb-privacy-policy a {
        color: ${primaryColor};
        text-decoration: none;
      }
      
      .tb-privacy-policy a:hover {
        text-decoration: underline;
      }
        align-items: center;
        margin-bottom: 16px;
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
      
      .tb-modal-description {
        margin-bottom: 20px;
        line-height: 1.5;
      }
      
      .tb-consent-section {
        margin-bottom: 24px;
      }
      
      .tb-section-title {
        font-size: 16px;
        margin-bottom: 12px;
        font-weight: 600;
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
        background-color: #0070f3;
        color: white;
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
        color: #0070f3;
        text-decoration: underline;
      }
      
      .tb-theme-dark .tb-privacy-policy a {
        color: #3291ff;
      }
      
      .tb-ccpa-section {
        margin-top: 20px;
        padding-top: 20px;
        border-top: 1px solid #eee;
      }
      
      .tb-theme-dark .tb-ccpa-section {
        border-top-color: #444;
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
  autoDetectRegulation?: boolean;  // enable geolocation-based regulation detection
  apiUrl?: string;  // api endpoint for geolocation detection
  regulation?: 'GDPR' | 'CCPA' | 'CPRA' | 'LGPD' | 'PIPEDA';  // override detected regulation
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
  regulation?: string;  // detected or specified regulation
  jurisdiction?: string;  // detected jurisdiction
}