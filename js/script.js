const carousel = document.querySelector("[data-carousel]");

if (carousel) {
    const track = carousel.querySelector("[data-carousel-track]");
    const slides = Array.from(track.children);
    const previousButton = carousel.querySelector("[data-carousel-previous]");
    const nextButton = carousel.querySelector("[data-carousel-next]");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const autoplayDelay = 7000;
    let activeSlide = 0;
    let autoplay;

    const showSlide = (index) => {
        activeSlide = (index + slides.length) % slides.length;
        track.style.transform = `translateX(-${activeSlide * 100}%)`;

        slides.forEach((slide, slideIndex) => {
            slide.setAttribute("aria-hidden", String(slideIndex !== activeSlide));
        });
    };

    const startAutoplay = () => {
        window.clearInterval(autoplay);

        if (!reducedMotion.matches) {
            autoplay = window.setInterval(() => {
                showSlide(activeSlide + 1);
            }, autoplayDelay);
        }
    };

    previousButton.addEventListener("click", () => {
        showSlide(activeSlide - 1);
        startAutoplay();
    });

    nextButton.addEventListener("click", () => {
        showSlide(activeSlide + 1);
        startAutoplay();
    });

    reducedMotion.addEventListener("change", startAutoplay);

    startAutoplay();
}
