class SlideSection extends HTMLElement {
  constructor() {
    super();
    this.globalSlide = null;
    this.init();
  }

  init() {
    if (document.body.classList.contains('index')) {
      let pos = window.pageYOffset;
      if (pos > 0 || document.body.classList.contains('swiper-lazy')) {
        this.initSlide();
      } else {
        if (this.classList.contains('lazy-loading-swiper-before')) {
          this.initSlide();
        } else {
          this.classList.add('lazy-loading-swiper-after');
        }
      }
    } else {
      this.initSlide();
    }
  }

  // Helper function to update active-index-display with retry mechanism
  updateActiveIndexDisplay(element, index, retries = 3) {
    const activeIndexDisplay = element.querySelector('.active-index-display');
    if (activeIndexDisplay) {
      activeIndexDisplay.innerHTML = index;
      return true;
    } else if (retries > 0) {
      // Retry after a short delay if element not found
      setTimeout(() => {
        this.updateActiveIndexDisplay(element, index, retries - 1);
      }, 50);
    }
    return false;
  }

  initSlide() {
    const _this = this;
    var autoplaying = _this?.dataset.autoplay === 'true';
    const loop = _this?.dataset.loop === 'true';
    const itemDesktop = _this?.dataset.desktop ? _this?.dataset.desktop : 4;
    var itemTablet = _this?.dataset.tablet ? _this?.dataset.tablet : '';
    const itemMobile = _this?.dataset.mobile ? _this?.dataset.mobile : 1;
    const direction = _this?.dataset.direction
      ? _this?.dataset.direction
      : 'horizontal';
    var autoplaySpeed = _this?.dataset.autoplaySpeed
      ? _this?.dataset.autoplaySpeed * 1000
      : 3000;
    var speed = _this?.dataset.speed ? _this?.dataset.speed : 400;
    const effect = _this?.dataset.effect ? _this?.dataset.effect : 'slide';
    const row = _this?.dataset.row ? _this?.dataset.row : 1;
    var spacing = _this?.dataset.spacing ? _this?.dataset.spacing : 30;
    const progressbar = _this?.dataset.paginationProgressbar === 'true';
    const autoItem = _this?.dataset.itemMobile === 'true';
    const autoHeight = _this?.dataset.autoHeight === 'true';
    const paginationCustom = _this?.dataset.customPagination;
    const slideShow = _this?.dataset.slideshow === 'true';
    const revealSlideshow = _this?.dataset.revealSlideshow === 'true';
    const customNavigation = _this?.dataset.customNavigation === 'true';
    const customPrev = _this?.dataset.customPrev;
    const customNext = _this?.dataset.customNext;
    const arrowCenterimage = _this?.dataset.arrowCenterimage
      ? _this?.dataset.arrowCenterimage
      : 0;
    spacing = Number(spacing);
    autoplaySpeed = Number(autoplaySpeed);
    speed = Number(speed);
    if (autoplaying) {
      autoplaying = { delay: autoplaySpeed };
    }
    if (!itemTablet) {
      if (itemDesktop < 2) {
        itemTablet = 1;
      } else if (itemDesktop < 3) {
        itemTablet = 2;
      } else {
        itemTablet = 3;
      }
    }
    if (direction == 'vertical') {
      _this.style.maxHeight = _this.offsetHeight + 'px';
    }
    this.globalSlide = new Swiper(_this, {
      slidesPerView: autoItem ? 'auto' : itemMobile,
      spaceBetween: spacing >= 15 ? 15 : spacing,
      autoplay: autoplaying,
      direction: direction,
      loop: loop,
      effect: effect,
      autoHeight: autoHeight,
      speed: speed,
      watchSlidesProgress: true,
      watchSlidesVisibility: true,
      centeredSlides: false,
      grabCursor: true,
      grid: {
        rows: row,
        fill: 'row',
      },
      navigation: {
        nextEl: customNavigation
          ? document.querySelector(`.${customNext}`)
          : _this.querySelector('.swiper-button-next'),
        prevEl: customNavigation
          ? document.querySelector(`.${customPrev}`)
          : _this.querySelector('.swiper-button-prev'),
      },
      pagination: {
        clickable: true,
        el:
          paginationCustom == undefined
            ? _this.querySelector('.parent-pagination') ||
              _this.querySelector('.swiper-pagination')
            : _this.querySelector(`.${paginationCustom}`),
        type: progressbar ? 'progressbar' : 'bullets',
      },
      breakpoints: {
        768: {
          slidesPerView: itemTablet,
          spaceBetween: spacing >= 30 ? 30 : spacing,
          type: progressbar ? 'progressbar' : 'bullets',
          autoHeight: false,
          centeredSlides: false,
        },
        1025: {
          slidesPerView: itemDesktop,
          spaceBetween: spacing,
          type: progressbar ? 'progressbar' : 'bullets',
          autoHeight: false,
          centeredSlides: slideShow && itemDesktop == 1.5 ? true : false,
        },
      },
      thumbs: {
        swiper: this.thumbnailSlide ? this.thumbnailSlide : null,
      },

      on: {
        init: function (e) {
          var sec__tiktok = _this.closest('.sec__tiktok-video');
          e.autoplay.stop();
          if (_this?.dataset.autoplay === 'true') {
            Motion.inView(
              _this,
              async () => {
                e.autoplay.start();
              },
              { margin: '0px 0px -50px 0px' },
            );
          }

          if (sec__tiktok) {
            _this.initSecTiktok(sec__tiktok);
            window.addEventListener('resize', function () {
              setTimeout(() => {
                _this.initSecTiktok(sec__tiktok);
              }, 150);
            });
          }
          if (arrowCenterimage) {
            var items_slide = _this.querySelectorAll(
              '.product-item__media--ratio',
            );
            if (items_slide.length != 0) {
              var oH = [];
              items_slide.forEach((e) => {
                oH.push(e.offsetHeight / 2);
              });
              var max = Math.max(...oH);
              var arrowsOffset = '--arrows-offset-top: ' + max + 'px';
              if (_this.querySelectorAll('.swiper-arrow')) {
                _this.querySelectorAll('.swiper-arrow').forEach((arrow) => {
                  arrow.setAttribute('style', arrowsOffset);
                });
              }
            }
          }
          var video = _this.querySelector('video.slideshow');
          if (video) {
            const handleIntersection = (entries, observer) => {
              if (!entries[0].isIntersecting) return;
              observer.unobserve(_this);
              const videos = _this.querySelectorAll('video');
              videos.forEach((video) => {
                const dataSrc = video.dataset.src;
                if (dataSrc) {
                  video.src = dataSrc;
                  video.removeAttribute('data-src');
                }
              });
            };
            new IntersectionObserver(handleIntersection.bind(_this), {
              rootMargin: '0px 0px 200px 0px',
            }).observe(_this);
          }
        },
        slideChange: function (swiper) {
          const index_currentSlide = this.realIndex + 1;
          if (_this.closest('.sec__testimonials-single')) {
            const allDots = _this
              .closest('.sec__testimonials-single')
              .querySelectorAll(`single-item`);
            allDots.forEach((dot) => {
              dot.classList.remove('active');
            });
            _this
              .closest('.sec__testimonials-single')
              .querySelector(
                ".testimonials-author-image[data-position='" +
                  index_currentSlide +
                  "']",
              )
              .classList.add('active');
          }
        },
        slideChangeTransitionStart: function () {
          if (!slideShow) return;
          const currentSlide = this.slides[this.activeIndex];
          currentSlide
            .querySelectorAll('motion-element')
            .forEach(async (motion) => {
              await motion.preInitialize();
            });
        },
        slideChangeTransitionEnd: function () {
          if (!slideShow) return;
          const currentSlide = this.slides[this.activeIndex];
          currentSlide
            .querySelectorAll('motion-element')
            .forEach(async (motion) => {
              (motion.classList.remove('animate-delay'),
                await motion.initialize());
            });

          // Additional backup: update after transition completes
          const index_currentSlide = this.realIndex + 1;
          const activeIndexDisplay = _this.querySelector(
            '.active-index-display',
          );
          if (activeIndexDisplay) {
            activeIndexDisplay.innerHTML = index_currentSlide;
          } else {
            // Retry if element not found (for lazy loaded sliders)
            setTimeout(() => {
              const retryDisplay = _this.querySelector('.active-index-display');
              if (retryDisplay) {
                retryDisplay.innerHTML = index_currentSlide;
              }
            }, 50);
          }
        },
        afterInit: function () {
          if (slideShow && revealSlideshow && itemDesktop <= 3) {
            _this.duplicateSlides(this);
          }
        },
        touchMove: function (swiper, event) {
          const innerWidth = event.view.innerWidth;
          const swiperMedia =
            swiper.el.classList.contains('swiper-popup-media');
          const slidePopup = document.querySelector('slide-section-popup');
          if (slidePopup && swiperMedia && innerWidth > 767) {
            slidePopup.swiper.allowTouchMove = false;
            slidePopup.swiper.unsetGrabCursor();
          }
        },
        touchEnd: function (swiper, event) {
          const innerWidth = event.view.innerWidth;
          const swiperMedia =
            swiper.el.classList.contains('swiper-popup-media');
          const slidePopup = document.querySelector('slide-section-popup');
          if (!swiperMedia) return;
          if (slidePopup && innerWidth > 767) {
            slidePopup.swiper.allowTouchMove = true;
            slidePopup.swiper.setGrabCursor();
          }
        },
      },
    });
  }

