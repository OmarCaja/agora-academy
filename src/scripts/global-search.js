/**
 * Site-wide search page (/buscar): all the results of a query (search-index.js), a page at a time.
 * ?q= prefills the box, and the query is kept in the URL so a search can be shared.
 */
import { loadIndex, search } from "./search-index";

const PAGE = 20;

const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
};

const card = (e) => {
    const li = el("li", "result");
    const head = el("p", "result-title");
    head.append(el("span", `result-kind meta-label ${e.k}`, e.l), e.t);
    li.append(head, el("p", "result-where", [e.c, e.s].filter(Boolean).join(" › ")));
    if (e.x) li.append(el("p", "result-snippet", e.x.length > 220 ? `${e.x.slice(0, 220).trimEnd()}…` : e.x));
    const links = el("p", "result-links");
    const web = el("a", "", "Ver en la web");
    web.href = e.w;
    links.append(web);
    if (e.u) {
        const pdf = el("a", "", e.sheet ? "PDF" : `Libro PDF${e.p ? `, pág. ${e.p}` : ""}`);
        pdf.href = e.p ? `${e.u}#page=${e.p}` : e.u;
        pdf.target = "_blank";
        pdf.rel = "noopener noreferrer";
        if (e.b) pdf.title = e.b;
        links.append(pdf);
    }
    li.append(links);
    return li;
};

const init = () => {
    const input = document.getElementById("siteSearch");
    const list = document.getElementById("globalResults");
    if (!input || !list) return;
    const count = document.getElementById("searchCount");
    const empty = document.getElementById("noResults");
    const more = document.getElementById("moreResults");
    const clearBtn = document.getElementById("clearSearch");
    const kbd = document.getElementById("searchKbd");
    let shown = PAGE;
    let results = [];

    const render = () => {
        list.replaceChildren(...results.slice(0, shown).map(card));
        more.hidden = results.length <= shown;
    };

    const run = async () => {
        const rawValue = input.value.trim();
        if (clearBtn) clearBtn.style.display = rawValue ? "flex" : "none";
        if (kbd) kbd.style.display = rawValue ? "none" : "inline-flex";
        history.replaceState(null, "", rawValue ? `?q=${encodeURIComponent(rawValue)}` : location.pathname);

        if (!rawValue) {
            results = [];
            count.textContent = "";
            empty.hidden = true;
            return render();
        }
        const entries = await loadIndex();
        if (input.value.trim() !== rawValue) return; // typed on while loading
        results = search(entries, rawValue);
        shown = PAGE;
        count.textContent = `${results.length} ${results.length === 1 ? count.dataset.countSingular : count.dataset.countPlural}`;
        empty.hidden = results.length > 0;
        render();
    };

    input.addEventListener("input", run);
    more.addEventListener("click", () => {
        shown += PAGE;
        render();
    });
    clearBtn?.addEventListener("click", () => {
        input.value = "";
        run();
        input.focus();
    });

    const initial = new URLSearchParams(location.search).get("q");
    if (initial) input.value = initial;
    run();
    input.focus();
};

document.addEventListener("astro:page-load", init);
