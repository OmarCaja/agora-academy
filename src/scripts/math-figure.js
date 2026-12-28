/**
 * Moves the figures of the theory cards (components/MathFigure.astro): the marks glide to where the
 * sliders are, or to where the reader drags. What each figure draws is in figures.js.
 */
import { FIGURES, num } from "./figures";

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

const init = (root) => {
    const figure = FIGURES[root.dataset.mathFigure];
    const svg = root.querySelector("svg");
    const marks = root.querySelector("[data-marks]").children;
    const readings = root.querySelectorAll("[data-reading]");
    const inputs = [...root.querySelectorAll("input")];
    const target = () => Object.fromEntries(inputs.map((input) => [input.name, Number(input.value)]));

    let now = target(); // where the marks are drawn
    let frame = 0;

    const draw = () =>
        figure.marks(now).forEach(([, attrs], i) => {
            for (const [name, value] of Object.entries(attrs)) marks[i].setAttribute(name, value);
        });
    // The words follow the sliders, not the glide.
    const read = () => {
        const values = target();
        figure.readings(values).forEach(([label, value], i) => {
            readings[i].querySelector("dt").textContent = label;
            readings[i].querySelector("dd").textContent = value;
        });
        inputs.forEach((input, i) => {
            const { name, unit = "" } = figure.sliders[i];
            const text = num(values[name]) + unit;
            root.querySelector(`output[for="${input.id}"]`).textContent = text;
            input.setAttribute("aria-valuetext", text);
        });
    };

    // Closes the gap by the same share per unit of time, whatever the frame rate.
    const glide = (last) => (time) => {
        const to = target();
        const share = reduceMotion.matches ? 1 : 1 - Math.exp(-(time - last) / 70);
        let done = true;
        figure.sliders.forEach(({ name, step }) => {
            const gap = to[name] - now[name];
            if (share === 1 || Math.abs(gap) < step / 20) now[name] = to[name];
            else {
                now[name] += gap * share;
                done = false;
            }
        });
        draw();
        frame = done ? 0 : requestAnimationFrame(glide(time));
    };
    const move = () => {
        read();
        frame ||= requestAnimationFrame(glide(document.timeline.currentTime));
    };
    inputs.forEach((input) => input.addEventListener("input", move));

    if (figure.follow) {
        const follow = (e) => {
            const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
            const values = figure.follow(point.x, point.y);
            inputs.forEach((input) => (input.value = values[input.name])); // the slider clamps it
            move();
        };
        svg.addEventListener("pointerdown", (e) => {
            svg.setPointerCapture(e.pointerId);
            follow(e);
        });
        svg.addEventListener("pointermove", (e) => {
            if (svg.hasPointerCapture(e.pointerId)) follow(e);
        });
    }

    // The browser may restore the sliders' last position.
    draw();
    read();
};

document.addEventListener("astro:page-load", () => document.querySelectorAll("[data-math-figure]").forEach(init));
