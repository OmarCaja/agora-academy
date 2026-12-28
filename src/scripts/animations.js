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
