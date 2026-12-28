/**
 * Interactive figures of the theory cards (`figure` in a topic's JSON). Each one is drawn at build
 * time by components/MathFigure.astro and redrawn in the browser by math-figure.js, both from here.
 *
 *   box      viewBox: x, y, width, height. The figures draw in these units, y downwards.
 *   sliders  its controls, starting at the values of the card's own example
 *   still    fixed marks: axes labels and curves that never move
 *   marks    moving marks for some slider values. Always the same tags in the same order.
 *   readings what the figure says in words: [label, value], also a fixed number of rows
 *   follow   slider values for a point the reader drags to (optional)
 *
 * A mark is [tag, attributes, text?].
 */

// Spanish number: decimal comma, real minus sign, no trailing zeros. "+ 0" turns -0 into 0.
export const num = (x, digits = 2) =>
    String(Number(x.toFixed(digits)) + 0).replace(".", ",").replace("-", "−");
const fixed = (x) => num(x).includes(",") ? (x.toFixed(2)).replace(".", ",").replace("-", "−") : num(x);

// "(2, −1)"; with decimals, "(1,5; −2)", so that their commas are not taken for the separator.
export const pair = (x, y) => {
    const both = [num(x), num(y)];
    return `(${both.join(both.join("").includes(",") ? "; " : ", ")})`;
};

const path = (f, from, to, steps = 120) =>
    Array.from({ length: steps + 1 }, (_, i) => {
        const x = from + ((to - from) * i) / steps;
        return `${x.toFixed(3)},${(-f(x)).toFixed(3)}`;
    }).join(" ");

const label = (x, y, text, attrs = {}) => ["text", { x, y, class: "tick", ...attrs }, text];
const ticksX = (values, y = 0) => values.map((v) => label(v, y + 0.45, num(v), { "text-anchor": "middle" }));
const ticksY = (values) => values.map((v) => label(-0.15, -v + 0.12, num(v), { "text-anchor": "end" }));

// "x² − 4x + 3"
export const quadratic = (a, b, c) => {
    const terms = [[a, "x²"], [b, "x"], [c, ""]].filter(([k]) => Number(k.toFixed(2)) !== 0);
    if (!terms.length) return "0";
    return terms.map(([k, x], i) => {
        const size = num(Math.abs(k));
        const sign = i ? (k < 0 ? " − " : " + ") : k < 0 ? "−" : "";
        return sign + (x && size === "1" ? "" : size) + x;
    }).join("");
};

// P(-k < Z < k), by Simpson's rule on the density.
export const normalWithin = (k, n = 200) => {
    const phi = (z) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
    let sum = phi(0) + phi(k);
    for (let i = 1; i < n; i++) sum += phi((k * i) / n) * (i % 2 ? 4 : 2);
    return (2 * sum * k) / n / 3;
};

// The secant figure, same function as the book's graph.
const g = (x) => (x * x) / 4 + 0.5;
const A = 1;

// The normal figure: heights in cm, 5 cm to a unit across, and the density scaled to fit.
const cm = (x) => (x - 170) / 5;
const bell = (mu, sigma) => (u) => {
    const z = (u * 5 + 170 - mu) / sigma;
    return (45 * Math.exp((-z * z) / 2)) / (sigma * Math.sqrt(2 * Math.PI));
};

