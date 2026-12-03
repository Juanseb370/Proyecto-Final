const scrollCamera = document.querySelector("[data-scroll-camera]");

if (scrollCamera) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let updatePending = false;
    let pointerUpdatePending = false;
    let pointerX = 0;
    let pointerY = 0;

    // Convierte el avance por la página en un recorrido de -90 a 90 px para la cámara.
    // Si se prefiere movimiento reducido, la deja centrada.
    const updateCameraPosition = () => {
        const scrollableDistance = document.documentElement.scrollHeight - window.innerHeight;
        const scrollProgress = scrollableDistance > 0
            ? Math.min(Math.max(window.scrollY / scrollableDistance, 0), 1)
            : 0;
        const verticalOffset = reducedMotion.matches ? 0 : (scrollProgress - 0.5) * 180;

        // El desplazamiento proporcional hace que la cámara acompañe el scroll en ambas direcciones.
        scrollCamera.style.setProperty("--camera-scroll-y", `${verticalOffset}px`);
        updatePending = false;
    };

    // Agrupa eventos de scroll y resize: como máximo calcula la posición una vez por frame.
    const scheduleCameraUpdate = () => {
        if (!updatePending) {
            updatePending = true;
            window.requestAnimationFrame(updateCameraPosition);
        }
    };

    const resetCameraFocus = () => {
        scrollCamera.style.setProperty("--camera-lens-x", "0px");
        scrollCamera.style.setProperty("--camera-lens-y", "0px");
        scrollCamera.style.setProperty("--camera-tilt-x", "0deg");
        scrollCamera.style.setProperty("--camera-tilt-y", "0deg");
    };

    // Limita el movimiento del lente al centro de la cámara y calcula una inclinación leve.
    // CSS usa estos valores para trasladar el lente y dar perspectiva al dibujo SVG.
    const updateCameraFocus = () => {
        const bounds = scrollCamera.getBoundingClientRect();
        const lensX = Math.min(Math.max((pointerX - bounds.left - bounds.width / 2) / (bounds.width / 2), -1), 1);
        const lensY = Math.min(Math.max((pointerY - bounds.top - bounds.height / 2) / (bounds.height / 2), -1), 1);
        const screenX = (pointerX / window.innerWidth - 0.5) * 2;
        const screenY = (pointerY / window.innerHeight - 0.5) * 2;

        scrollCamera.style.setProperty("--camera-lens-x", `${lensX * 13}px`);
        scrollCamera.style.setProperty("--camera-lens-y", `${lensY * 13}px`);
        scrollCamera.style.setProperty("--camera-tilt-x", `${screenY * -5}deg`);
        scrollCamera.style.setProperty("--camera-tilt-y", `${screenX * 7}deg`);
        pointerUpdatePending = false;
    };

    window.addEventListener("pointermove", (event) => {
        if (reducedMotion.matches || event.pointerType === "touch") return;

        pointerX = event.clientX;
        pointerY = event.clientY;

        if (!pointerUpdatePending) {
            pointerUpdatePending = true;
            window.requestAnimationFrame(updateCameraFocus);
        }
    }, { passive: true });

    document.documentElement.addEventListener("pointerleave", resetCameraFocus);
    window.addEventListener("blur", resetCameraFocus);
    window.addEventListener("scroll", scheduleCameraUpdate, { passive: true });
    window.addEventListener("resize", scheduleCameraUpdate);
    reducedMotion.addEventListener("change", () => {
        scheduleCameraUpdate();
        if (reducedMotion.matches) resetCameraFocus();
    });
    updateCameraPosition();
}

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
