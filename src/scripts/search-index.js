/**
 * The site-wide index (/search-index.json) and its ranking, shared by the search dialog
 * (search-dialog.js) and the page with all the results (global-search.js).
 */
import { matches, parseQuery, prepare, score } from "../utils/searchMatch";

let index = null;

/** Loads the index once; a failed load is tried again the next time. */
export const loadIndex = () =>
    (index ??= fetch("/search-index.json")
        .then((res) => {
            if (!res.ok) throw new Error(`search index: ${res.status}`);
            return res.json();
        })
        .then((raw) =>
            raw.map((e) => ({
                ...e,
                title: prepare(e.t),
                headings: prepare(`${e.s} ${e.c} ${e.l}`),
                text: prepare(`${e.l} ${e.t} ${e.s} ${e.c} ${e.x}`),
            })),
        )
        .catch((error) => {
            index = null;
            throw error;
        }));

/** The entries with every word of the query, best first: titles that start like it, then whole topics. */
export const search = (entries, query) => {
    const terms = parseQuery(query);
    if (!terms.length) return [];
    const start = prepare(query);
    return entries
        .filter((e) => matches(terms, e.text))
        .map((e) => ({ e, s: score(terms, e) + (e.title.startsWith(start) ? 6 : 0) + (e.k === "tema" ? 5 : 0) }))
        .sort((a, b) => b.s - a.s)
        .map(({ e }) => e);
};
