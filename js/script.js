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

// ---------------------------------------------------------------------------
// Lightbox: muestra fotografías en pantalla completa usando <dialog>.
// El navegador ya resuelve el foco dentro del modal y el cierre con Esc.
// ---------------------------------------------------------------------------

// Fotos de cada colección. Para añadir una, basta con agregar { src, alt } a su lista.
const collections = {
    automotriz: {
        title: "Automotriz & Moto",
        photos: [
            { src: "img/DSC02933.jpg", alt: "Audi negro con franjas rojas en una carretera rodeada de montañas." },
            { src: "img/DSC02950.jpg", alt: "Vista frontal del Audi negro bajo un cielo nublado." },
            { src: "img/DSC03208.jpg", alt: "Audi en movimiento por una carretera con fondo desenfocado." },
            { src: "img/DSC03054.jpg", alt: "Frente del Audi con franjas rojas y montañas al fondo." },
            { src: "img/DSC03040.jpg", alt: "Parte trasera del Audi con alerón en carretera." },
            { src: "img/DSC02370-2.jpg", alt: "Audi negro estacionado frente a un local iluminado de noche." },
            { src: "img/DSC02358.jpg", alt: "Faros encendidos del Audi en un parqueadero nocturno." },
            { src: "img/DSC02357.jpg", alt: "Silueta del Audi con luces azules en la oscuridad." },
            { src: "img/DSC02371.jpg", alt: "Audi visto de frente bajo la luz de un parqueadero." },
            { src: "img/DSC02362.jpg", alt: "Detalle del rin y la mordaza de freno roja." },
            { src: "img/DSC02367-2.jpg", alt: "Luces traseras rojas del Audi encendidas." },
            { src: "img/DSC02368.jpg", alt: "Costado del Audi con la puerta abierta." },
            { src: "img/DSC00173.jpg", alt: "Automóvil avanzando por una calle arborizada." },
            { src: "img/DSC00174.jpg", alt: "Calle sombreada por árboles con un vehículo al fondo." },
        ],
    },
    eventos: {
        title: "Eventos & Bodas",
        photos: [
            { src: "img/DSC00224.jpg", alt: "Grupo de músicos tocando al aire libre con montañas al fondo." },
            { src: "img/DSC00226.jpg", alt: "Cantante con guitarra durante una presentación al aire libre." },
            { src: "img/DSC00282-2.jpg", alt: "Artista cantando bajo luces azules en un escenario." },
            { src: "img/DSC00282.jpg", alt: "Artista con micrófono durante un show en penumbra." },
            { src: "img/DSC00770.jpg", alt: "Letrero iluminado de Calle del Sabor en un evento nocturno." },
            { src: "img/DSC00779.jpg", alt: "Asistentes recorriendo los puestos de una feria callejera." },
            { src: "img/DSC00812.jpg", alt: "Fachada iluminada en neón del restaurante Jacaranda." },
            { src: "img/DSC00819.jpg", alt: "Público frente a la tarima de La Arepería." },
            { src: "img/DSC00820.jpg", alt: "Tarima de La Arepería con luces de colores." },
            { src: "img/DSC00811.jpg", alt: "Figura de dinosaurio inflable entre flores en un evento." },
        ],
    },
    urbano: {
        title: "Urbano & Retrato",
        photos: [
            { src: "img/DSC00783.jpg", alt: "Retrato de una niña de cabello rizado en un espacio urbano." },
            { src: "img/DSC00211.jpg", alt: "Retrato de un hombre con gafas mirando hacia la luz." },
            { src: "img/DSC00277.jpg", alt: "Barbero trabajando en un cliente bajo luces hexagonales." },
            { src: "img/WhatsApp Image 2026-05-28 at 8.55.18 PM.jpeg", alt: "Interior de una barbería con iluminación hexagonal." },
            { src: "img/DSC00280.jpg", alt: "Fachada nocturna de una barbería iluminada." },
            { src: "img/DSC00751.jpg", alt: "Edificio esquinero con el Café Boulevard en la planta baja." },
            { src: "img/DSC00759.jpg", alt: "Torre de Cali con franjas de colores contra el cielo." },
            { src: "img/DSC00760.jpg", alt: "Edificio de arquitectura clásica bajo un cielo nublado." },
            { src: "img/DSC00043.jpg", alt: "Figuras iluminadas de animales en un parque de noche." },
            { src: "img/DSC00167.jpg", alt: "Retrato de un perro blanco con manchas sobre fondo oscuro." },
            { src: "img/IMG_3118.jpg", alt: "Gato de pelo largo sentado en la entrada de una casa." },
        ],
    },
};

const lightbox = document.querySelector("[data-lightbox]");
let openLightbox = () => {};

