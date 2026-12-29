// Fabrique le site du jeu dans docs/ : la même page que celle du programme, où l'on rejoint une partie avec son code.
// GitHub Pages la publie telle quelle depuis la branche main. À relancer à chaque version : hôte et invités doivent avoir la même.
import { rmSync, writeFileSync } from 'node:fs';
const root = new URL('..', import.meta.url).pathname;
rmSync(root + 'docs/jeu', { recursive: true, force: true });
const { outputs, success, logs } = await Bun.build({ entrypoints: [root + 'public/index.html'], outdir: root + 'docs', minify: true, naming: { entry: '[name].[ext]', chunk: 'jeu/[name]-[hash].[ext]', asset: 'jeu/[name]-[hash].[ext]' } });
if (!success) { console.error(logs); process.exit(1); }
writeFileSync(root + 'docs/.nojekyll', ''); // GitHub publie les fichiers sans les transformer
for (const o of outputs) console.log(o.path.replace(root, ''), Math.round(o.size / 1024) + ' Ko');
