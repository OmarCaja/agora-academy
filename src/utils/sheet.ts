// Exam and exercise sheets (exercises-src/<level>/<topic>/<name>.md): the one Markdown reader for
// the PDF (.claude/skills/generate-exercises/scripts/render.mjs) and the web page of each sheet
// (pages/ejercicios/[...level]/[sheet].astro). The format is described in that skill.
import fs from "node:fs";
import path from "node:path";

export const SHEETS_DIR = "exercises-src";

export interface Exercise {
    number: number;
    title: string;
    points?: string; // "2 puntos", exams only
    statement: string;
    solution?: string;
}

export interface Sheet {
    heading: string;
    // The statements in page order: exercises, and loose text between them (instructions, blocks).
    parts: (Exercise | string)[];
    exercises: Exercise[];
}

const escapeHtml = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

interface Renderers {
    tex: (src: string, display: boolean) => string;
    // <img> for an image named in the sheet (its path is relative to the sheet).
    image: (file: string, alt: string) => string;
}

// Inline: $...$ (\$ is a literal dollar) and **bold**, which may hold formulas. The punctuation
// after a short formula stays on its line.
export function inlineToHtml(text: string, tex: Renderers["tex"]): string {
    return text
        .split(/(?<!\\)(\$.+?(?<!\\)\$[.,;:)?!]*)/)
        .map((p, i) => {
            if (i % 2 === 0) return escapeHtml(p.replace(/\\\$/g, "$"));
            const [, formula, after] = p.match(/^\$(.+)\$([^$]*)$/)!;
            const html = tex(formula, false) + after;
            return after && formula.length <= 40 ? `<span style="white-space: nowrap">${html}</span>` : html;
        })
        .join("")
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
}

// Only the subset of Markdown the skill allows: #/##/### headings, "- " and "1. " lists, $$...$$
// display lines, ![alt](file) images on their own line, "---" page breaks and paragraphs.
export function sheetToHtml(md: string, { tex, image }: Renderers): string {
    const out: string[] = [];
    let list: string | null = null;
    const closeList = () => { if (list) { out.push(`</${list}>`); list = null; } };
    for (const raw of md.split(/\r?\n/)) {
        const line = raw.trim();
        let m;
        if (!line) { closeList(); continue; }
        if (line === "---") { closeList(); out.push('<div class="page-break"></div>'); continue; }
        if ((m = line.match(/^!\[(.*)\]\((.+)\)$/))) { closeList(); out.push(`<div class="figure">${image(m[2], escapeHtml(m[1]))}</div>`); continue; }
        if ((m = line.match(/^\$\$(.+)\$\$$/))) { closeList(); out.push(`<div class="display">${tex(m[1], true)}</div>`); continue; }
        if ((m = line.match(/^(#{1,3}) (.*)$/))) { closeList(); out.push(`<h${m[1].length}>${inlineToHtml(m[2], tex)}</h${m[1].length}>`); continue; }
        const item = line.startsWith("- ") ? ["ul", line.slice(2)] : (m = line.match(/^\d+\. (.*)$/)) ? ["ol", m[1]] : null;
        if (item) {
            if (list !== item[0]) { closeList(); list = item[0]; out.push(`<${list}>`); }
            out.push(`<li>${inlineToHtml(item[1], tex)}</li>`);
            continue;
        }
        closeList();
        out.push(`<p>${inlineToHtml(line, tex)}</p>`);
    }
    closeList();
    return out.join("\n");
}

const EXERCISE = /^### Ejercicio (\d+)(?: \(([\d,]+ puntos?)\))?(?: - (.+))?$/;
const SOLUTION = /^### Solución Ejercicio (\d+)$/;

export function parseSheet(md: string): Sheet {
    const [statements, resolution = ""] = md.split(/^## Resolución\s*$/m);
    const solutions = new Map<number, string>();
    for (const block of resolution.split(/^(?=### )/m)) {
        const [first, ...rest] = block.split("\n");
        const n = first.match(SOLUTION)?.[1];
        if (n) solutions.set(Number(n), rest.join("\n").trim());
        else if (block.trim()) throw new Error(`Unexpected text in the solutions: ${first}`);
    }

    const heading = statements.match(/^# (.+)$/m)?.[1].trim();
    if (!heading) throw new Error("The sheet has no # title");
    const parts: Sheet["parts"] = [];
    for (const block of statements.replace(/^# .+$/m, "").replace(/^---\s*$/m, "").split(/^(?=###? )/m)) {
        const [first, ...rest] = block.split("\n");
        const m = first.match(EXERCISE);
        if (m) {
            const number = Number(m[1]);
            parts.push({ number, points: m[2], title: m[3]?.trim() ?? "", statement: rest.join("\n").trim(), solution: solutions.get(number) });
        } else if (first.startsWith("### ")) throw new Error(`Not an exercise heading: ${first}`);
        else if (block.trim()) parts.push(block.trim());
    }
    return { heading, parts, exercises: parts.filter((p) => typeof p !== "string") };
}

// "Examen de matrices" and "matrices-3" -> "Examen de matrices (3)".
export const sheetTitle = (heading: string, name: string) => {
    const n = name.match(/-(\d+)$/)?.[1];
    return n ? `${heading} (${n})` : heading;
};

// `id` is the sheet's path without extension, "2-bach/matrices/matrices-3".
export const sheetSource = (id: string) => path.join(SHEETS_DIR, `${id}.md`);
export const readSheet = (id: string) => parseSheet(fs.readFileSync(sheetSource(id), "utf8"));
