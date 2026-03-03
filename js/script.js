$(document).ready(function() {
    const sliders = document.querySelectorAll('.swiper');
    
    sliders.forEach((slider) => {
        if (slider.swiper) return;

        const swiper = new Swiper(slider, {
            loop: true,
            pagination: false,
            navigation: {
                nextEl: slider.querySelector('.swiper-button-next'),
                prevEl: slider.querySelector('.swiper-button-prev'),
            },
            on: {
                init: function() {
                    initCustomPagination(this);
                    
                    // Управление автовоспроизведением через matchMedia
                    const mql = window.matchMedia('(max-width: 767px)');
                    const handleMobileChange = (e) => {
                        if (e.matches) {
                            // Мобильный режим: включаем автовоспроизведение
                            this.params.autoplay = { delay: 3000, disableOnInteraction: false };
                            this.autoplay.start();
                            console.log('Autoplay started on mobile');
                        } else {
                            // Десктоп: отключаем автовоспроизведение
                            this.params.autoplay = false;
                            this.autoplay.stop();
                            console.log('Autoplay stopped on desktop');
                        }
                    };
                    mql.addListener(handleMobileChange);
                    handleMobileChange(mql); // проверяем сразу
                },
                slideChange: function() {
                    updateCustomPagination(this);
                }
            }
        });

        function initCustomPagination(swiper) {
            const card = swiper.el.closest('.product-card');
            if (!card) return;
            
            const stripesContainer = card.querySelector('.product-card__pagination-stripes');
            if (!stripesContainer) {
                console.warn('Нет контейнера .product-card__pagination-stripes');
                return;
            }
            
            stripesContainer.innerHTML = '';
            
            const realSlidesCount = swiper.el.querySelectorAll('.swiper-slide:not(.swiper-slide-duplicate)').length;
            console.log('Реальное количество слайдов (по DOM):', realSlidesCount);
            
            if (realSlidesCount <= 0) return;

            for (let i = 0; i < realSlidesCount; i++) {
                const stripe = document.createElement('div');
                stripe.className = 'product-card__pagination-stripe';
                stripe.dataset.index = i;
                stripe.addEventListener('click', function(e) {
                    e.stopPropagation();
                    swiper.slideToLoop(i);
                });
                stripesContainer.appendChild(stripe);
            }
            
            updateCustomPagination(swiper);
        }

        function updateCustomPagination(swiper) {
            const card = swiper.el.closest('.product-card');
            if (!card) return;
            
            const stripesContainer = card.querySelector('.product-card__pagination-stripes');
            if (!stripesContainer) return;
            
            const stripes = stripesContainer.querySelectorAll('.product-card__pagination-stripe');
            const realIndex = swiper.realIndex;
            
            stripes.forEach((stripe, idx) => {
                if (idx === realIndex) {
                    stripe.classList.add('active');
                } else {
                    stripe.classList.remove('active');
                }
            });
        }
    });

    // Клик по карточке
    $('.product-card').on('click', function(e) {
        const interactive = '.swiper-button-prev, .swiper-button-next, .product-card__pagination-stripe, .product-card__zoom-arrow, .product-card__like, .product-card__buy-btn, .product-card__calc-btn, .product-card__modification';
        if ($(e.target).closest(interactive).length) return;
        const href = $(this).data('href');
        if (href) window.open(href, '_blank');
    });

    // Лайк
    $('.product-card__like').on('click', function(e) {
        e.stopPropagation();
        const $btn = $(this);
        const $countSpan = $btn.find('.product-card__like-count');
        let currentCount = parseInt($countSpan.text(), 10);
        const isLiked = $btn.data('liked') === true;

        if (isLiked) {
            currentCount--;
            $btn.data('liked', false);
        } else {
            currentCount++;
            $btn.data('liked', true);
        }
        $countSpan.text(currentCount);
    });

    // Fancybox по клику на стрелку зума
    $('.product-card__zoom-arrow').on('click', function(e) {
        e.stopPropagation();
        const $card = $(this).closest('.product-card');
        const images = $card.find('.swiper-slide img').map(function() {
            return { src: this.src };
        }).get();
        if (images.length) $.fancybox.open(images);
    });

    // Предотвращаем всплытие кликов с интерактивных элементов
    $('.swiper-button-prev, .swiper-button-next, .product-card__pagination-stripe, .product-card__zoom-arrow, .product-card__buy-btn, .product-card__calc-btn').on('click', function(e) {
        e.stopPropagation();
    });
});