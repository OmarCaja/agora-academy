import katex from 'katex';

const escapeHtml = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// KaTeX sets matrix and system rows so close that a fraction, or a matrix inside a system, touches
// the next row. Those environments get some air. As in LaTeX, `\\[gap]` is not added to what hangs
// below the row but replaces it when larger, so the gap grows with the tallest thing in the rows.
const ENVIRONMENT = /\\begin\{(\w+)\}((?:(?!\\begin\{|\\end\{)[^])*)\\end\{\1\}/;
export const spaceRows = (tex: string) => {
    const done: { tex: string; half: number }[] = []; // `half`: half the height of the environment, in em
    for (let m; (m = tex.match(ENVIRONMENT)); ) {
        const [whole, name, body] = m;
        const nested = [...body.matchAll(/\u0000(\d+)\u0000/g)].map(([, i]) => done[Number(i)].half);
        const gap = Math.max(/\\dfrac/.test(body) ? 0.7 : /\\t?frac/.test(body) ? 0.4 : 0, ...nested.map((half) => half - 0.25));
        const rows = body.split("\\\\").length;
        const spaced = gap ? body.replace(/\\\\(?!\s*\[)/g, `\\\\[${gap.toFixed(2)}em]`) : body;
        const id = done.push({ tex: `\\begin{${name}}${spaced}\\end{${name}}`, half: rows * 0.6 + ((rows - 1) * gap) / 2 }) - 1;
        tex = tex.replace(whole, () => `\u0000${id}\u0000`);
    }
    while (tex.includes("\u0000")) tex = tex.replace(/\u0000(\d+)\u0000/g, (_m, i) => done[i].tex);
    return tex;
};

// throwOnError: false would mark syntax errors with .katex-error but render
// undefined commands (typos like \colr) as plain red text. Throwing catches both,
// and the .katex-error marker makes astro.config.mjs fail the build.
export const renderFormula = (formula: string, displayMode: boolean) => {
    try {
        return katex.renderToString(spaceRows(formula), { displayMode, throwOnError: true });
    } catch (e) {
        return `<span class="katex-error" style="text-decoration:underline wavy" title="${escapeHtml(String(e))}">${escapeHtml(formula)}</span>`;
    }
};

/**
 * Renders mathematical formulas in a string using KaTeX.
 * Supports $$...$$ for display mode and $...$ for inline mode.
 * Display math is replaced first so its $$ delimiters aren't read as inline.
 */
export function renderMath(content: string): string {
    if (!content) return "";
    return content
        .replace(/\$\$(.*?)\$\$/g, (_m, f) => renderFormula(f, true))
        .replace(/\$(.*?)\$/g, (_m, f) => renderFormula(f, false));
}
