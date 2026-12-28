import { getCollection } from "astro:content";
import { BOOKS } from "../data/books";
import { KIND_LABELS } from "../data/itemKinds";
import { sortTopics } from "../data/topics";
import { discoverAllExercises, sheetPage } from "../utils/discoverExercises";
import { readSheet } from "../utils/sheet";
import { slugify } from "../utils/slugify";

// Site-wide search index (read by scripts/search-index.js): one entry per theory card, with where
// to find it on the web and in the book PDF, one per topic and one per exercise sheet or exam.
const plain = (html: string) =>
    html
        .replace(/<[^>]+>/g, " ")
        .replace(/\\[a-zA-Z]+/g, " ")
        .replace(/[$&{}^_\\]/g, " ")
        .replace(/\s+/g, " ")
        .replace(/\s+([.,;:)»])/g, "$1")
        .replace(/([(«])\s+/g, "$1")
        .trim();

export async function GET() {
    const topics = sortTopics(await getCollection("topics"));
    const entries = topics.flatMap((topic) => {
        const book = BOOKS.find((b) => b.topics.includes(topic.id));
        const at = book?.at ?? {};
        const page = {
            t: topic.data.title,
            k: "tema",
            l: "Tema",
            s: "",
            c: topic.data.menuGroup ?? "",
            w: `/teoria/${topic.id}/`,
            x: plain(topic.data.description),
            ...(book ? { u: book.url, b: book.title, p: at[topic.id] } : {}),
        };
        const cards = topic.data.sections.flatMap((section, j) =>
            section.items.map((item, k) => ({
                t: plain(item.title),
                k: item.kind,
                l: KIND_LABELS[item.kind],
                s: section.title,
                c: topic.data.title,
                w: `/teoria/${topic.id}/#${slugify(section.title)}-${k + 1}`,
                x: plain(item.description ?? "").slice(0, 600),
                ...(book ? { u: book.url, b: book.title } : {}),
                ...(book && at[`${topic.id}-${j}-${k}`] ? { p: at[`${topic.id}-${j}-${k}`] } : {}),
            })),
        );
        return [page, ...cards];
    });
    const sheets = Object.values(discoverAllExercises()).flatMap((level) =>
        level.topics.flatMap((topic) =>
            topic.pdfs.map((sheet) => ({
                t: sheet.name,
                k: "hoja",
                l: sheet.isExam ? "Examen" : "Ejercicios",
                s: topic.title,
                c: level.subject === "Matemáticas" ? level.title : `${level.subject}, ${level.title}`,
                w: sheetPage(sheet),
                x: plain(readSheet(sheet.id).exercises.map((e) => e.title).filter(Boolean).join(", ")),
                u: sheet.url,
                sheet: true,
            })),
        ),
    );
    return new Response(JSON.stringify([...entries, ...sheets]), { headers: { "Content-Type": "application/json" } });
}
