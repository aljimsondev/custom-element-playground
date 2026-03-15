class ShuffleContent extends HTMLElement {
  shuffleState = {};
  shuffleConfig = {};
  shuffleInterval = null;
  constructor() {
    super();
    this.enable = this.dataset.enable;
    this.swiperSlideInnerHtml = this.innerHTML;
    this.shuffleInterval = null;
    this.isShuffled = false;
    this.originalOrder = [];
    this.gridItemMap = new Map();
  }

  connectedCallback() {
    // Initialize shuffle
    this.init();
  }

  parseShuffleConfig() {
    const duration = parseInt(this.dataset.shuffleDuration) || 5;

    const config = {
      enabled: this.dataset.enableShuffle === 'true',
      shuffleMap: [],
      duration: duration * 1000, // in milliseconds
      autoShuffle: this.dataset.autoShuffle === 'true',
      animation: this.dataset.animation,
    };

    if (this.dataset.shuffleMap) {
      config.shuffleMap = JSON.parse(this.dataset.shuffleMap);
    }

    return config;
  }

  init() {
    this.shuffleConfig = this.parseShuffleConfig();
    this.setOrder();
    if (this.enable == 'true') {
      let width = window.innerWidth;
      window.addEventListener('resize', () => {
        const newWidth = window.innerWidth;
        if (newWidth <= 767 && width > 767) {
          this.actionOnMobile();
          this.removeShuffle();
        }
        if (newWidth > 767 && width <= 767) {
          this.actionOutMobile();
          this.shuffle();
        }
        width = newWidth;
      });
      if (width <= 576) {
        this.actionOnMobile();
        this.removeShuffle();
      } else {
        this.actionOutMobile();
        this.shuffle();
      }
    }
  }

  actionOnMobile() {
    this.classList.add('swiper');
    const html = this.swiperSlideInnerHtml.replaceAll(
      'section__block',
      'swiper-slide',
    );
    const wrapper = `<div class='swiper-wrapper'>${html}</div> <div
    class="swiper-pagination  ${
      this.enable && this.dataset.mobile != 1.5 ? 'flex' : 'hidden'
    } px-15 lh-1 bottom-30 justify-content-center"
    style="--swiper-pagination-bottom: 3rem;--swiper-pagination-position: static;"
  ></div> `;
    this.innerHTML = wrapper;
    this.initSlide();
  }
  actionOutMobile() {
    if (this.classList.contains('swiper')) {
      this.classList.remove('swiper');
      this.innerHTML = this.swiperSlideInnerHtml;
    }
  }

  /**
   * Group elements by shuffle group ID
   * [1,0,1,0] -> Group 1: [0, 2], Group 0: [1, 3] (0 = no shuffle)
   * [1,2,1,2] -> Group 1: [0, 2], Group 2: [1, 3]
   */
  groupElementsByShuffleMap(shuffleMap) {
    const groups = {};
    const items = this.querySelectorAll('[data-shuffle-item]');

    items.forEach((item, index) => {
      const groupId = shuffleMap[index] || 0;
      if (groupId === 0) return; // Skip non-shuffled items

      if (!groups[groupId]) {
        groups[groupId] = [];
      }
      groups[groupId].push(index);
    });

    return groups;
  }

  shuffle() {
    if (!this.shuffleConfig.enabled) return;

    const shuffleMap = this.shuffleConfig.shuffleMap;
    const group = this.groupElementsByShuffleMap(shuffleMap);

    this.shuffleInterval = setInterval(() => {
      Object.entries(group).forEach(([key, map]) => {
        this.shuffleState[key] = !this.shuffleState[key];

        // Use original or reversed based on state
        const orderArr = this.shuffleState[key] ? [...map].reverse() : map;

        this.shuffleItem(map, orderArr);
      });
    }, this.shuffleConfig.duration);
  }

  removeShuffle() {
    if (!this.shuffleInterval) return;

    clearInterval(this.shuffleInterval);
  }
  shuffleItem(indexes = [], reveseIndex = []) {
    const animation = this.shuffleConfig.animation;

    indexes.forEach((newIndex, index) => {
      const item = this.querySelector(
        `[data-shuffle-item][data-index="${newIndex}"]`,
      );
      const swapItem = this.querySelector(
        `[data-shuffle-item][data-index="${reveseIndex[index]}"]`,
      );
      // console.log(`Index: ${newIndex} => New Index: ${reveseIndex[index]}`);

      this.animate(item, swapItem);

      setTimeout(() => {
        // Temporarily disable transitions to avoid order animation
        item.style.transition = 'none';

        // Apply order change AFTER animation completes
        if (animation !== 'swap') {
          item.style.order = reveseIndex[index];
        }

        // Re-enable transitions after the change
        setTimeout(() => {
          item.style.transition = '';
          this.unMountAnimation(item);
        }, 10);
      }, 500);
    });
  }

  animate(item, swapItem) {
    const animation = this.shuffleConfig.animation;

    switch (animation) {
      case 'swap':
        return this.translateItemPosition(item, swapItem);
      case 'fade-in':
        return item.classList.add('fade-in');
      default:
        return item.classList.add('flip');
    }
  }

  unMountAnimation(item) {
    item.classList.remove('fade-in');
    item.classList.remove('flip');
  }

  setOrder() {
    const shuffleItem = this.querySelectorAll('[data-shuffle-item]');
    shuffleItem.forEach((item, index) => {
      item.setAttribute('data-index', index);
      item.style.order = index;
    });
  }
  disconnectedCallback() {
    if (this.shuffleInterval) {
      clearInterval(this.shuffleInterval);
    }
  }
  translateItemPosition(itemA, itemB) {
    const itemARect = itemA.getBoundingClientRect();
    const itemBRect = itemB.getBoundingClientRect();
    // Calculate the distance each item needs to move
    const deltaX_A = itemBRect.left - itemARect.left;
    const deltaY_A = itemBRect.top - itemARect.top;

    const deltaX_B = itemARect.left - itemBRect.left;
    const deltaY_B = itemARect.top - itemBRect.top;

    // Apply transforms to both items
    itemA.style.transform = `translate(${deltaX_A}px, ${deltaY_A}px)`;
    itemB.style.transform = `translate(${deltaX_B}px, ${deltaY_B}px)`;
  }
}

customElements.define('shuffle-content', ShuffleContent);
