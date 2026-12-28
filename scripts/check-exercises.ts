// Self-check for discoverExercises.ts title formatting and the override maps.
// Run: pnpm check
import assert from "node:assert/strict";
import fs from "node:fs";
import { discoverAllExercises, formatDefaultTitle, theoryOf } from "../src/utils/discoverExercises.ts";
import { FIGURES, normalWithin, quadratic } from "../src/scripts/figures.js";
import { spaceRows } from "../src/utils/math.ts";
import { parseSheet, readSheet, sheetSource } from "../src/utils/sheet.ts";
import { byRank } from "../src/utils/sort.ts";
import { BOOKS } from "../src/data/books.ts";
import { KINDS } from "../src/data/itemKinds.ts";
import { levelOrder, pdfNameOverrides, subjects, theoryOfSheets, topicOrder, topicTitleOverrides } from "../src/data/exercises.ts";

assert.equal(formatDefaultTitle("algebra-1.pdf"), "Álgebra 1");
assert.equal(formatDefaultTitle("numeros-enteros-2.pdf"), "Números enteros 2");
assert.equal(formatDefaultTitle("razones-y-proporcionalidad-1.pdf"), "Razones y proporcionalidad 1");
assert.equal(formatDefaultTitle("estadistica-unidimensional"), "Estadística unidimensional");

// Ranked first in rank order, unranked (undefined or -1) last by tie-break.
const order = ["b", "a"];
assert.deepEqual(
    ["z", "a", "y", "b"].sort(byRank((x) => order.indexOf(x), (x, y) => x.localeCompare(y))),
    ["b", "a", "y", "z"],
);

// Every override key must point at real content, so a typo doesn't
// silently fall back to the auto-derived title or order.
for (const url of Object.keys(pdfNameOverrides)) {
    assert.ok(fs.existsSync(`public${url}`), `pdfNameOverrides: no such PDF ${url}`);
}
for (const { url, pages, at } of BOOKS) {
    assert.ok(fs.existsSync(`public${url}`), `scripts/books.json: no such PDF ${url}`);
    assert.ok(Number.isInteger(pages) && pages > 0, `scripts/books.json: missing page count for ${url} (run pnpm books)`);
    assert.ok(at && Object.keys(at).length > 0, `scripts/books.json: missing heading pages for ${url} (run pnpm books)`);
}
const topicExists = (key: string) =>
    subjects.some(({ dir }) => levelOrder.some((level) => fs.existsSync(`public/ejercicios/${dir}/${level}/${key}`)));
for (const key of [...Object.keys(topicTitleOverrides), ...Object.keys(topicOrder)]) {
    assert.ok(topicExists(key), `no topic folder public/ejercicios/<level>/${key}`);
}

