const brl = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

export function formatBRL(cents: number): string {
  // Intl usa espaço não separável entre "R$" e o valor; normalizamos para espaço comum.
  return brl.format(cents / 100).replace(/\u00a0/g, ' ')
}

/** Remove acentos e caixa para comparações tolerantes. */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
}
