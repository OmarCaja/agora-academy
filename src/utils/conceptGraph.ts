import { prepare } from "./searchMatch";
import { slugify } from "./slugify";
import { ALIASES } from "../data/searchAliases";

/**
 * The concept map (/mapa): groups -> topics -> concepts (definition and theorem cards), plus
 * "mentions": when a card's text names another concept, the two are linked (from the card itself
 * if it is a concept, else from its topic). `uses` keeps the direction of those mentions: what each
 * concept and topic rests on. Everything is derived from the topic JSON, so the map
 * grows with the content.
 */

interface Item { title: string; kind: string; description?: string; example?: string }
interface Topic { id: string; data: { title: string; menuGroup?: string; sections: { title: string; items: Item[] }[] } }
interface Book { title: string; url: string; topics: string[]; at: Record<string, number> }

export interface MapNode {
    id: string;
    type: "group" | "topic" | "concept";
    label: string;
    group: number; // index into `groups` (its colour)
    topic?: number; // index into `topics`
    web?: string;
    pdf?: string;
    kind?: string;
    where?: string; // section title, for concepts
}

// Concepts whose name means something else in other branches, so they only take mentions from
// their own: the space line and plane of Geometría (not the lines of functions or regression),
// a proportion a/b = c/d (not "the proportion of data"), a ratio (not the trigonometric ratios),
// the combinatorics counts (not "percentage variations"), etc.
const BRANCH_ONLY = new Set([
    "recta", "plano", "proporcion", "razon", "variaciones", "permutaciones", "regla del producto",
    "valor numerico", "limite",
]);
// Short names other topics use for a concept whose title is longer (keyed by a name `conceptTerms`
// gives it). Only mentions from other topics count: inside its own topic every card uses the word.
const SHORT_NAMES: Record<string, string[]> = {
    "determinante de una matriz cuadrada": ["determinante"],
    "limite de una funcion en un punto": ["limite"],
    "potencia de exponente natural": ["potencia"],
    "vector fijo": ["vector"],
    "segun el numero de soluciones": ["sistema compatible", "sistema incompatible"],
};
// Concepts (by title, as `prepare` leaves it) whose name means something else even in their own
// group, so they only take mentions from their own topic: an algebraic identity (not the identity
// matrix), and the mean and variance of a random variable (not those of a data set).
const OWN_TOPIC = new Set(["identidad", "media esperanza matematica", "varianza y desviacion tipica"]);
// Phrases that use a concept's name without meaning it: "en función de λ".
const IDIOMS = /(^| )en funcion (de|del)( |$)/g;
// Names too generic to count as a mention of one concept.
const GENERIC = new Set([
    "definicion", "propiedades", "ejemplo", "elementos", "tipos", "punto", "valor", "numero", "tiempo", "suma", "resta",
    "producto", "division", "multiplicacion", "sentido", "direccion", "solucion", "condicion", "calculo", "negativo",
    // Same word, another meaning elsewhere: secant planes, tangent line.
    "secante", "tangente", "interseccion", "union", "aristas", "vertices", "camino",
    // Search synonyms too loose for a link: "potencias de 10" are not always scientific notation.
    "potencias de 10",
]);
export const CONCEPT_KINDS = new Set(["definicion", "teorema"]);
// Topic pairs "from|to" where `from` names `to` only in passing ("no las confundas con las
// funciones arco"), so it does not rest on it.
const IN_PASSING = new Set(["t:trigonometria|t:funciones"]);

const strip = (html: string) => html.replace(/\$[^$]*\$/g, " ").replace(/<[^>]+>/g, " ");

// Title as plain text for the canvas: formulas kept, LaTeX commands dropped (a few symbols kept).
const SYMBOLS: Record<string, string> = { cdot: "·", times: "×", infty: "∞", to: "→", alpha: "α", sigma: "σ", mu: "μ", cap: "∩", cup: "∪", pi: "π", lambda: "λ", neq: "≠", leq: "≤", geq: "≥", sin: "sen", cos: "cos", tan: "tg", sec: "sec" };
const plainTitle = (title: string) =>
    title
        .replace(/<[^>]+>/g, " ")
        .replace(/\\([a-zA-Z]+)/g, (_, c) => SYMBOLS[c] ?? "")
        .replace(/[$&{}^_\\]/g, "")
        .replace(/\s+/g, " ")
        .trim();

