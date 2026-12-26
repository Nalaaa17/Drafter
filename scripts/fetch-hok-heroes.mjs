import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const DATA_PATH = path.join(ROOT, "src", "data", "hok.json");
const OUT_DIR = path.join(ROOT, "public", "heroes", "hok");
const FANDOM_API = "https://honor-of-kings.fandom.com/api.php";

const TITLE_ALIASES = {
  "sun-wukong": ["Wukong", "Sun Wukong"],
  "lu-bu": ["Lu Bu", "Lü Bu"],
  dolya: ["Dolia", "Dolya"],
  "shi-zhen": ["Shi"],
  "gao-changgong": ["Prince of Lanling"],
  "dr-bian": ["Dr Bian", "Dr. Bian"],
  "flowborn-roamer": ["Flowborn"],
  "flowborn-assassin": ["Flowborn"],
};

const DIRECT_PORTRAIT_URLS = {
  "meng-tian": "https://game.gtimg.cn/images/yxzj/img201606/heroimg/527/527.jpg",
  "shen-mengxi": "https://game.gtimg.cn/images/yxzj/img201606/heroimg/312/312.jpg",
  shadow: "https://game.gtimg.cn/images/yxzj/img201606/heroimg/582/582.jpg",
};

function getCandidateTitles(hero) {
  const aliases = TITLE_ALIASES[hero.id] || [];
  const base = hero.name.trim();
  const noHyphen = base.replace(/-/g, " ");
  return [...new Set([base, noHyphen, ...aliases])];
}

async function fetchPageImagesBatch(titles) {
  const url = `${FANDOM_API}?action=query&prop=pageimages&pithumbsize=512&redirects=1&titles=${encodeURIComponent(
    titles.join("|")
  )}&format=json`;
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) return new Map();
  const json = await res.json();

  const normalizedMap = new Map();
  for (const n of json?.query?.normalized || []) {
    normalizedMap.set(n.to, n.from);
  }
  const redirectMap = new Map();
  for (const r of json?.query?.redirects || []) {
    redirectMap.set(r.to, r.from);
  }

  const out = new Map();
  const pages = json?.query?.pages || {};
  for (const page of Object.values(pages)) {
    const thumb = page?.thumbnail?.source;
    if (!thumb) continue;
    const title = page.title;
    out.set(title.toLowerCase(), thumb);
    const fromRedirect = redirectMap.get(title);
    if (fromRedirect) out.set(fromRedirect.toLowerCase(), thumb);
    const fromNorm = normalizedMap.get(fromRedirect || title);
    if (fromNorm) out.set(fromNorm.toLowerCase(), thumb);
  }
  return out;
}

async function fetchFallbackFileUrl(heroName) {
  const clean = heroName.replace(/\s+/g, "_");
  const candidates = [
    `${clean}-circle-big.png`,
    `${clean}-big-circle.png`,
    `${clean}_Icon.png`,
    `${clean}.png`,
  ];
  const titles = candidates.map((c) => `File:${c}`).join("|");
  try {
    const url = `${FANDOM_API}?action=query&prop=imageinfo&iiprop=url&titles=${encodeURIComponent(
      titles
    )}&format=json`;
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) return null;
    const json = await res.json();
    const pages = json?.query?.pages || {};
    for (const page of Object.values(pages)) {
      const imgUrl = page?.imageinfo?.[0]?.url;
      if (imgUrl) return imgUrl;
    }
  } catch {
    // ignore
  }
  return null;
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });

  const rawJson = await fs.readFile(DATA_PATH, "utf8");
  const heroes = JSON.parse(rawJson);
  console.log(`Loaded ${heroes.length} heroes from src/data/hok.json`);
  console.log("Fetching Honor of Kings portraits from Fandom API...");

  // Collect all candidate titles and query in batches of 25
  const allTitles = [];
  for (const hero of heroes) {
    allTitles.push(...getCandidateTitles(hero));
  }
  const uniqueTitles = [...new Set(allTitles)];
  const thumbByTitle = new Map();

  for (let i = 0; i < uniqueTitles.length; i += 25) {
    const batchTitles = uniqueTitles.slice(i, i + 25);
    const batchMap = await fetchPageImagesBatch(batchTitles);
    for (const [k, v] of batchMap.entries()) {
      thumbByTitle.set(k, v);
    }
  }

  let successCount = 0;
  const failedHeroes = [];

  const BATCH_SIZE = 8;
  for (let i = 0; i < heroes.length; i += BATCH_SIZE) {
    const batch = heroes.slice(i, i + BATCH_SIZE);
    await Promise.all(
      batch.map(async (hero) => {
        const outFile = path.join(OUT_DIR, `${hero.id}.webp`);
        const publicPath = `/heroes/hok/${hero.id}.webp`;

        let imgUrl = DIRECT_PORTRAIT_URLS[hero.id] || "";
        if (!imgUrl) {
          for (const t of getCandidateTitles(hero)) {
            const found = thumbByTitle.get(t.toLowerCase());
            if (found) {
              imgUrl = found;
              break;
            }
          }
        }

        if (!imgUrl) {
          for (const t of getCandidateTitles(hero)) {
            const fallback = await fetchFallbackFileUrl(t);
            if (fallback) {
              imgUrl = fallback;
              break;
            }
          }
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

  console.log("\n=== HOK HERO ASSET SUMMARY ===");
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
