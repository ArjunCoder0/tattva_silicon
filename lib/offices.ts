import { locations } from "./content";

/** Offices outside India, in the order the Contact film visits them: eastward from India's own longitudes. */
export const abroad = locations.filter((l) => l.country !== "India").sort((a, b) => ((a.lon + 310) % 360) - ((b.lon + 310) % 360));
