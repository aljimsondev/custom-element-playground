class SlideShow extends HTMLElement {
  swiper;
  slideshowInnerHTML;
  constructor() {
    super();
  }

  init() {
    this.classList = 'swiper slideshow';
    this.slideshowInnerHTML = this.innerHTML;
    this.swiper = new Swiper({ direction: 'horizontal', loop: true });
    this.createWrapper();
  }
  connectedCallback() {
    this.init();
  }
  createWrapper() {
    this.innerHTML = `
    <div class="swiper-wrapper">${this.slideshowInnerHTML}</div>
    `;
  }
}

customElements.define('slideshow-element', SlideShow);
