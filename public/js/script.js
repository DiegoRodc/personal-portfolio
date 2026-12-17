
/* =========================
   DROPDOWN NAVIGATION
========================= */

const dropdowns = document.querySelectorAll(".dropdown");

const isTouchDevice = window.matchMedia("(hover: none)").matches;


/* Mobile: open and close dropdowns with taps */

dropdowns.forEach((dropdown) => {

    const button = dropdown.querySelector(".dropdown-toggle");

    button.addEventListener("click", (event) => {

        if (!isTouchDevice) {
            return;
        }

        event.stopPropagation();

        const isOpen = dropdown.classList.contains("open");

        closeAllDropdowns();

        if (!isOpen) {
            dropdown.classList.add("open");
            button.setAttribute("aria-expanded", "true");
        }

    });

});


/* Close all dropdowns */

function closeAllDropdowns() {

    dropdowns.forEach((dropdown) => {

        dropdown.classList.remove("open");

        dropdown
            .querySelector(".dropdown-toggle")
            .setAttribute("aria-expanded", "false");

    });

}


/* Close dropdowns when clicking outside */

document.addEventListener("click", (event) => {

    if (!event.target.closest(".dropdown")) {
        closeAllDropdowns();
    }

});


/* Close dropdowns when pressing Escape */

document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {
        closeAllDropdowns();
    }

});


/* Close dropdowns after selecting a link */

document.querySelectorAll(".dropdown-menu a").forEach((link) => {

    link.addEventListener("click", () => {
        closeAllDropdowns();
    });

});


/* =========================
   HEADER SCROLL EFFECT
========================= */

const navbar = document.querySelector(".navbar");


function updateNavbar() {

    if (window.scrollY > 30) {

        navbar.classList.add("scrolled");

    } else {

        navbar.classList.remove("scrolled");

    }

}


/* Detect scrolling */

window.addEventListener("scroll", updateNavbar, {
    passive: true
});


/* Check initial position when page loads */

updateNavbar();

/* =========================
   IMAGE VIEWER (LIGHTBOX)
   Links with class "image-expand" open their image
   full screen on the same page. Without JavaScript
   they still open the image directly.
========================= */

const expandLinks = document.querySelectorAll(".image-expand");

if (expandLinks.length && typeof HTMLDialogElement === "function") {

    const viewer = document.createElement("dialog");
    viewer.className = "lightbox";
    viewer.setAttribute("aria-label", "Image viewer");

    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "lightbox-close";
    closeButton.textContent = "Close ✕";

    const figure = document.createElement("figure");
    const viewerImage = document.createElement("img");
    const caption = document.createElement("figcaption");
    figure.append(viewerImage, caption);
    viewer.append(closeButton, figure);
    document.body.append(viewer);

    let lastLink = null;

    expandLinks.forEach((link) => {
        link.addEventListener("click", (event) => {
            event.preventDefault();
            const thumb = link.querySelector("img");
            lastLink = link;
            viewerImage.src = link.href;
            viewerImage.alt = thumb ? thumb.alt : "";
            caption.textContent = thumb ? thumb.alt : "";
            document.documentElement.classList.add("lightbox-open");
            viewer.showModal();
            closeButton.focus();
        });
    });

    closeButton.addEventListener("click", () => viewer.close());

    /* Clicking the dark area around the image closes the viewer */
    viewer.addEventListener("click", (event) => {
        if (event.target === viewer || event.target === figure) {
            viewer.close();
        }
    });

    /* Escape closes it natively; restore scrolling and focus either way */
    viewer.addEventListener("close", () => {
        document.documentElement.classList.remove("lightbox-open");
        viewerImage.removeAttribute("src");
        if (lastLink) {
            lastLink.focus();
        }
    });

}
