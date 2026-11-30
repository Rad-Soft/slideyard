export type DeckRoutes = {
  reader: string
  presenter: string
  audience: string
}

export const defaultDeckRoutes: DeckRoutes = { reader: "/", presenter: "/presenter", audience: "/audience" }
export const demoDeckRoutes: DeckRoutes = { reader: "/demo", presenter: "/demo/presenter", audience: "/demo/audience" }