/** The names a concept is mentioned by: its title without formulas, questions or the part after a colon. */
export const conceptTerms = (title: string): string[] => {
    let t = strip(title).replace(/\([^)]*\)/g, " ").replace(/[¿?]/g, " ");
    t = t.replace(/^\s*qu[eé] es (el |la |los |las |un |una )?/i, "");
    const [before, after] = t.split(":");
    const base = prepare(before).length >= 4 ? before : after ?? "";
    let names = base.split(/,| y | e | o /).map((n) => prepare(n).replace(/^(el|la|los|las|un|una) /, "")).filter(Boolean);
    // "Exponente racional y negativo": a one-word part after a longer name is an adjective, not a name.
    if (names.length > 1 && names[0].includes(" ")) names = names.filter((n) => n.includes(" "));
    // "Media y varianza de la binomial": one-word parts share the qualifier of the last one.
    const qualifier = names.length > 1 && names.slice(0, -1).every((n) => !n.includes(" ")) ? names.at(-1)!.match(/^\S+( de .+)$/)?.[1] : undefined;
    if (qualifier) names = names.map((n, i) => (i < names.length - 1 && !qualifier.includes(n) ? n + qualifier : n));
    names = names.filter((n) => n.length >= 4 && !GENERIC.has(n));
    // Synonyms from the site search ("mcd" for "maximo comun divisor").
    const extra = names.flatMap((n) => ALIASES.find((g) => g.includes(n))?.filter((m) => m !== n && m.length >= 3 && !GENERIC.has(m)) ?? []);
    return [...new Set([...names, ...extra])];
};

const mentionRe = (term: string) => new RegExp(`(^| )${term}(s|es)?( |$)`);