  duplicateSlides(swiper) {
    const _this = this;
    const swiperWrapper = _this.querySelector('.swiper-wrapper');
    const originalSlides = swiperWrapper.querySelectorAll('.swiper-slide');
    const paginationEl = _this.querySelector('.swiper-pagination');
    if (paginationEl) {
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          if (mutation.type === 'childList') {
            mutation.addedNodes.forEach((node) => {
              if (
                node.nodeType === 1 &&
                node.classList.contains('swiper-pagination-bullet')
              ) {
                const allBullets = paginationEl.querySelectorAll(
                  '.swiper-pagination-bullet',
                );
                const bulletIndex = Array.from(allBullets).indexOf(node);
                if (bulletIndex >= originalSlides.length) {
                  node.classList.add('swiper-pagination-duplicate');
                }
              }
            });
          }
        });
        observer.disconnect();
      });

      observer.observe(paginationEl, { childList: true });
    }

    originalSlides.forEach((slide) => {
      const clonedSlide = slide.cloneNode(true);
      clonedSlide.classList.add('swiper-slide-duplicate');
      swiperWrapper.appendChild(clonedSlide);
    });

    swiper.update();
  }

  initSecTiktok(sec) {
    sec.querySelectorAll('.swiper-slide').forEach((arrow) => {
      const tiktok = arrow.querySelector('.section_tiktok-image');
      let width = '--item-width: ' + arrow.offsetWidth;
      tiktok.setAttribute('style', width);
    });
  }
}
customElements.define('slide-section', SlideSection);

