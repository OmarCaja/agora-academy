/**
 * The search dialog (SearchDialog.astro): opened by any [data-search-open] link or form and by
 * Cmd/Ctrl+K. The focus stays in the box; the arrows move through the results and Enter opens one.
 * Without JavaScript, or with a modified click, those links lead to /buscar as usual.
 */
import { loadIndex, search } from "./search-index";

const GROUPS = [
    { title: "Teoría", max: 6, has: (e) => !e.sheet },
    { title: "Ejercicios y exámenes", max: 4, has: (e) => e.sheet },
];

const $ = (id) => document.getElementById(id);
const el = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
};

const options = () => [...$("spotlightResults").querySelectorAll("[role=option]")];

const select = (option) => {
    options().forEach((o) => o.setAttribute("aria-selected", String(o === option)));
    if (option) $("spotlightInput").setAttribute("aria-activedescendant", option.id);
    else $("spotlightInput").removeAttribute("aria-activedescendant");
};

const row = (e, id) => {
    const a = el("a", "spot-row");
    a.id = id;
    a.href = e.w;
    a.setAttribute("role", "option");
    a.tabIndex = -1;
    const text = el("span", "spot-text");
    text.append(el("span", "spot-title", e.t), el("span", "spot-where", [e.c, e.s].filter(Boolean).join(" › ")));
    a.append(text, el("span", "spot-kind", e.l));
    return a;
};

const run = async () => {
    const list = $("spotlightResults");
    const status = $("spotlightStatus");
    const all = $("spotlightAll");
    let entries;
    try {
        entries = await loadIndex();
    } catch {
        status.textContent = "No se ha podido cargar la búsqueda. Comprueba la conexión e inténtalo de nuevo.";
        return;
    }
    const query = $("spotlightInput").value.trim(); // read now: it may have changed while loading
    const results = search(entries, query);
    const groups = GROUPS.map((g) => ({ ...g, found: results.filter(g.has) }))
        .filter((g) => g.found.length)
        .sort((a, b) => results.indexOf(a.found[0]) - results.indexOf(b.found[0]));

    list.replaceChildren(
        ...groups.map(({ title, max, found }, i) => {
            const group = el("div", "spot-group");
            group.setAttribute("role", "group");
            group.setAttribute("aria-label", title);
            const heading = el("p", "spot-heading", title);
            heading.setAttribute("aria-hidden", "true");
            group.append(heading, ...found.slice(0, max).map((e, j) => row(e, `spot-${i}-${j}`)));
            return group;
        }),
    );
    list.scrollTop = 0;
    list.hidden = !results.length;
    $("spotlightInput").setAttribute("aria-expanded", String(results.length > 0));
    select(options()[0]);
    status.textContent = !query
        ? ""
        : results.length
          ? `${results.length} ${results.length === 1 ? "resultado" : "resultados"}`
          : "Sin resultados. Prueba con menos palabras.";
    all.hidden = results.length <= options().length;
    all.href = `/buscar/?q=${encodeURIComponent(query)}`;
};

const open = (query) => {
    const dialog = $("searchDialog");
    if (!dialog.open) dialog.showModal();
    if (query !== undefined) $("spotlightInput").value = query;
    $("spotlightInput").select();
    run();
};

// The capture phase comes before the page router, which leaves prevented clicks alone.
document.addEventListener(
    "click",
    (e) => {
        const opener = e.target.closest?.("a[data-search-open]");
        if (!opener || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        open();
    },
    true,
);
document.addEventListener(
    "submit",
    (e) => {
        if (!e.target.matches("form[data-search-open]")) return;
        e.preventDefault();
        open(new FormData(e.target).get("q"));
    },
    true,
);
document.addEventListener("keydown", (e) => {
    if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "k") return;
    e.preventDefault();
    if ($("searchDialog").open) $("searchDialog").close();
    else open();
});

// The dialog persists between pages (transition:persist), so this runs once.
const dialog = $("searchDialog");
$("spotlightInput").addEventListener("input", run);
$("spotlightInput").addEventListener("keydown", (e) => {
    if (e.isComposing) return;
    const all = options();
    const at = all.findIndex((o) => o.getAttribute("aria-selected") === "true");
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!all.length) return;
        const next = all[(at + (e.key === "ArrowDown" ? 1 : -1) + all.length) % all.length];
        select(next);
        next.scrollIntoView({ block: "nearest", behavior: "instant" });
    } else if (e.key === "Enter") {
        e.preventDefault();
        all[at]?.click();
    } else if (e.key === "Escape") {
        e.preventDefault(); // a search box would only clear itself the first time
        dialog.close();
    }
});
$("spotlightResults").addEventListener("pointermove", (e) => {
    const option = e.target.closest("[role=option]");
    if (option && option.getAttribute("aria-selected") !== "true") select(option);
});
// A result, or anywhere outside the panel, closes it.
dialog.addEventListener("click", (e) => {
    if (e.target === dialog || e.target.closest("a, [data-search-close]")) dialog.close();
});
document.addEventListener("astro:before-swap", () => dialog.close()); // back and forward
