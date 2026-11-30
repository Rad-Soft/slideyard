# Dependency upgrades

Run these from the repo root with the Bun version in `package.json`.

```sh
bun run deps:check
bun run deps:validate
```

`deps:check` reports available versions and audits the installed dependency graph. `deps:validate` checks the framework and runtime versions, installs from `bun.lock`, and runs lint, type checking, and the production build. GitHub security alerts are enabled on the Slideyard repository. Dependency changes go through a pull request with a reviewed lockfile.

## Update packages in groups

- Start with `bun update --interactive` to inspect updates. Pick one set of related changes at a time.
- Keep the Next.js packages together. To move this group to the latest stable release, run `bun add --exact next@latest @next/mdx@latest` and `bun add --dev --exact eslint-config-next@latest`.
- Update React and React DOM together with `bun add --exact react@latest react-dom@latest`. Check the corresponding React types and Next.js compatibility in the same pull request.
- Keep `@types/node` on the Docker runtime's Node major. Keep the Docker build image's Bun version and the `packageManager` entry in sync.
- Upgrade ESLint, TypeScript, or the Node runtime in separate pull requests when their major versions change. ESLint 9 and TypeScript 6 are the current compatible versions for Slideyard's lint setup.

After an upgrade, commit both `package.json` and `bun.lock`. Open the homepage, switch through the three code examples, try the React checklist, and open a synced presenter and audience window. For production, build the Docker image from the reviewed revision and smoke-test it before updating the deployment.

[Next.js upgrade guide](https://nextjs.org/docs/app/getting-started/upgrading) · [Bun update reference](https://bun.com/docs/pm/cli/update)
