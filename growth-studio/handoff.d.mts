export const HANDOFF_VERSION: 'kr-growth-handoff/v1'
export interface HandoffCandidate {
  id: string
  name: string
  category: string
  platform: string
  affiliateUrl: string
  priceCents: number
  linkCreatedAt: string | null
  linkExpiresAt: string | null
}
export interface GrowthHandoff {
  schema: typeof HANDOFF_VERSION
  origin: 'site' | 'bridge'
  exportedAt: string
  candidates: HandoffCandidate[]
}
export function handoffCandidate(c: unknown): c is HandoffCandidate
export function fromSiteProduct(p: unknown): HandoffCandidate | null
export function fromBridgeRow(p: unknown): HandoffCandidate | null
export function makeHandoff(origin: GrowthHandoff['origin'], candidates: HandoffCandidate[], now?: number): GrowthHandoff
export function parseHandoff(input: unknown): GrowthHandoff
