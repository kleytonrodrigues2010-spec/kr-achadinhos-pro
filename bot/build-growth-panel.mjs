import { readFile, writeFile } from 'node:fs/promises'
const template = new URL('./growth-panel.template.html', import.meta.url)
const core = new URL('./growth-core.mjs', import.meta.url)
const output = new URL('./growth-panel.html', import.meta.url)
export function assembleGrowthPanel(html, source) {
  if (html.split('/* GROWTH_CORE */').length !== 2 || /<\/script/i.test(source)) throw new Error('Código de painel inválido.')
  return html.replace('/* GROWTH_CORE */', () => source)
}
const generated = assembleGrowthPanel(await readFile(template, 'utf8'), await readFile(core, 'utf8'))
if (process.argv.includes('--check')) {
  if (generated !== await readFile(output, 'utf8')) throw new Error('Painel desatualizado.')
} else {
  await writeFile(output, generated)
}
