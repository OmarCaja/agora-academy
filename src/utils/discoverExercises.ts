import fs from "node:fs";
import path from "node:path";
import { byRank } from "./sort";
import { theoryOfSheets, pdfNameOverrides, topicTitleOverrides, topicOrder, levelTitleOverrides, levelOrder, subjects } from "../data/exercises";

export interface SheetLink {
    name: string;
    url: string; // the PDF
    id: string; // its path without extension, "2-bach/matrices/matrices-3": also its page and its source
}

export interface Topic {
    title: string;
    pdfs: SheetLink[];
}

export interface LevelData {
    title: string;
    subject: string;
    topics: Topic[];
}

// Only words whose accent can't be derived from the slug; anything else is
// only capitalised when first.
const SPANISH_ACCENT_WORDS: Record<string, string> = {
    numeros: "números",
    algebra: "álgebra",
    examenes: "exámenes",
    limites: "límites",
    estadistica: "estadística",
    trigonometria: "trigonometría",
    interes: "interés",
    raices: "raíces",
    matematica: "matemática",
    programacion: "programación",
};

export function formatDefaultTitle(slugOrFilename: string): string {
    const words = slugOrFilename
        .replace(/\.pdf$/i, "")
        .split("-")
        .map((p) => (SPANISH_ACCENT_WORDS[p.toLowerCase()] ?? p).toLowerCase());
    words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
    return words.join(" ");
}

// Levels of one subject, keyed by their path under public/ejercicios
// ("2-eso", "fisica-y-quimica/2-eso"), which is also their /ejercicios/ slug.
export function discoverExercises(subject = subjects[0]): Record<string, LevelData> {
    const prefix = subject.dir ? `${subject.dir}/` : "";
    const fullBaseDir = path.resolve(process.cwd(), "public/ejercicios", subject.dir);
    if (!fs.existsSync(fullBaseDir)) {
        return {};
    }

    const result: Record<string, LevelData> = {};

    const levelDirs = fs.readdirSync(fullBaseDir, { withFileTypes: true })
        .filter((d) => d.isDirectory() && !d.name.startsWith(".") && !subjects.some((s) => s.dir === d.name))
        .map((d) => d.name);

    levelDirs.sort(byRank((l) => levelOrder.indexOf(l), (a, b) => a.localeCompare(b)));

    for (const level of levelDirs) {
        const levelPath = path.join(fullBaseDir, level);
        const topicMap = new Map<string, { title: string; pdfs: SheetLink[] }>();

        function scanDir(dirPath: string, relativePath: string[]) {
            const entries = fs.readdirSync(dirPath, { withFileTypes: true });

            for (const entry of entries) {
                if (entry.name.startsWith(".")) continue;

                const entryPath = path.join(dirPath, entry.name);
                if (entry.isDirectory()) {
                    scanDir(entryPath, [...relativePath, entry.name]);
                } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".pdf")) {
                    const topicKey = relativePath.length > 0 ? relativePath.join("/") : "general";
                    const url = `/ejercicios/${prefix}${level}/${relativePath.length > 0 ? relativePath.join("/") + "/" : ""}${entry.name}`;
                    
                    const topicTitle = topicTitleOverrides[topicKey] || formatDefaultTitle(relativePath.join("-"));

                    if (!topicMap.has(topicKey)) {
                        topicMap.set(topicKey, { title: topicTitle, pdfs: [] });
                    }

                    // A sheet named after its own folder ("interes-simple-compuesto-1.pdf"
                    // in interes-simple-compuesto/) takes the topic title plus its number,
                    // so a topic override also fixes its PDFs' names.
                    const base = entry.name.replace(/-(\d+)\.pdf$/i, "");
                    const num = entry.name.match(/-(\d+)\.pdf$/i)?.[1];
                    const fromTopic = num && base === relativePath.at(-1) ? `${topicTitle} ${num}` : undefined;
                    const name = pdfNameOverrides[url] || fromTopic || formatDefaultTitle(entry.name);
                    topicMap.get(topicKey)!.pdfs.push({ name, url, id: url.replace(/^\/ejercicios\/|\.pdf$/gi, "") });
                }
            }
        }

        scanDir(levelPath, []);

        if (topicMap.size > 0) {
            const levelTitle = levelTitleOverrides[level] || formatDefaultTitle(level);
            // readdirSync order is filesystem-dependent (it differs between
            // macOS and the Linux CI runner), so sort topics explicitly:
            // curricular order first (topicOrder), alphabetical fallback for
            // any topic without an explicit position.
            const topics: Topic[] = Array.from(topicMap.entries())
                .map(([key, t]) => ({
                    key,
                    title: t.title,
                    pdfs: t.pdfs.sort((a, b) => a.name.localeCompare(b.name, "es", { numeric: true })),
                }))
                .sort(byRank(
                    (t) => topicOrder[t.key],
                    (a, b) => a.title.localeCompare(b.title, "es", { numeric: true }),
                ))
                .map(({ title, pdfs }) => ({ title, pdfs }));

            result[prefix + level] = {
                title: levelTitle,
                subject: subject.title,
                topics,
            };
        }
    }

    return result;
}

export function discoverAllExercises(): Record<string, LevelData> {
    return Object.assign({}, ...subjects.map((subject) => discoverExercises(subject)));
}

export const sheetPage = (sheet: SheetLink) => `/ejercicios/${sheet.id}/`;

// Theory topics a sheet practises: its own entry in `theoryOfSheets`, else the one of its series
// ("matrices-3" -> "matrices"), else the one of its folder.
export const theoryOf = (id: string): string[] =>
    theoryOfSheets[id] ?? theoryOfSheets[id.replace(/-\d+$/, "")] ?? theoryOfSheets[id.replace(/\/[^/]+$/, "")] ?? [];

// The sheets that practise a theory topic, by level.
export const sheetsOf = (topic: string) =>
    Object.entries(discoverAllExercises())
        .map(([key, level]) => ({
            key,
            title: level.title,
            subject: level.subject,
            sheets: level.topics.flatMap((t) => t.pdfs).filter((s) => theoryOf(s.id).includes(topic)),
        }))
        .filter((level) => level.sheets.length > 0);
