/**
 * Concept map (/mapa): draws /mapa.json (built from the topics by utils/conceptGraph.ts) as a
 * graph on a canvas, coloured by block (menu group). Clicking a node opens a panel with its text
 * (/mapa/<topic>.json), what it rests on and where it is used, so the lists walk the whole map
 * without the drawing. Pan and zoom with d3-zoom, drag nodes with d3-drag.
 * On a wide screen a force simulation lays everything out, each block around its own centre. On a
 * phone (`compact`) only the topics show, spread so that their names fit; opening one shows its concepts.
 */
import { forceSimulation, forceLink, forceManyBody, forceCollide, forceX, forceY } from "d3-force";
import { select } from "d3-selection";
import { zoom, zoomIdentity } from "d3-zoom";
import { drag } from "d3-drag";
import { prepare } from "../utils/searchMatch";

const KIND = { definicion: "Definición", teorema: "Teorema" };
// One colour per block, in menu order. Chosen to stay apart also for colour-blind readers.
const LIGHT = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"];
const DARK = ["#338ced", "#e76624", "#00a888", "#d28e05", "#e24d8b", "#0aac23", "#9887ef", "#eb6263"];
const isDark = () => document.documentElement.getAttribute("data-theme") === "dark";
const colour = (group) => (isDark() ? DARK : LIGHT)[group % LIGHT.length];
// A label in one line, or in two of similar length.
const wrap = (text) => {
    if (text.length < 17) return [text];
    const spaces = [...text.matchAll(/ /g)].map((m) => m.index);
    const cut = spaces.sort((a, b) => Math.abs(a - text.length / 2) - Math.abs(b - text.length / 2))[0];
    return cut ? [text.slice(0, cut), text.slice(cut + 1)] : [text];
};

let cleanup = null;

