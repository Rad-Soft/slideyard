export type DeckRoutes = {
  reader: string
  presenter: string
  audience: string
  workspace: string
}

export const defaultDeckRoutes: DeckRoutes = { reader: "/", presenter: "/presenter", audience: "/audience", workspace: "/deck" }
export const demoDeckRoutes: DeckRoutes = { reader: "/demo", presenter: "/demo/presenter", audience: "/demo/audience", workspace: "/demo" }
