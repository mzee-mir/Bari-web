// Compares src/i18n/so.json with src/i18n/en.json.
//   npm run i18n:check            -> lists Somali keys that are missing or still empty
//   npm run i18n:check -- --write -> also adds any missing keys to so.json (as ""), keeping what is translated
// Empty Somali values fall back to English on the site, so nothing breaks while translation is in progress.
import { readFileSync, writeFileSync, existsSync } from "node:fs"
import { fileURLToPath } from "node:url"
import path from "node:path"

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "i18n")
const en = JSON.parse(readFileSync(path.join(dir, "en.json"), "utf8"))
const soPath = path.join(dir, "so.json")
const so = existsSync(soPath) ? JSON.parse(readFileSync(soPath, "utf8")) : {}
const write = process.argv.includes("--write")

const todo = []
let total = 0

function fill(src, tgt, at) {
  if (typeof src === "string") {
    total++
    const ok = typeof tgt === "string" && tgt.trim() !== ""
    if (!ok) todo.push(at)
    return typeof tgt === "string" ? tgt : ""
  }
  if (Array.isArray(src)) {
    const t = Array.isArray(tgt) ? tgt : []
    return src.map((v, i) => fill(v, t[i], `${at}[${i}]`))
  }
  const t = tgt && typeof tgt === "object" && !Array.isArray(tgt) ? tgt : {}
  const out = {}
  for (const k of Object.keys(src)) out[k] = fill(src[k], t[k], at ? `${at}.${k}` : k)
  return out
}

const merged = fill(en, so, "")
if (write) {
  writeFileSync(soPath, JSON.stringify(merged, null, 2) + "\n", "utf8")
  console.log(`Wrote ${path.relative(process.cwd(), soPath)}`)
}
console.log(`Somali: ${total - todo.length} of ${total} texts translated.`)
if (todo.length) {
  console.log(`Still in English (${todo.length}):`)
  for (const k of todo.slice(0, 40)) console.log("  " + k)
  if (todo.length > 40) console.log(`  … and ${todo.length - 40} more`)
}