export function buildConceptMap(topics: Topic[], books: Book[]) {
    const nodes: MapNode[] = [];
    const links: [string, string][] = [];
    const mentions = new Set<string>(); // "from|to": a card of `from` names `to`
    const seen = new Set<string>();
    const link = (a: string, b: string) => {
        const key = a < b ? `${a}|${b}` : `${b}|${a}`;
        if (a !== b && !seen.has(key)) { seen.add(key); links.push([a, b]); }
    };

    // A group named like one of its topics ("Trigonometría") would be a duplicate node: that topic
    // stands in for the group and the group's other topics hang from it.
    const groupOf = (t: Topic) => t.data.menuGroup ?? "Otros";
    const groupNode = new Map<string, string>();
    const groups = [...new Set(topics.map(groupOf))];
    for (const g of groups) {
        const same = topics.find((t) => groupOf(t) === g && prepare(t.data.title) === prepare(g));
        groupNode.set(g, same ? `t:${same.id}` : `g:${g}`);
        if (!same) nodes.push({ id: `g:${g}`, type: "group", label: g, group: groups.indexOf(g) });
    }

    const cards: { id: string; owner: string; text: string }[] = [];
    const terms = new Map<string, string[]>(); // name -> concepts it names
    const branchOnly = new Set<string>(); // concepts linked only from their own group
    const ownTopic = new Set<string>(); // concepts linked only from their own topic
    const shortNames = new Set<string>(); // names that only count from other topics
    topics.forEach((topic, ti) => {
        const book = books.find((b) => b.topics.includes(topic.id));
        const pdf = (key: string) => (book?.at[key] ? `${book.url}#page=${book.at[key]}` : undefined);
        const tid = `t:${topic.id}`;
        const group = groups.indexOf(groupOf(topic));
        nodes.push({ id: tid, type: "topic", label: topic.data.title, group, topic: ti, web: `/teoria/${topic.id}/`, pdf: pdf(topic.id) });
        link(groupNode.get(groupOf(topic))!, tid);
        topic.data.sections.forEach((section, j) =>
            section.items.forEach((item, k) => {
                const id = `c:${topic.id}-${j}-${k}`;
                const isConcept = CONCEPT_KINDS.has(item.kind);
                if (isConcept) {
                    nodes.push({
                        id, type: "concept",
                        // "Definición: u · v" says nothing out of its section.
                        label: plainTitle(item.title.replace(/^Definición(?=:)/, section.title)),
                        group, topic: ti, kind: item.kind, where: section.title,
                        web: `/teoria/${topic.id}/#${slugify(section.title)}-${k + 1}`, pdf: pdf(`${topic.id}-${j}-${k}`),
                    });
                    link(tid, id);
                    // A card titled with a formula alone ("Definición: $\vec{u} \cdot \vec{v}$") goes by its section's name.
                    const own = conceptTerms(item.title);
                    const short = own.flatMap((n) => SHORT_NAMES[n] ?? []);
                    const names = [...(own.length ? own : conceptTerms(section.title)), ...short];
                    for (const t of short) shortNames.add(t);
                    if (names.some((t) => BRANCH_ONLY.has(t))) branchOnly.add(id);
                    if (OWN_TOPIC.has(prepare(item.title))) ownTopic.add(id);
                    for (const t of names) terms.set(t, [...(terms.get(t) ?? []), id]);
                }
                cards.push({ id: isConcept ? id : tid, owner: tid, text: prepare(strip(`${item.description ?? ""} ${item.example ?? ""}`)).replace(IDIOMS, " ") });
            }),
        );
    });

    const topicOf = new Map(nodes.filter((n) => n.type === "concept").map((n) => [n.id, `t:${n.id.slice(2).replace(/-\d+-\d+$/, "")}`]));
    const groupById = new Map(topics.map((t) => [`t:${t.id}`, groupOf(t)]));
    const patterns = [...terms].map(([t, ids]) => ({ re: mentionRe(t), ids, short: shortNames.has(t) }));
    for (const card of cards)
        for (const { re, ids, short } of patterns) {
            if (!re.test(card.text) || (short && ids.some((id) => topicOf.get(id) === card.owner))) continue;
            // A name shared by several concepts ("rango" of a matrix and of a data set) points to the
            // one in the same topic, else in the same group; with no such hint it is skipped.
            const same = ids.filter((id) => topicOf.get(id) === card.owner);
            const near = ids.filter((id) => !ownTopic.has(id) && groupById.get(topicOf.get(id)!) === groupById.get(card.owner));
            const far = ids.length === 1 && !branchOnly.has(ids[0]) && !ownTopic.has(ids[0]) ? ids : [];
            for (const id of same.length ? same : near.length ? near : far) {
                // A topic already links to its own concepts.
                if (card.id === card.owner && topicOf.get(id) === card.owner) continue;
                // Keep the map simple: a mention across topics links the two topics, not their cards.
                // "Función exponencial" names "Asíntota horizontal", so "Funciones elementales" links to "Límites".
                if (topicOf.get(id) === card.owner) link(card.id, id);
                else {
                    link(card.owner, topicOf.get(id)!);
                    mentions.add(`${card.owner}|${topicOf.get(id)!}`);
                }
                if (card.id !== id && card.id !== card.owner) mentions.add(`${card.id}|${id}`);
            }
        }

    // What names something rests on it. When two topics name each other, the first one in the site's
    // order is the base, and their concepts follow; inside a topic nothing rests on a later card.
    const order = new Map(nodes.map((n, i) => [n.id, i]));
    const uses = [...mentions].map((key) => key.split("|") as [string, string]).filter(([from, to]) => {
        const [a, b] = [topicOf.get(from) ?? from, topicOf.get(to) ?? to];
        if (a === b) return order.get(to)! < order.get(from)!;
        if (IN_PASSING.has(`${a}|${b}`)) return false;
        return !mentions.has(`${b}|${a}`) || order.get(b)! < order.get(a)!;
    });

    return {
        topics: topics.map((t) => t.data.title),
        groups: groups.map((g) => ({ title: g, node: groupNode.get(g)! })),
        nodes, links, uses,
    };
}
