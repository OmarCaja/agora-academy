/**
 * Home page figure (components/TangentFigure.astro): the highlighted tangent follows the slider, or the
 * pointer over the drawing. f and df must match the ones the component draws the curve with.
 */
const f = (x) => x ** 3 / 8 - (3 * x) / 2;
const df = (x) => (3 * x * x) / 8 - 3 / 2;

document.addEventListener("astro:page-load", () => {
    const figure = document.querySelector("[data-tangent-figure]");
    if (!figure) return;
    const svg = figure.querySelector("svg");
    const range = figure.querySelector("[data-range]");
    const line = figure.querySelector("[data-line]");
    const point = figure.querySelector("[data-point]");
    const slope = figure.querySelector("[data-slope]");

    const draw = () => {
        const a = Number(range.value);
        const y = (x) => -(f(a) + df(a) * (x - a));
        line.setAttribute("y1", y(-30));
        line.setAttribute("y2", y(30));
        point.setAttribute("cx", a);
        point.setAttribute("cy", -f(a));
        // "+ 0" turns -0 into 0; a real minus sign lines up with the digits.
        slope.textContent = (Math.round(df(a) * 100) / 100 + 0).toFixed(2).replace(".", ",").replace("-", "−");
    };

    range.addEventListener("input", draw);
    const { x: left, width } = svg.viewBox.baseVal;
    const follow = (e) => {
        const box = svg.getBoundingClientRect();
        range.value = left + ((e.clientX - box.left) / box.width) * width; // the slider clamps it
        draw();
    };
    svg.addEventListener("pointermove", follow);
    svg.addEventListener("pointerdown", follow);
    draw(); // the browser may restore the slider's last position
});
