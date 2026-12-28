import { getCollection, type CollectionEntry } from "astro:content";
import { levelTitleOverrides } from "../../data/exercises";
import { CONCEPT_KINDS } from "../../utils/conceptGraph";
import { sheetPage, sheetsOf } from "../../utils/discoverExercises";
import { renderMath } from "../../utils/math";

// What the concept map's panel shows for a topic and its concepts, one file per topic: the rendered
// formulas of all of them would be too heavy for /mapa.json. `cards` is keyed by node id.
export async function getStaticPaths() {
    return (await getCollection("topics")).map((topic) => ({ params: { slug: topic.id }, props: { topic } }));
}

export function GET({ props: { topic } }: { props: { topic: CollectionEntry<"topics"> } }) {
    const cards: Record<string, { text: string; formula: string }> = {};
    topic.data.sections.forEach((section, j) =>
        section.items.forEach((item, k) => {
            if (CONCEPT_KINDS.has(item.kind))
                cards[`c:${topic.id}-${j}-${k}`] = { text: renderMath(item.description ?? ""), formula: renderMath(item.formula ?? "") };
        }),
    );
    const sheets = sheetsOf(topic.id).flatMap((level) =>
        level.sheets.map((sheet) => ({ name: `${sheet.name} (${levelTitleOverrides[level.key.split("/").at(-1)!] ?? level.title})`, url: sheetPage(sheet) })),
    );
    return new Response(JSON.stringify({ description: topic.data.description, cards, sheets }), { headers: { "Content-Type": "application/json" } });
}
