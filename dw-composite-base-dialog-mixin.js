import { adoptStyles } from '@dreamworld/pwa-helpers/lit.js';

/**
 * Purpose: Costimzes renderRoot of element & proxies attribute of element to host element.
 * @param {Object} baseElement Base Element
 */
export const DwCompositeBaseDialogMixin = (baseElement) => class DwCompositeBaseDialog extends baseElement {

  static get properties() {
    return {
      /**
       * Input property. Possible values: 'modal', 'fit', 'popover'
       */
      type: { type: String, reflect: true }
    }
  }

  constructor() {
    super();
    this.type = undefined;
    this.mandatoryProps = ['type'];
    this.constantProps = ['type'];
  }

  /**
   * Customize render root of element.
   * It isn't attached to the DOM here because `type` may not be known yet. See `update()`.
   */
  createRenderRoot() {
    this._renderRootEl = document.createElement('div');
    this._renderRootEl.id = 'render-root';
    this._renderRootEl.attachShadow(this.constructor.shadowRootOptions);
    this.attachShadow(this.constructor.shadowRootOptions);
    const renderRoot = this._renderRootEl.shadowRoot;
    adoptStyles(renderRoot, this.constructor.elementStyles)
    return renderRoot;
  }

  /**
   * Attaches "renderRoot" element into this element, only when it's shown from here (e.g. `modal`).
   * `fit` & `popover` are shown elsewhere (`body` / tippy), so they are attached there directly. Attaching here first &
   * moving later breaks session recording tools (e.g. PostHog): dialog goes missing from the recording.
   */
  update(changedProps) {
    if (this.type !== 'fit' && this.type !== 'popover' && this._renderRootEl && !this._renderRootEl.parentNode) {
      this.shadowRoot.appendChild(this._renderRootEl);
    }
    super.update(changedProps);
  }

  /**
   * Sets or Removes attribute to/from "renderRoot" element.
   */
  attributeChangedCallback(name, oldValue, newValue) {
    super.attributeChangedCallback(name, oldValue, newValue);
    if (newValue !== null && newValue !== undefined && name !== 'title') {
      this._renderRootEl && this._renderRootEl.setAttribute(name, newValue);
    } else {
      this._renderRootEl && this._renderRootEl.removeAttribute(name);
    }
  }

  disconnectedCallback() {
    this._renderRootEl && this._renderRootEl.remove();
    super.disconnectedCallback();
  }
}

