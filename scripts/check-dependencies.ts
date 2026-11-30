import { readFileSync } from "node:fs"

const manifest = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as {
  dependencies: Record<string, string>
  devDependencies: Record<string, string>
  packageManager: string
}
const dockerfile = readFileSync(new URL("../Dockerfile", import.meta.url), "utf8")
const { dependencies, devDependencies } = manifest
const nodeImages = [...dockerfile.matchAll(/^FROM node:(\d+)-/gm)]
const checks = [
  {
    passed: dependencies.next === dependencies["@next/mdx"] && dependencies.next === devDependencies["eslint-config-next"],
    message: "Keep next, @next/mdx, and eslint-config-next on the same version.",
  },
  {
    passed: dependencies.react === dependencies["react-dom"],
    message: "Keep react and react-dom on the same version.",
  },
  {
    passed: dockerfile.split("\n").includes("FROM " + manifest.packageManager.replace(/^bun@/, "oven/bun:") + " AS bun"),
    message: "Keep the Docker build's Bun version aligned with packageManager.",
  },
  {
    passed: nodeImages.length > 0 && nodeImages.every((match) => match[1] === devDependencies["@types/node"]),
    message: "Keep @types/node on the same major version as the Docker runtime.",
  },
]

for (const check of checks) {
  if (!check.passed) {
    console.error(check.message)
    process.exitCode = 1
  }
}
