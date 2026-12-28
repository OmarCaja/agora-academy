/**
 * Home page figure (components/TangentFigure.astro): the highlighted tangent follows the slider, or the
 * pointer over the drawing. f and df must match the ones the component draws the curve with.
 */
const f = (x) => x ** 3 / 8 - (3 * x) / 2;
const df = (x) => (3 * x * x) / 8 - 3 / 2;

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

document.addEventListener("astro:page-load", () => {
    const figure = document.querySelector("[data-tangent-figure]");
    if (!figure) return;
    const svg = figure.querySelector("svg");
    const range = figure.querySelector("[data-range]");
    const line = figure.querySelector("[data-line]");
    const point = figure.querySelector("[data-point]");
    const slope = figure.querySelector("[data-slope]");

    let a = Number(range.value); // where the point is drawn: it glides to where the slider is
    let frame = 0;
    const draw = () => {
        const y = (x) => -(f(a) + df(a) * (x - a));
        line.setAttribute("y1", y(-30));
        line.setAttribute("y2", y(30));
        point.setAttribute("cx", a);
        point.setAttribute("cy", -f(a));
        // "+ 0" turns -0 into 0; a real minus sign lines up with the digits.
        slope.textContent = (Math.round(df(a) * 100) / 100 + 0).toFixed(2).replace(".", ",").replace("-", "−");
    };

    // Closes the gap to the slider by the same share per unit of time, whatever the frame rate.
    const glide = (last) => (now) => {
        const gap = Number(range.value) - a;
        const done = Math.abs(gap) < 0.004 || reduceMotion.matches;
        a = done ? Number(range.value) : a + gap * (1 - Math.exp(-(now - last) / 70));
        draw();
        frame = done ? 0 : requestAnimationFrame(glide(now));
    };
    const move = () => {
        // Touching the figure ends its entrance.
        svg.getAnimations({ subtree: true }).forEach((animation) => animation.finish());
        frame ||= requestAnimationFrame(glide(document.timeline.currentTime));
    };

    range.addEventListener("input", move);
    const { x: left, width } = svg.viewBox.baseVal;
    const follow = (e) => {
        const box = svg.getBoundingClientRect();
        range.value = left + ((e.clientX - box.left) / box.width) * width; // the slider clamps it
        move();
    };
    svg.addEventListener("pointermove", follow);
    svg.addEventListener("pointerdown", follow);
    draw(); // the browser may restore the slider's last position
});
