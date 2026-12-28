const prefersReducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ===== EASTER EGG - FALLING PI DIGITS =====
const PI_CONFIG = {
    PI: "3.1415",
    COUNT: 50,
    DELAY: 80,
    DURATION_MIN: 2,
    DURATION_MAX: 4,
};

/** Creates a single falling digit element and animates it. */
const createFallingDigit = () => {
    const digit = document.createElement("div");
    digit.className = "pi-digit";
    digit.textContent =
        PI_CONFIG.PI[Math.floor(Math.random() * PI_CONFIG.PI.length)];
    digit.style.left = `${Math.random() * window.innerWidth}px`;
    digit.style.top = "-50px";

    const duration =
        PI_CONFIG.DURATION_MIN +
        Math.random() * (PI_CONFIG.DURATION_MAX - PI_CONFIG.DURATION_MIN);
    digit.style.animationDuration = `${duration}s`;

    document.body.appendChild(digit);
    setTimeout(() => digit.remove(), duration * 1000);
};

/** Rain of Pi digits, fired when a level tag is clicked. */
const triggerPiEasterEgg = () => {
    // A screenful of falling glyphs is exactly what reduced-motion opts out of.
    if (prefersReducedMotion()) return;
    for (let i = 0; i < PI_CONFIG.COUNT; i++) {
        setTimeout(createFallingDigit, i * PI_CONFIG.DELAY);
    }
};

const initAnimations = () => {
    document.querySelectorAll(".level-tag").forEach((tag) => {
        tag.removeEventListener("click", triggerPiEasterEgg);
        tag.addEventListener("click", triggerPiEasterEgg);
    });
};

document.addEventListener("astro:page-load", initAnimations);

// ===== PAGE CHANGES =====
// When the clicked link holds the title of the page it opens, the text travels to that heading:
// both get the same view-transition-name, one just before each snapshot.
document.addEventListener("astro:before-preparation", (e) => {
    const link = e.sourceElement;
    // The bar and the menu have their own transitions.
    if (!(link instanceof Element) || link.closest(".global-nav, .menu-overlay")) return;
    const load = e.loader;
    e.loader = async () => {
        await load();
        if (e.defaultPrevented || e.signal.aborted) return;
        const heading = e.newDocument.querySelector("h1");
        const title = heading?.textContent.trim();
        const from = [link, ...link.querySelectorAll("*")].findLast((el) => el.textContent.trim() === title);
        if (!from) return;
        // A name left by a navigation that was cut short would clash with this one.
        document.querySelectorAll("main [style*=view-transition-name]").forEach((el) => { el.style.viewTransitionName = ""; });
        from.style.viewTransitionName = heading.style.viewTransitionName = "page-title";
        document.addEventListener("astro:before-swap", (swap) => {
            const clear = () => { heading.style.viewTransitionName = ""; };
            swap.viewTransition.finished.then(clear, clear);
        }, { once: true });
    };
});

// A page opened at one of its sections shows it at once: smooth scrolling is for moving within a page.
document.addEventListener("astro:before-swap", (e) => {
    e.newDocument.documentElement.style.scrollBehavior = "auto";
});
document.addEventListener("astro:page-load", () => {
    document.documentElement.style.removeProperty("scroll-behavior");
});
