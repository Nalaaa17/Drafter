import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const DATA_PATH = path.join(ROOT, "src", "data", "mlbb.json");
const OUT_DIR = path.join(ROOT, "public", "heroes", "mlbb");
const META_URL =
  "https://raw.githubusercontent.com/p3hndrx/MLBB-API/main/v1/hero-meta-final.json";

function normalizeKey(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

async function fetchFandomPortrait(heroName) {
  try {
    const pageUrl = `https://mobile-legends.fandom.com/api.php?action=query&prop=pageimages&pithumbsize=512&redirects=1&titles=${encodeURIComponent(
      heroName
    )}&format=json`;
    const pageRes = await fetch(pageUrl, { signal: AbortSignal.timeout(8000) });
    if (pageRes.ok) {
      const pageJson = await pageRes.json();
      const pages = pageJson?.query?.pages || {};
      for (const page of Object.values(pages)) {
        const thumb = page?.thumbnail?.source;
        if (thumb) return thumb;
      }
    }
  } catch {
    // fallback to file title lookup
  }

  const candidates = [
    `${heroName.replace(/\s+/g, "_")}_Portrait.png`,
    `${heroName.replace(/\s+/g, "_")}_Icon.png`,
  ];
  for (const fileTitle of candidates) {
    try {
      const apiUrl = `https://mobile-legends.fandom.com/api.php?action=query&prop=imageinfo&iiprop=url&titles=File:${encodeURIComponent(fileTitle)}&format=json`;
      const res = await fetch(apiUrl, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) continue;
      const json = await res.json();
      const pages = json?.query?.pages || {};
      for (const page of Object.values(pages)) {
        const imgUrl = page?.imageinfo?.[0]?.url;
        if (imgUrl) return imgUrl;
      }
    } catch {
      // try next candidate
    }
  }
  return null;
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });

  const rawJson = await fs.readFile(DATA_PATH, "utf8");
  const heroes = JSON.parse(rawJson);

  console.log(`Loaded ${heroes.length} heroes from src/data/mlbb.json`);
  console.log("Fetching MLBB metadata...");

  const metaRes = await fetch(META_URL, { signal: AbortSignal.timeout(15000) });
  if (!metaRes.ok) {
    throw new Error(`Failed to fetch metadata: ${metaRes.status}`);
  }
  const metaJson = await metaRes.json();
  const metaList = Array.isArray(metaJson?.data) ? metaJson.data : [];

  const metaByKey = new Map();
  for (const item of metaList) {
    if (!item?.hero_name || item.hero_name === "None") continue;
    metaByKey.set(normalizeKey(item.hero_name), item);
    if (item.uid) metaByKey.set(normalizeKey(item.uid), item);
  }

  let successCount = 0;
  const failedHeroes = [];

  // Process in small concurrent batches to be fast and polite
  const BATCH_SIZE = 8;
  for (let i = 0; i < heroes.length; i += BATCH_SIZE) {
    const batch = heroes.slice(i, i + BATCH_SIZE);
    await Promise.all(
      batch.map(async (hero) => {
        const outFile = path.join(OUT_DIR, `${hero.id}.webp`);
        const publicPath = `/heroes/mlbb/${hero.id}.webp`;

        const meta =
          metaByKey.get(normalizeKey(hero.id)) ||
          metaByKey.get(normalizeKey(hero.name));
        let imgUrl = meta?.portrait || "";

        if (!imgUrl) {
          imgUrl = (await fetchFandomPortrait(hero.name)) || "";
        }

        if (!imgUrl) {
          delete hero.image;
          failedHeroes.push(`${hero.name} (${hero.id}) — no URL found`);
          return;
        }

        try {
          const imgRes = await fetch(imgUrl, {
            signal: AbortSignal.timeout(12000),
          });
          if (!imgRes.ok) {
            throw new Error(`HTTP ${imgRes.status}`);
          }
          const arrayBuf = await imgRes.arrayBuffer();
          const buf = Buffer.from(arrayBuf);

          await sharp(buf)
            .resize(256, 256, {
              fit: "cover",
              position: "top",
            })
            .webp({ quality: 84 })
            .toFile(outFile);

          hero.image = publicPath;
          successCount += 1;
        } catch (err) {
          delete hero.image;
          failedHeroes.push(
            `${hero.name} (${hero.id}) — ${err instanceof Error ? err.message : "download error"}`
          );
        }
      })
    );
  }

  await fs.writeFile(DATA_PATH, `${JSON.stringify(heroes, null, 2)}\n`, "utf8");

  console.log("\n=== MLBB HERO ASSET SUMMARY ===");
  console.log(`Total heroes : ${heroes.length}`);
  console.log(`Succeeded    : ${successCount}`);
  console.log(`Failed       : ${failedHeroes.length}`);
  if (failedHeroes.length > 0) {
    console.log("Failed list  :");
    for (const item of failedHeroes) {
      console.log(`  - ${item}`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
