(() => {
    const carousel = document.querySelector(".carousel");
    const track = carousel.querySelector(".carousel__track");
    const slides = Array.from(track.children);
    const dotsContainer = carousel.querySelector(".carousel__dots");
    const previousButton = carousel.querySelector(".carousel__arrow--previous");
    const nextButton = carousel.querySelector(".carousel__arrow--next");

    let currentIndex = 0;
    let visibleCount = getVisibleCount();
    let autoplayTimer = null;
    let resizeTimer = null;
    let isHovered = false;

    function getVisibleCount() {
        if (window.innerWidth < 480) return 1;
        if (window.innerWidth < 768) return 2;
        if (window.innerWidth <= 1024) return 3;
        return 4;
    }

    function getMaxIndex() {
        return Math.max(0, slides.length - visibleCount);
    }

    function renderDots() {
        const pageCount = Math.ceil(slides.length / visibleCount);
        const fragment = document.createDocumentFragment();

        for (let page = 0; page < pageCount; page += 1) {
            const dot = document.createElement("button");
            dot.className = "carousel__dot";
            dot.type = "button";
            dot.dataset.page = String(page);
            dot.setAttribute("aria-label", `跳转到第 ${page + 1} 组景点`);
            fragment.appendChild(dot);
        }

        dotsContainer.replaceChildren(fragment);
        updateActiveDot();
    }

    function updateActiveDot() {
        const activePage = Math.min(
            Math.floor(currentIndex / visibleCount),
            Math.ceil(slides.length / visibleCount) - 1
        );

        Array.from(dotsContainer.children).forEach((dot, page) => {
            dot.setAttribute("aria-current", String(page === activePage));
        });
    }

    function updatePosition() {
        const cardWidth = slides[0].getBoundingClientRect().width;
        const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
        const offset = currentIndex * (cardWidth + gap);

        track.style.transform = `translateX(-${offset}px)`;
        updateActiveDot();
    }

    function goTo(index) {
        currentIndex = Math.max(0, Math.min(index, getMaxIndex()));
        updatePosition();
    }

    function showNext() {
        goTo(currentIndex >= getMaxIndex() ? 0 : currentIndex + 1);
    }

    function showPrevious() {
        goTo(currentIndex <= 0 ? getMaxIndex() : currentIndex - 1);
    }

    function stopAutoplay() {
        if (autoplayTimer !== null) {
            window.clearInterval(autoplayTimer);
            autoplayTimer = null;
        }
    }

    function startAutoplay() {
        if (
            autoplayTimer !== null ||
            isHovered ||
            document.hidden ||
            slides.length <= visibleCount
        ) {
            return;
        }

        autoplayTimer = window.setInterval(showNext, 3000);
    }

    previousButton.addEventListener("click", showPrevious);
    nextButton.addEventListener("click", showNext);

    dotsContainer.addEventListener("click", (event) => {
        const dot = event.target.closest(".carousel__dot");
        if (!dot || !dotsContainer.contains(dot)) return;

        goTo(Math.min(Number(dot.dataset.page) * visibleCount, getMaxIndex()));
    });

    carousel.addEventListener("mouseenter", () => {
        isHovered = true;
        stopAutoplay();
    });

    carousel.addEventListener("mouseleave", () => {
        isHovered = false;
        startAutoplay();
    });

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            stopAutoplay();
        } else {
            startAutoplay();
        }
    });

    window.addEventListener("resize", () => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
            const nextVisibleCount = getVisibleCount();

            if (nextVisibleCount !== visibleCount) {
                visibleCount = nextVisibleCount;
                currentIndex = 0;
                renderDots();
            } else {
                currentIndex = Math.min(currentIndex, getMaxIndex());
            }

            updatePosition();
        }, 150);
    });

    window.addEventListener("pagehide", () => {
        stopAutoplay();
        window.clearTimeout(resizeTimer);
    });

    window.addEventListener("pageshow", startAutoplay);

    renderDots();
    updatePosition();
    startAutoplay();
})();