if (lightbox && typeof lightbox.showModal === "function") {
    const image = lightbox.querySelector("[data-lightbox-image]");
    const caption = lightbox.querySelector("[data-lightbox-caption]");
    const title = lightbox.querySelector("[data-lightbox-title]");
    const counter = lightbox.querySelector("[data-lightbox-counter]");
    const previousButton = lightbox.querySelector("[data-lightbox-prev]");
    const nextButton = lightbox.querySelector("[data-lightbox-next]");
    let photos = [];
    let current = 0;
    let touchStartX = null;

    // Carga en segundo plano la foto anterior y la siguiente para que el cambio sea inmediato.
    const preload = (index) => {
        const photo = photos[(index + photos.length) % photos.length];
        if (photo) new Image().src = photo.src;
    };

    const render = (index) => {
        current = (index + photos.length) % photos.length;
        const photo = photos[current];

        lightbox.classList.add("is-loading");
        image.src = photo.src;
        image.alt = photo.alt;
        caption.textContent = photo.caption || photo.alt;
        counter.textContent = `${current + 1} / ${photos.length}`;

        const single = photos.length < 2;
        previousButton.hidden = single;
        nextButton.hidden = single;

        if (!single) {
            preload(current + 1);
            preload(current - 1);
        }
    };

    image.addEventListener("load", () => lightbox.classList.remove("is-loading"));
    image.addEventListener("error", () => lightbox.classList.remove("is-loading"));

    openLightbox = (photoList, startIndex = 0, galleryTitle = "") => {
        if (!photoList.length) return;
        photos = photoList;
        title.textContent = galleryTitle;
        render(startIndex);
        lightbox.showModal();
        document.body.classList.add("lightbox-open");
    };

    const closeLightbox = () => lightbox.close();

    lightbox.addEventListener("close", () => {
        document.body.classList.remove("lightbox-open");
        image.removeAttribute("src");
    });

    previousButton.addEventListener("click", () => render(current - 1));
    nextButton.addEventListener("click", () => render(current + 1));
    lightbox.querySelector("[data-lightbox-close]").addEventListener("click", closeLightbox);

    // Clic en el fondo oscuro (fuera de la foto y los controles) cierra la galería.
    lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox || event.target.classList.contains("lightbox-stage")) {
            closeLightbox();
        }
    });

    lightbox.addEventListener("keydown", (event) => {
        if (photos.length < 2) return;
        if (event.key === "ArrowLeft") render(current - 1);
        if (event.key === "ArrowRight") render(current + 1);
    });

    // Deslizar con el dedo en pantallas táctiles.
    lightbox.addEventListener("touchstart", (event) => {
        touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });

    lightbox.addEventListener("touchend", (event) => {
        if (touchStartX === null || photos.length < 2) return;
        const distance = event.changedTouches[0].clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(distance) > 50) render(current + (distance < 0 ? 1 : -1));
    });

    // Botones "Ver colección" de cada tarjeta.
    document.querySelectorAll("[data-collection]").forEach((button) => {
        const collection = collections[button.dataset.collection];
        if (!collection) return;

        const count = button.querySelector("[data-collection-count]");
        if (count) count.textContent = `(${collection.photos.length} fotos)`;

        button.addEventListener("click", () => {
            openLightbox(collection.photos, 0, collection.title);
        });
    });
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

    // Abre el carrusel completo en el lightbox, empezando por la foto que se está viendo.
    const carouselPhotos = slides.map((slide) => {
        const slideImage = slide.querySelector("img");
        const slideCaption = slide.querySelector("figcaption");
        return {
            src: slideImage.getAttribute("src"),
            alt: slideImage.alt,
            caption: slideCaption ? slideCaption.textContent.trim() : slideImage.alt,
        };
    });

    const openCarouselLightbox = () => {
        window.clearInterval(autoplay);
        openLightbox(carouselPhotos, activeSlide, "Momentos en foco");
    };

    carousel.querySelector("[data-carousel-zoom]")?.addEventListener("click", openCarouselLightbox);
    track.addEventListener("click", (event) => {
        if (event.target.closest(".carousel-slide img")) openCarouselLightbox();
    });
    lightbox?.addEventListener("close", startAutoplay);

    startAutoplay();
}

// ---------------------------------------------------------------------------
// Formulario local: solo guarda los datos cuando se pulsa el botón.
// ---------------------------------------------------------------------------
const quoteForm = document.querySelector("#quoteForm");

if (quoteForm) {
    const status = quoteForm.querySelector("[data-form-status]");
    const storageKey = "jaw-audiovisual-form-data";
    const fields = Array.from(
        quoteForm.querySelectorAll("input[name], select[name], textarea[name]")
    );

    const isRecord = (value) =>
        typeof value === "object" && value !== null && !Array.isArray(value);

    const saveFormData = () => {
        const formData = Object.fromEntries(
            fields.map((field) => [field.name, field.value])
        );

        let records = [];

        try {
            const storedData = window.localStorage.getItem(storageKey);

            if (storedData) {
                const parsedData = JSON.parse(storedData);

                if (Array.isArray(parsedData)) {
                    if (!parsedData.every(isRecord)) {
                        throw new TypeError("El almacenamiento contiene registros inválidos.");
                    }
                    records = parsedData;
                } else if (isRecord(parsedData)) {
                    records = [parsedData];
                } else {
                    throw new TypeError("El almacenamiento no contiene registros válidos.");
                }
            }
        } catch (error) {
            status.classList.remove("is-success");
            status.textContent =
                "No se pudieron leer los datos guardados; no se modificaron.";
            console.error(
                "No se pudieron leer los registros del formulario en Local Storage.",
                error
            );
            return false;
        }

        try {
            window.localStorage.setItem(
                storageKey,
                JSON.stringify([...records, formData])
            );
            return true;
        } catch (error) {
            status.classList.remove("is-success");
            status.textContent = "No se pudieron guardar los datos en este navegador.";
            console.error(
                "No se pudieron guardar los datos del formulario en Local Storage.",
                error
            );
            return false;
        }
    };

    quoteForm.addEventListener("submit", (event) => {
        event.preventDefault();
        status.classList.remove("is-success");

        if (!fields.some((field) => field.value.trim())) {
            status.textContent = "Escribe algún dato antes de guardarlo.";
            return;
        }

        if (!saveFormData()) return;

        status.classList.add("is-success");
        status.textContent = "Datos guardados en este navegador.";
    });
}
