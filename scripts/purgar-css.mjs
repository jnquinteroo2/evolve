import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { PurgeCSS } from "purgecss";

const raiz = path.resolve("out");

async function archivos(dir) {
  const entradas = await readdir(dir, { withFileTypes: true });
  const listas = await Promise.all(entradas.map((e) => (e.isDirectory() ? archivos(path.join(dir, e.name)) : [path.join(dir, e.name)])));
  return listas.flat();
}

const todos = await archivos(raiz);
const hojas = todos.filter((f) => f.endsWith(".css"));
const contenido = todos.filter((f) => /\.(html|js|txt)$/.test(f));

const resultado = await new PurgeCSS().purge({
  content: contenido,
  css: hojas,
  defaultExtractor: (texto) => texto.match(/[\w-/:%.@[\]]+(?<!:)/g) ?? [],
  variables: false,
  keyframes: false,
  fontFace: false,
  safelist: {
    standard: [/^is-/, /^js$/, /^html$/, /^body$/],
    deep: [/data-cargada/, /data-bar/, /data-estado/, /aria-/, /data-open/, /data-state/],
    greedy: [/:has/, /data-/],
  },
});

let antes = 0;
let despues = 0;
for (const r of resultado) {
  antes += (await readFile(r.file, "utf8")).length;
  despues += r.css.length;
  await writeFile(r.file, r.css);
}
console.log(`CSS: ${Math.round(antes / 1024)} KB -> ${Math.round(despues / 1024)} KB`);