// Sheets: every PDF has its source, which must parse (its web page is built from it), with all the
// solutions or none, and links to theory topics that exist.
const parsed = parseSheet("# T\n\nIntro\n### Ejercicio 1 (2,5 puntos) - Uno\ntexto\n## Bloque\n### Ejercicio 2\n---\n## Resolución\n### Solución Ejercicio 1\nfin");
assert.deepEqual(parsed.parts, [
    "Intro",
    { number: 1, points: "2,5 puntos", title: "Uno", statement: "texto", solution: "fin" },
    "## Bloque",
    { number: 2, points: undefined, title: "", statement: "", solution: undefined },
]);
const sheetIds = Object.values(discoverAllExercises()).flatMap((l) => l.topics.flatMap((t) => t.pdfs.map((s) => s.id)));
for (const id of sheetIds) {
    assert.ok(fs.existsSync(sheetSource(id)), `sheet without source: ${sheetSource(id)}`);
    const { exercises, parts } = readSheet(id);
    assert.deepEqual(exercises.map((e) => e.number), exercises.map((_, i) => i + 1), `${id}: exercises out of order`);
    const solved = exercises.filter((e) => e.solution).length;
    assert.ok(exercises.length > 0 && (solved === 0 || solved === exercises.length), `${id}: ${solved} solutions for ${exercises.length} exercises`);
    // Exams: the sub-questions add up to their exercise, and the exercises to 10 unless the sheet has
    // instructions (which let the student choose exercises).
    const marks = (s = "") => Math.round(100 * parseFloat(s.replace(",", ".")));
    const total = exercises.reduce((sum, e) => sum + (e.points ? marks(e.points) : 0), 0);
    for (const e of exercises.filter((e) => e.points)) {
        const parts = [...e.statement.matchAll(/\(([\d,]+)p\)/g)].reduce((sum, m) => sum + marks(m[1]), 0);
        assert.ok(!parts || parts === marks(e.points), `${id}: exercise ${e.number} is worth ${e.points} but its parts add up to ${parts / 100}`);
    }
    assert.ok(!total || total === 1000 || parts.some((p) => typeof p === "string"), `${id}: the exam adds up to ${total / 100} points, not 10`);
    assert.ok(theoryOf(id).length > 0, `theoryOfSheets (src/data/exercises.ts): no theory topic for ${id}`);
}
for (const [key, topics] of Object.entries(theoryOfSheets)) {
    assert.ok(sheetIds.some((id) => id === key || id.startsWith(`${key}/`) || id.replace(/-\d+$/, "") === key), `theoryOfSheets: no sheet matches ${key}`);
    for (const t of topics) assert.ok(fs.existsSync(`src/content/topics/${t}.json`), `theoryOfSheets: no topic ${t} (${key})`);
}

// Matrices: rows with fractions, or with another matrix, are spaced; the rest are left alone.
assert.equal(spaceRows("\\begin{pmatrix} 1 \\\\ 2 \\end{pmatrix}"), "\\begin{pmatrix} 1 \\\\ 2 \\end{pmatrix}");
assert.equal(
    spaceRows("\\begin{cases} \\begin{pmatrix} \\frac12 \\\\ 2 \\end{pmatrix} \\\\ x \\end{cases}"),
    "\\begin{cases} \\begin{pmatrix} \\frac12 \\\\[0.40em] 2 \\end{pmatrix} \\\\[1.15em] x \\end{cases}",
);

// Interactive figures: the words and the area they show.
assert.equal(quadratic(1, -4, 3), "x² − 4x + 3");
assert.equal(quadratic(-0.5, 0, -1), "−0,5x² − 1");
assert.equal(quadratic(0, 0, 0), "0");
assert.ok(Math.abs(normalWithin(1) - 0.6827) < 1e-4 && Math.abs(normalWithin(3) - 0.9973) < 1e-4);
assert.deepEqual(FIGURES.parabola.readings({ a: 1, b: -4, c: 3 }).map(([, v]) => v), ["f(x) = x² − 4x + 3", "(2, −1), mínimo", "x = 1 y x = 3"]);
for (const [name, figure] of Object.entries(FIGURES)) {
    const at = (end: "min" | "max" | "value") => Object.fromEntries(figure.sliders.map((s) => [s.name, s[end]])) as any;
    const tags = (["value", "min", "max"] as const).map((end) => figure.marks(at(end)).map(([tag]) => tag).join());
    assert.ok(tags.every((t) => t === tags[0]), `figure ${name}: its marks change with the sliders`);
    assert.ok(!JSON.stringify((["value", "min", "max"] as const).map((end) => [figure.marks(at(end)), figure.readings(at(end))])).match(/NaN|Infinity|null/), `figure ${name}: not a number`);
}

// Theory topics: every card declares what it is (`kind`) and an example never
// stands alone: it follows a statement (description and/or formula).
for (const file of fs.readdirSync("src/content/topics").filter((f) => f.endsWith(".json"))) {
    const topic = JSON.parse(fs.readFileSync(`src/content/topics/${file}`, "utf8"));
    for (const section of topic.sections) {
        for (const item of section.items) {
            const where = `${file} > ${section.title} > ${item.title}`;
            assert.ok(KINDS.includes(item.kind), `topic card without a valid kind: ${where}`);
            assert.ok(item.kind === "ejemplo" || item.description || item.formula, `card has no statement before its example: ${where}`);
        }
    }
}

console.log("check-exercises: ok");
