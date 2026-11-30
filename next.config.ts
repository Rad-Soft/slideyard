import createMDX from "@next/mdx"
import type { NextConfig } from "next"

const withMDX = createMDX({
  extension: /\.mdx?$/,
  options: { remarkPlugins: ["remark-gfm"] },
})

const config: NextConfig = {
  devIndicators: false,
  output: process.env.SLIDEYARD_STANDALONE === "1" ? "standalone" : undefined,
}

export default withMDX(config)
