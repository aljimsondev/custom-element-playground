class RotationContent extends HTMLElement {
  constructor() {
    super();
  }

  connectedCallback() {
    console.log('rendered');
  }
}

customElements.define('rotation-content', RotationContent);
