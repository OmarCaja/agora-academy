// Business facts shared by the pages, their SEO metadata, the web app manifest
// and the PDF generators (scripts/build-book.mjs, generate-exercises/render.mjs).
// Change them here, never inline.

export const SITE_NAME = "Ágora - Academia de matemáticas";
export const SHORT_NAME = "Ágora";
export const SITE_URL = "https://www.agoraacademy.es";
export const LEVELS = "Primaria, E.S.O., Bachillerato y Universidad";

export const PHONE = "+34649021173";
export const PHONE_DISPLAY = "649 021 173";
export const WHATSAPP_URL = `https://wa.me/${PHONE.slice(1)}`;
export const EMAIL = "info@agoraacademy.es";
export const INSTAGRAM_HANDLE = "academia.agora.cuenca";
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}/?hl=es`;

// Schema.org day names (LocalBusiness JSON-LD in BaseLayout).
export const OPENING_HOURS = {
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    opens: "17:00",
    closes: "20:00",
};

export const ADDRESS = {
    street: "Calle Fermín Caballero, 3 (edificio Máster)",
    floor: "Planta 6 [thegoodspace]",
    city: "Cuenca",
    postalCode: "16004",
};
