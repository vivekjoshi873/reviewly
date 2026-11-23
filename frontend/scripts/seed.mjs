import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dest = join(dirname(fileURLToPath(import.meta.url)), "../src/data/seed.json");
console.log("seed already at", dest);
writeFileSync(dest, JSON.stringify(JSON.parse(await (await import("node:fs/promises")).readFile(dest, "utf8")), null, 2));