class SlideSectionPagination extends HTMLElement {
  slideSection = null;
  nextBtnSelector = '.custom-swiper-button-next';
  prevBtnSelector = '.custom-swiper-button-prev';
  contentShownIndexLabelSelector = '.custom-swiper-content-index-label';
  contentTotalSlidesSelector = '.custom-swiper-content-total-slides';
  swiper = null;
  constructor() {
    super();
  }

  connectedCallback() {
    // Wait for parent slide-section to have its swiper ready
    customElements.whenDefined('slide-section').then(() => {
      const slideSection = this.closest('slide-section');
      if (!slideSection) return;
      this.waitForSwiper(slideSection);
    });
  }

  waitForSwiper(slideSection) {
    // If swiper already initialized
    if (slideSection.globalSlide) {
      this.initSwiper(slideSection.globalSlide);
      return;
    }

    // Poll until swiper is ready (handles lazy init)
    const interval = setInterval(() => {
      if (slideSection.globalSlide) {
        clearInterval(interval);
        this.initSwiper(slideSection.globalSlide);
      }
    }, 100);

    // Safety timeout — stop polling after 10s
    setTimeout(() => clearInterval(interval), 10000);
  }

  initSwiper(swiper) {
    this.swiper = swiper;
    this.updateRender();
    this.setupListener();
    this.updateTotalSlides();
    this.setupSwiperEvents();
  }

  setupSwiperEvents() {
    if (!this.swiper) return;

    this.swiper.on('slideChangeTransitionEnd', () => {
      this.updateRender();
    });

    this.swiper.on('touchEnd', () => {
      requestAnimationFrame(() => {
        this.updateRender();
      });
    });

    this.swiper.on('breakpoint', () => {
      this.updateRender();
    });
  }

  updateRender(swiper) {
    const prevBtn = this.querySelector(this.prevBtnSelector);
    const nextBtn = this.querySelector(this.nextBtnSelector);
    const _swiper = swiper || this.swiper;

    if (_swiper.isBeginning) {
      prevBtn.setAttribute('disabled', true);
    } else {
      prevBtn.removeAttribute('disabled');
    }
    if (_swiper.isEnd) {
      nextBtn.setAttribute('disabled', true);
    } else {
      nextBtn.removeAttribute('disabled');
    }

    this.updateContentShownLabel();
  }

  updateTotalSlides() {
    if (!this.swiper) return false;

    const labelContainer = this.querySelector(this.contentTotalSlidesSelector);

    labelContainer.textContent = this.swiper.slides.length;
  }

  updateContentShownLabel() {
    if (!this.swiper) return;

    const index = this.swiper.realIndex;
    const contentShown = parseInt(this.swiper.params?.slidesPerView);

    const totalContentShown = contentShown + index;

    const labelContainer = this.querySelector(
      this.contentShownIndexLabelSelector,
    );

    labelContainer.textContent = totalContentShown;
  }

  setupListener() {
    this.addEventListener('click', (e) => {
      const nextBtn = e.target.closest(this.nextBtnSelector);

      const prevBtn = e.target.closest(this.prevBtnSelector);

      if (nextBtn) {
        this.handleNext();
      }
      if (prevBtn) {
        this.handlePrev();
      }
    });
  }

  handleNext() {
    if (!this.swiper) return;

    this.swiper.slideNext();
    this.updateRender();
  }

  handlePrev() {
    if (!this.swiper) return;

    this.swiper.slidePrev();
    this.updateRender();
  }
}
customElements.define('slide-section-pagination', SlideSectionPagination);