export const FIGURES = {
    parabola: {
        alt: "Parábola de una función cuadrática con su vértice, su eje de simetría y sus cortes con el eje X",
        box: [-5, -5, 10, 10],
        sliders: [
            { name: "a", min: -2, max: 2, step: 0.25, value: 1 },
            { name: "b", min: -4, max: 4, step: 0.5, value: -4 },
            { name: "c", min: -4, max: 4, step: 0.5, value: 3 },
        ],
        still: [...ticksX([-4, -2, 2, 4]), ...ticksY([-4, -2, 2, 4])],
        marks({ a, b, c }) {
            const f = (x) => a * x * x + b * x + c;
            const parabola = Math.abs(a) > 0.01;
            const v = parabola ? -b / (2 * a) : 99; // out of sight when there is no vertex
            const d = b * b - 4 * a * c;
            const roots = parabola && d > -1e-9 ? [-1, 1].map((s) => (-b + s * Math.sqrt(Math.max(d, 0))) / (2 * a)) : [99, 99];
            return [
                ["line", { class: "dashed", x1: v, x2: v, y1: -9, y2: 9 }],
                ["polyline", { class: "curve", points: path(f, -5, 5) }],
                ["circle", { class: "hollow", cx: roots[0], cy: 0, r: 0.15 }],
                ["circle", { class: "hollow", cx: roots[1], cy: 0, r: 0.15 }],
                ["circle", { class: "point", cx: v, cy: parabola ? -f(v) : 99, r: 0.19 }],
            ];
        },
        readings({ a, b, c }) {
            const d = b * b - 4 * a * c;
            const v = -b / (2 * a);
            const roots = [-1, 1].map((s) => (-b + s * Math.sqrt(Math.max(d, 0))) / (2 * a)).sort((p, q) => p - q);
            return [
                ["Función", `f(x) = ${quadratic(a, b, c)}`],
                ["Vértice", a === 0 ? "No hay: con a = 0 no es una parábola" : `${pair(v, a * v * v + b * v + c)}, ${a > 0 ? "mínimo" : "máximo"}`],
                ["Cortes con el eje X", a === 0
                    ? (b === 0 ? (c === 0 ? "Todo el eje" : "No hay") : `x = ${num(-c / b)}`)
                    : d < 0 ? "No hay" : d === 0 ? `x = ${num(v)}` : `x = ${num(roots[0])} y x = ${num(roots[1])}`],
            ];
        },
    },

    circunferencia: {
        alt: "Circunferencia de radio 1 con un ángulo: el coseno es la proyección de su punto sobre el eje X y el seno la altura",
        box: [-1.4, -1.4, 2.8, 2.8],
        grid: 0.5,
        sliders: [{ name: "α", min: 0, max: 360, step: 1, value: 130, unit: "°" }],
        still: [
            ["circle", { class: "outline", cx: 0, cy: 0, r: 1 }],
            label(1.04, 0.13, "1"), label(0.04, -1.05, "1"),
            label(-1.04, 0.13, "−1", { "text-anchor": "end" }), label(0.04, 1.14, "−1"),
        ],
        marks({ α }) {
            const t = (α * Math.PI) / 180;
            const [x, y] = [Math.cos(t), Math.sin(t)];
            const half = t / 2;
            const arc = `M0.22 0A0.22 0.22 0 ${α > 180 ? 1 : 0} 0 ${0.22 * x} ${-0.22 * y}`;
            return [
                ["path", { class: "thin", d: arc }],
                ["line", { class: "thin", x1: 0, y1: 0, x2: x, y2: -y }],
                ["line", { class: "strong", x1: 0, y1: 0, x2: x, y2: 0 }],
                ["line", { class: "strong dashes", x1: x, y1: 0, x2: x, y2: -y }],
                ["circle", { class: "point", cx: x, cy: -y, r: 0.05 }],
                ["text", { class: "name", "text-anchor": "middle", x: 0.33 * Math.cos(half), y: -0.33 * Math.sin(half) + 0.04 }, "α"],
                ["text", { class: "name", "text-anchor": "middle", x: x / 2, y: y >= 0 ? 0.14 : -0.07, opacity: Math.abs(x) > 0.3 ? 1 : 0 }, "cos α"],
                ["text", { class: "name", "text-anchor": x >= 0 ? "start" : "end", x: x + (x >= 0 ? 0.05 : -0.05), y: -y / 2 + 0.04, opacity: Math.abs(y) > 0.15 ? 1 : 0 }, "sin α"],
            ];
        },
        readings({ α }) {
            const t = (α * Math.PI) / 180;
            return [
                ["Coseno (línea continua)", fixed(Math.cos(t))],
                ["Seno (línea discontinua)", fixed(Math.sin(t))],
                ["Tangente", α % 180 === 90 ? "No existe" : fixed(Math.tan(t))],
            ];
        },
        follow: (x, y) => ({ α: ((Math.atan2(-y, x) * 180) / Math.PI + 360) % 360 }),
    },

    secante: {
        alt: "Recta secante a una curva por los puntos de abscisas a y a + h, que se acerca a la recta tangente cuando h tiende a 0",
        box: [-1, -5.5, 6, 6.5],
        sliders: [{ name: "h", min: 0, max: 3, step: 0.05, value: 3 }],
        still: [
            ["polyline", { class: "curve", points: path(g, -1, 5) }],
            ["line", { class: "dashed", x1: -9, y1: -(g(A) + (A / 2) * (-9 - A)), x2: 9, y2: -(g(A) + (A / 2) * (9 - A)) }],
            label(A, 0.45, "a", { class: "name variable", "text-anchor": "middle" }),
            label(4.95, -2.95, "tangente", { "text-anchor": "end" }),
            ...ticksY([1, 2, 3, 4, 5]),
        ],
        marks({ h }) {
            const slope = (2 * A + h) / 4; // (g(A + h) − g(A)) / h, also right at h = 0
            const x = A + h;
            const y = (at) => -(g(A) + slope * (at - A));
            return [
                ["line", { class: "thin", x1: A, y1: -g(A), x2: x, y2: -g(A) }],
                ["line", { class: "thin", x1: x, y1: -g(A), x2: x, y2: -g(x) }],
                ["line", { class: "secant", x1: -9, y1: y(-9), x2: 9, y2: y(9) }],
                ["circle", { class: "point", cx: x, cy: -g(x), r: 0.12 }],
                ["circle", { class: "point", cx: A, cy: -g(A), r: 0.12 }],
                ["text", { class: "name variable", "text-anchor": "middle", x: A + h / 2, y: -g(A) + 0.35, opacity: h > 0.4 ? 1 : 0 }, "h"],
            ];
        },
        readings: ({ h }) => [
            [h === 0 ? "Pendiente de la tangente, f′(a)" : "Pendiente de la secante", num((2 * A + h) / 4, 4)],
            ["Función y punto", "f(x) = x²/4 + 1/2, a = 1"],
        ],
        follow: (x) => ({ h: x - A }),
    },

    normal: {
        alt: "Campana de Gauss de las alturas de un grupo de personas, con el área central sombreada",
        box: [-5.4, -5.2, 10.8, 6],
        grid: 1,
        yAxis: false,
        sliders: [
            { name: "μ", title: "Media μ", min: 160, max: 180, step: 1, value: 170, unit: " cm" },
            { name: "σ", title: "Desviación típica σ", min: 4, max: 9, step: 0.5, value: 6, unit: " cm" },
            { name: "k", title: "Distancia a la media, en desviaciones típicas", min: 0, max: 3, step: 0.1, value: 2, unit: " σ" },
        ],
        still: [150, 160, 170, 180, 190].map((v) => label(cm(v), 0.45, String(v), { "text-anchor": "middle" })),
        marks({ μ, σ, k }) {
            const f = bell(μ, σ);
            const [from, to] = [cm(μ - k * σ), cm(μ + k * σ)];
            return [
                ["polygon", { class: "area", points: `${from},0 ${path(f, from, to, 60)} ${to},0` }],
                ["line", { class: "dashed", x1: cm(μ), x2: cm(μ), y1: 0, y2: -f(cm(μ)) }],
                ["line", { class: "thin", x1: from, x2: from, y1: 0, y2: -f(from) }],
                ["line", { class: "thin", x1: to, x2: to, y1: 0, y2: -f(to) }],
                ["polyline", { class: "curve", points: path(f, -5.4, 5.4) }],
            ];
        },
        readings: ({ μ, σ, k }) => [
            [`P(${num(μ - k * σ)} ≤ X ≤ ${num(μ + k * σ)})`, `${num(100 * normalWithin(k), 1)} %`],
            ["Distribución", `X ~ N${pair(μ, σ)}`],
        ],
    },
};