async function init() {
    const canvas = document.getElementById("conceptMap");
    if (!canvas) return;
    cleanup?.();
    const data = await (await fetch("/mapa.json")).json();
    if (!canvas.isConnected) return;

    const byId = new Map(data.nodes.map((n) => [n.id, n]));
    const links = data.links.map(([a, b]) => ({ source: byId.get(a), target: byId.get(b) }));
    const compact = matchMedia("(max-width: 700px)").matches; // ponytail: read once; turning the phone keeps the layout
    // What each node rests on, and the other way round.
    const uses = new Map(data.nodes.map((n) => [n, []])), usedBy = new Map(data.nodes.map((n) => [n, []]));
    for (const [a, b] of data.uses) {
        uses.get(byId.get(a)).push(byId.get(b));
        usedBy.get(byId.get(b)).push(byId.get(a));
    }
    const neighbours = new Map(data.nodes.map((n) => [n, new Set()]));
    for (const l of links) {
        neighbours.get(l.source).add(l.target);
        neighbours.get(l.target).add(l.source);
    }
    for (const n of data.nodes) {
        const d = neighbours.get(n).size;
        n.r = n.type === "group" ? 11 : n.type === "topic" ? 7 + Math.sqrt(d) * 0.6 : Math.min(3 + Math.sqrt(d) * 0.9, 9);
        if (compact) n.r = n.type === "topic" ? 6 : 1.4;
        n.lines = wrap(n.label.length > 42 ? `${n.label.slice(0, 40)}…` : n.label);
        n.search = prepare(n.label);
    }

    const mapBox = canvas.parentElement;
    const isFull = () => document.fullscreenElement === mapBox || mapBox.classList.contains("is-full");
    const ctx = canvas.getContext("2d");
    let width = 0, height = 0, transform = zoomIdentity, hovered = null, selected = null;
    const style = getComputedStyle(document.documentElement);
    const css = (name) => style.getPropertyValue(name).trim();
    const font = css("--font-family");

    // On a phone, a node shows if it is a topic or a concept of the open one.
    const visible = (n) => !compact || n.type === "topic" || (n.type === "concept" && n.topic === selected?.topic);

    // Topics first, each a disc with room for its concepts, packed around the centre of its block
    // (blocks in two rows). The whole graph then settles with the topics held at those places.
    if (!compact) {
        const perRow = Math.ceil(data.groups.length / 2);
        const hubs = data.nodes.filter((n) => n.type !== "concept");
        const sizeOf = (n) => (n.type === "group" ? 34 : 26 + 9 * Math.sqrt([...neighbours.get(n)].filter((m) => m.type === "concept").length));
        const centre = (n) => [((n.group % perRow) - (perRow - 1) / 2) * 330, (Math.floor(n.group / perRow) - 0.5) * 380];
        forceSimulation(hubs)
            .force("collide", forceCollide(sizeOf).iterations(4))
            .force("x", forceX((n) => centre(n)[0]).strength((n) => (n.type === "group" ? 0.3 : 0.08)))
            .force("y", forceY((n) => centre(n)[1]).strength((n) => (n.type === "group" ? 0.3 : 0.08)))
            .stop().tick(300);
        for (const n of hubs) { n.homeX = n.x; n.homeY = n.y; }
        data.nodes.filter((n) => n.type === "concept").forEach((n, i) => {
            const topic = hubs.find((t) => t.type === "topic" && t.topic === n.topic);
            n.x = topic.x + 25 * Math.cos(i * 2.39996);
            n.y = topic.y + 25 * Math.sin(i * 2.39996);
        });
    }
    const sim = forceSimulation(compact ? [] : data.nodes)
        .force("link", forceLink(compact ? [] : links)
            .distance((l) => (l.source.type === "group" ? 70 : l.source.type === "topic" && l.target.topic === l.source.topic ? 28 : 80))
            // Only a topic pulls its own concepts; the other links are drawn, not felt.
            .strength((l) => (l.source.type === "topic" && l.target.type === "concept" ? 0.5 : l.source.type === "concept" && l.source.topic === l.target.topic ? 0.03 : 0)))
        .force("charge", forceManyBody().strength((n) => (n.type === "concept" ? -22 : -60)).distanceMax(90))
        .force("collide", forceCollide((n) => n.r + 3))
        .force("x", forceX((n) => n.homeX ?? 0).strength((n) => (n.type === "concept" ? 0 : 0.6)))
        .force("y", forceY((n) => n.homeY ?? 0).strength((n) => (n.type === "concept" ? 0 : 0.6)))
        .stop();
    if (!compact) sim.tick(200);

    // Phone layout, in screen pixels: the topics start in their block's cell (two columns) and push
    // each other apart until no name overlaps; the concepts go round their topic, for when it opens.
    const layOut = (w, h) => {
        const topics = data.nodes.filter((n) => n.type === "topic");
        const rows = Math.ceil(data.groups.length / 2);
        ctx.font = `700 11px ${font}`;
        for (const n of topics) {
            n.w = Math.max(...n.lines.map((l) => ctx.measureText(l).width)) + 8;
            n.h = 2 * n.r + 13 * n.lines.length + 8;
            const mates = topics.filter((m) => m.group === n.group), a = (mates.indexOf(n) / mates.length) * 2 * Math.PI;
            n.cx = ((n.group % 2) + 0.5) * (w / 2);
            n.cy = 60 + (Math.floor(n.group / 2) + 0.5) * ((h - 60) / rows); // under the buttons
            n.x = n.cx + 40 * Math.cos(a);
            n.y = n.cy + 30 * Math.sin(a);
        }
        for (let step = 0; step < 600; step++) {
            if (step < 300) for (const n of topics) { n.x += (n.cx - n.x) * 0.02; n.y += (n.cy - n.y) * 0.02; }
            for (const a of topics) for (const b of topics) {
                if (a === b) continue;
                const dx = b.x - a.x, dy = b.y + b.h / 2 - b.r - (a.y + a.h / 2 - a.r);
                const ox = (a.w + b.w) / 2 - Math.abs(dx), oy = (a.h + b.h) / 2 - Math.abs(dy);
                if (ox <= 0 || oy <= 0) continue;
                if (ox < oy) { const p = (dx < 0 ? -ox : ox) / 4; a.x -= p; b.x += p; }
                else { const p = (dy < 0 ? -oy : oy) / 4; a.y -= p; b.y += p; }
            }
            for (const n of topics) {
                n.x = Math.max(n.w / 2 + 4, Math.min(w - n.w / 2 - 4, n.x));
                n.y = Math.max(n.r + 68, Math.min(h - n.h, n.y));
            }
        }
        for (const t of topics)
            data.nodes.filter((n) => n.type === "concept" && n.topic === t.topic).forEach((n, i) => {
                const a = i * 2.39996, d = 7 + 5.2 * Math.sqrt(i + 1); // sunflower spiral
                n.x = t.x + d * Math.cos(a);
                n.y = t.y + d * Math.sin(a);
            });
    };

    // Order in which labels claim their place: groups and topics before concepts.
    const labelled = [...data.nodes].sort((a, b) => (a.type === "concept") - (b.type === "concept"));

    // Seen from near, dots stop growing and leave the room to the names.
    const radius = (n) => (compact && n.type === "concept" ? n.r : n.r * Math.min(1, 1.7 / transform.k));
    const focus = () => selected ?? hovered;
    const draw = () => {
        const f = focus();
        const lit = f ? new Set([f, ...neighbours.get(f), ...uses.get(f), ...usedBy.get(f)]) : null;
        ctx.save();
        ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
        ctx.clearRect(0, 0, width, height);
        ctx.translate(transform.x, transform.y);
        ctx.scale(transform.k, transform.k);

        ctx.lineWidth = 1 / transform.k;
        // A concept's uses in other topics are drawn only for the node in focus.
        const extra = f ? [...uses.get(f), ...usedBy.get(f)].filter((n) => !neighbours.get(f).has(n)).map((n) => ({ source: f, target: n })) : [];
        for (const l of [...links, ...extra]) {
            if (!visible(l.source) || !visible(l.target)) continue;
            const on = lit && (l.source === f || l.target === f);
            ctx.strokeStyle = on ? css("--text-primary") : css("--rule-color");
            ctx.globalAlpha = lit && !on ? 0.35 : 1;
            ctx.beginPath();
            ctx.moveTo(l.source.x, l.source.y);
            ctx.lineTo(l.target.x, l.target.y);
            ctx.stroke();
        }
        for (const n of data.nodes) {
            if (n === selected || !visible(n)) continue; // drawn last, on top
            ctx.globalAlpha = lit && !lit.has(n) ? 0.15 : 1;
            ctx.fillStyle = colour(n.group);
            ctx.beginPath();
            ctx.arc(n.x, n.y, radius(n), 0, 2 * Math.PI);
            ctx.fill();
            if (n === f || n.type !== "concept") {
                ctx.lineWidth = (n === f ? 3 : 1.5) / transform.k;
                ctx.strokeStyle = css("--border-color");
                ctx.stroke();
            }
        }
        // Labels keep a constant size on screen; concepts only when zoomed in or highlighted.
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        // A label that would land on one already drawn is left out; zooming in makes room for it.
        const placed = [];
        for (const n of f && f !== selected ? [f, ...labelled.filter((m) => m !== f)] : labelled) {
            if (n === selected || !visible(n)) continue;
            const show = lit ? lit.has(n) : n.type !== "concept" ? transform.k > 0.25 : transform.k > 1.6;
            if (!show) continue;
            const size = (n.type === "group" ? 16 : n.type === "topic" && !compact ? 12 : 11) / transform.k;
            ctx.globalAlpha = 1;
            ctx.font = `${n.type === "concept" ? 400 : 700} ${size}px ${font}`;
            const half = Math.max(...n.lines.map((l) => ctx.measureText(l).width)) / 2, top = n.y + radius(n);
            const box = [n.x - half, top, n.x + half, top + size * 1.2 * n.lines.length];
            if (placed.some((b) => box[0] < b[2] && b[0] < box[2] && box[1] < b[3] && b[1] < box[3])) continue;
            placed.push(box);
            ctx.lineWidth = 3 / transform.k;
            ctx.strokeStyle = css("--bg-raised");
            ctx.fillStyle = css("--text-primary");
            n.lines.forEach((l, i) => ctx.strokeText(l, n.x, top + 2 / transform.k + i * size * 1.15));
            n.lines.forEach((l, i) => ctx.fillText(l, n.x, top + 2 / transform.k + i * size * 1.15));
        }
        // Selected node: a soft halo in its colour, a double ring (paper, then ink) and its name
        // on an ink tag, like the site's definition badges. Sizes are in screen pixels.
        if (selected && visible(selected)) {
            const n = selected, px = 1 / transform.k, r = Math.max(radius(n), 12 * px);
            ctx.globalAlpha = 0.3;
            ctx.fillStyle = colour(n.group);
            ctx.beginPath();
            ctx.arc(n.x, n.y, r + 16 * px, 0, 2 * Math.PI);
            ctx.fill();
            ctx.globalAlpha = 1;
            ctx.beginPath();
            ctx.arc(n.x, n.y, r, 0, 2 * Math.PI);
            ctx.fill();
            ctx.lineWidth = 4 * px;
            ctx.strokeStyle = css("--bg-raised");
            ctx.beginPath();
            ctx.arc(n.x, n.y, r + 3 * px, 0, 2 * Math.PI);
            ctx.stroke();
            ctx.lineWidth = 3 * px;
            ctx.strokeStyle = css("--text-primary");
            ctx.beginPath();
            ctx.arc(n.x, n.y, r + 6.5 * px, 0, 2 * Math.PI);
            ctx.stroke();

            ctx.font = `700 ${13 * px}px ${font}`;
            const text = n.label.length > 60 ? `${n.label.slice(0, 58)}…` : n.label;
            const w = ctx.measureText(text).width, padX = 8 * px, h = 22 * px, top = n.y + r + 12 * px;
            ctx.fillStyle = css("--accent");
            ctx.fillRect(n.x - w / 2 - padX, top, w + 2 * padX, h);
            ctx.fillStyle = css("--on-accent");
            ctx.textBaseline = "middle";
            ctx.fillText(text, n.x, top + h / 2);
        }
        ctx.restore();
    };
    sim.on("tick", draw);

    // Node under a point given in canvas pixels.
    const nodeAt = (sx, sy) => {
        const [x, y] = transform.invert([sx, sy]);
        let best = null, bestD = Infinity;
        for (const n of data.nodes) {
            if (!visible(n)) continue;
            const d = Math.hypot(n.x - x, n.y - y);
            if (d < radius(n) + (compact ? 18 : 4) / transform.k && d < bestD) { best = n; bestD = d; }
        }
        return best;
    };
    const nodeAtEvent = (e) => {
        const rect = canvas.getBoundingClientRect();
        return nodeAt(e.clientX - rect.left, e.clientY - rect.top);
    };

    let anim = 0;
    // One finger scrolls the page past the map; two move it. In full screen one is enough.
    const zoomer = zoom().scaleExtent([0.15, 8])
        .filter((e) => (!e.ctrlKey || e.type === "wheel") && !e.button && (e.touches?.length !== 1 || isFull()))
        .on("start", (e) => { if (e.sourceEvent) cancelAnimationFrame(anim); }) // the reader's hand stops an animated move
        .on("zoom", (e) => { transform = e.transform; draw(); });
    const view = select(canvas);
    // The drag subject carries the node's position on screen, so e.x and e.y are canvas pixels.
    view.call(drag()
        .container(() => canvas)
        .filter((e) => !compact && !e.ctrlKey && !e.button && (!e.touches || isFull()))
        .subject((e) => {
            const n = nodeAt(e.x, e.y);
            if (!n) return null;
            const [x, y] = transform.apply([n.x, n.y]);
            return { n, x, y };
        })
        .on("start", (e) => { if (!e.active) sim.alphaTarget(0.2).restart(); e.subject.n.fx = e.subject.n.x; e.subject.n.fy = e.subject.n.y; })
        .on("drag", (e) => { [e.subject.n.fx, e.subject.n.fy] = transform.invert([e.x, e.y]); })
        .on("end", (e) => { if (!e.active) sim.alphaTarget(0); e.subject.n.fx = null; e.subject.n.fy = null; }))
        .call(zoomer)
        .on("dblclick.zoom", null);
    const setTouch = () => { canvas.style.touchAction = isFull() ? "none" : "pan-y"; }; // d3-drag sets "none"

    // Animated move to a view that frames the box [x0, y0, x1, y1] (graph coordinates).
    const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = ([x0, y0, x1, y1], maxK, instant = false, pad = 40) => {
        const left = compact || panel.hidden ? 0 : panel.offsetWidth + 12; // the panel covers this much
        const midX = (left + width) / 2;
        const k = Math.max(0.15, Math.min((width - left - 2 * pad) / Math.max(x1 - x0, 1), (height - 2 * pad) / Math.max(y1 - y0, 1), maxK));
        const to = { k, x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
        const [fx, fy] = transform.invert([midX, height / 2]);
        const from = { k: transform.k, x: fx, y: fy };
        const set = (k, x, y) => view.call(zoomer.transform, zoomIdentity.translate(midX, height / 2).scale(k).translate(-x, -y));
        cancelAnimationFrame(anim);
        if (instant || reduceMotion()) return set(to.k, to.x, to.y);
        const start = performance.now(), duration = 650;
        const step = (now) => {
            const t = Math.min((now - start) / duration, 1);
            const e = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2; // ease-in-out: it leaves and arrives gently
            set(from.k * Math.pow(to.k / from.k, e), from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e);
            if (t < 1) anim = requestAnimationFrame(step);
        };
        anim = requestAnimationFrame(step);
    };
    const bounds = (list) => {
        const xs = list.flatMap((n) => [n.x - n.r, n.x + n.r]), ys = list.flatMap((n) => [n.y - n.r, n.y + n.r + 16]);
        return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    };
    // A node and its children fill the view: a group's topics, a topic's own concepts, a
    // concept's linked nodes. The whole graph for "fit".
    const children = (n) => [...neighbours.get(n)].filter((m) =>
        n.type === "group" ? m.type === "topic" : n.type === "topic" ? m.type === "concept" && m.topic === n.topic : true);
    const zoomTo = (n) => frame(bounds([n, ...children(n)].filter((m) => visible(m))), compact ? 8 : n.type === "concept" ? 2.5 : 4);
    const fit = (instant = false) => (compact ? frame([0, 0, laidOut.w, laidOut.h], 2, instant, 0) : frame(bounds(data.nodes), 2, instant));

    // Bring the map into view (smoothly) when it is partly off screen.
    const reveal = () => {
        if (document.fullscreenElement || mapBox.classList.contains("is-full")) return;
        if (compact) return mapBox.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" }); // the panel shows under it
        const r = mapBox.getBoundingClientRect();
        if (r.top < 60 || r.bottom > innerHeight) mapBox.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "center" });
    };

    // Panel: the selected node's text and formula, its links and the lists of related nodes.
    const $ = (id) => document.getElementById(id);
    const panel = $("mapPanel");
    const texts = new Map(); // topic slug -> promise of /mapa/<slug>.json
    const textOf = (n) => {
        const slug = n.web.split("/")[2];
        if (!texts.has(slug)) texts.set(slug, fetch(`/mapa/${slug}.json`).then((r) => r.json()).catch(() => { texts.delete(slug); }));
        return texts.get(slug);
    };
    const list = (title, entries) => {
        if (!entries.length) return [];
        const details = document.createElement("details"), summary = document.createElement("summary"), ul = document.createElement("ul");
        details.open = entries.length <= 8;
        summary.textContent = `${title} (${entries.length})`;
        ul.append(...entries.map((entry) => { const li = document.createElement("li"); li.append(entry); return li; }));
        details.append(summary, ul);
        return [details];
    };
    // A button that jumps to a node; a concept of another topic says which.
    const jump = (from) => (n) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = n.label;
        if (n.type === "concept" && n.topic !== from.topic) {
            const where = document.createElement("small");
            where.textContent = ` ${data.topics[n.topic]}`;
            b.append(where);
        }
        b.addEventListener("click", () => { select_(n, true); $("mapPanelTitle").focus({ preventScroll: true }); });
        return b;
    };
    const fillPanel = async (n) => {
        $("mapPanelWhere").textContent = n.type === "group" ? "Bloque" : n.id === data.groups[n.group].node ? "Tema" : n.type === "topic" ? `Tema de ${data.groups[n.group].title}` : `${KIND[n.kind] ?? ""} de ${data.topics[n.topic]}${n.label.startsWith(n.where) ? "" : `, ${n.where}`}`;
        $("mapPanelTitle").textContent = n.label;
        $("mapPanelText").textContent = $("mapPanelFormula").textContent = "";
        $("mapPanelBody").scrollTop = 0;
        const pdf = $("mapPanelPdf"), web = $("mapPanelWeb");
        pdf.hidden = !n.pdf;
        web.hidden = !n.web;
        if (n.pdf) { pdf.href = n.pdf; pdf.textContent = `Abrir en el PDF (pág. ${n.pdf.split("#page=")[1]})`; }
        if (n.web) web.href = n.web;
        const lists = $("mapPanelLists");
        const all = [...neighbours.get(n)];
        lists.replaceChildren(
            ...list("Se apoya en", uses.get(n).map(jump(n))),
            ...list("Aparece en", usedBy.get(n).map(jump(n))),
            // The topic that stands in for its block ("Álgebra") lists the block's topics too.
            ...(data.groups[n.group].node === n.id ? list("Temas del bloque", data.nodes.filter((m) => m !== n && m.type === "topic" && m.group === n.group).map(jump(n))) : []),
            ...(n.type === "topic" ? list("Conceptos", all.filter((m) => m.type === "concept" && m.topic === n.topic).map(jump(n))) : []),
        );
        if (n.type === "group") return;
        const text = await textOf(n);
        if (selected !== n || !text) return;
        if (n.type === "topic") {
            $("mapPanelText").textContent = text.description;
            lists.append(...list("Ejercicios y exámenes", text.sheets.map(({ name, url }) => {
                const a = document.createElement("a");
                a.href = url;
                a.textContent = name;
                return a;
            })));
        } else {
            $("mapPanelText").innerHTML = text.cards[n.id].text; // built from our own topic files
            $("mapPanelFormula").innerHTML = text.cards[n.id].formula;
        }
    };
    const select_ = (n, center = false) => {
        selected = n;
        panel.hidden = !n;
        if (n) fillPanel(n);
        if (n && center) { reveal(); zoomTo(n); }
        draw();
    };
    canvas.addEventListener("click", (e) => {
        const n = nodeAtEvent(e);
        select_(n, !!n);
        if (!n && compact) fit();
    });
    canvas.addEventListener("pointermove", (e) => {
        const n = nodeAtEvent(e);
        if (n !== hovered) { hovered = n; canvas.style.cursor = n ? "pointer" : "grab"; draw(); }
    });
    canvas.addEventListener("pointerleave", () => { hovered = null; draw(); });
    $("mapPanelClose").addEventListener("click", () => { select_(null); if (compact) fit(); });

    // Search, in the site's search box (SearchBox, driven here): every word of the query must start
    // a word of the name; the best match is selected and centred. Clearing it shows the whole map.
    const search = $("siteSearch"), clearBtn = $("clearSearch"), kbd = $("searchKbd"), count = $("searchCount");
    const runSearch = () => {
        const words = prepare(search.value).split(" ").filter(Boolean);
        clearBtn.style.display = search.value ? "flex" : "none";
        kbd.style.display = search.value ? "none" : "inline-flex";
        if (!words.length) { count.textContent = ""; select_(null); return fit(); }
        const hits = data.nodes.filter((n) => n.type !== "group" && words.every((w) => ` ${n.search}`.includes(` ${w}`)));
        hits.sort((a, b) => (a.type === "topic" ? 0 : 1) - (b.type === "topic" ? 0 : 1) || a.label.length - b.label.length);
        count.textContent = `${hits.length} ${hits.length === 1 ? count.dataset.countSingular : count.dataset.countPlural}`;
        if (hits[0]) select_(hits[0], true);
    };
    search.addEventListener("input", runSearch);
    clearBtn.addEventListener("click", () => { search.value = ""; runSearch(); search.focus(); });

    // Legend: the blocks, in their colour, each with its topics.
    const legend = $("mapLegend");
    const paintLegend = () => legend.querySelectorAll(".dot").forEach((d) => d.style.setProperty("--c", colour(+d.dataset.group)));
    const legendButton = (n, label) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = label;
        b.addEventListener("click", () => { select_(n, true); $("mapPanelTitle").focus({ preventScroll: true }); });
        return b;
    };
    legend.replaceChildren(...data.groups.map((group, i) => {
        const block = document.createElement("div"), ul = document.createElement("ul");
        const head = legendButton(byId.get(group.node), group.title), dot = document.createElement("span");
        head.className = "block";
        dot.className = "dot";
        dot.dataset.group = i;
        head.prepend(dot);
        ul.append(...data.nodes.filter((n) => n.type === "topic" && n.group === i && n.id !== group.node).map((n) => {
            const li = document.createElement("li");
            li.append(legendButton(n, n.label));
            return li;
        }));
        block.append(head, ul);
        return block;
    }));
    paintLegend();

    let laidOut = null; // size the phone layout was made for
    const resize = () => {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        canvas.width = width * devicePixelRatio;
        canvas.height = height * devicePixelRatio;
        if (compact && !laidOut) { layOut(width, height); laidOut = { w: width, h: height }; }
        draw();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    setTouch();
    fit(true);

    // Controls: back to the whole graph, and full screen (the Fullscreen API, or a fixed overlay
    // where the browser has none for elements, as on iPhone).
    $("mapFit").addEventListener("click", () => { select_(null); fit(); });
    const fullBtn = $("mapFull");
    const afterFull = () => {
        setTouch();
        fullBtn.setAttribute("aria-pressed", String(isFull()));
        fullBtn.setAttribute("aria-label", isFull() ? "Salir de pantalla completa" : "Pantalla completa");
        fullBtn.title = fullBtn.getAttribute("aria-label");
        requestAnimationFrame(() => { resize(); selected ? zoomTo(selected) : fit(); });
    };
    fullBtn.addEventListener("click", () => {
        if (document.fullscreenElement) return document.exitFullscreen();
        if (mapBox.classList.contains("is-full")) { mapBox.classList.remove("is-full"); return afterFull(); }
        if (mapBox.requestFullscreen) mapBox.requestFullscreen().catch(() => { mapBox.classList.add("is-full"); afterFull(); });
        else { mapBox.classList.add("is-full"); afterFull(); }
    });
    document.addEventListener("fullscreenchange", afterFull);
    const onKey = (e) => { if (e.key === "Escape" && mapBox.classList.contains("is-full")) { mapBox.classList.remove("is-full"); afterFull(); } };
    document.addEventListener("keydown", onKey);
    if (!compact) sim.alpha(0.3).restart();

    // Repaint when the theme changes.
    const mo = new MutationObserver(() => { paintLegend(); draw(); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    cleanup = () => {
        sim.stop(); ro.disconnect(); mo.disconnect(); cancelAnimationFrame(anim);
        document.removeEventListener("fullscreenchange", afterFull);
        document.removeEventListener("keydown", onKey);
    };
}

document.addEventListener("astro:page-load", init);
document.addEventListener("astro:before-swap", () => { cleanup?.(); cleanup = null; });
