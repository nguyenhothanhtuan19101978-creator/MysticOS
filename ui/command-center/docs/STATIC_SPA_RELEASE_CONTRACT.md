# MysticOS Static SPA Release Contract

**Status:** source contract only; no built artifact has been inspected or approved for deployment.

## Tracked source contract

- \`npm run build\` runs the TypeScript project build (\`tsc -b\`) followed by Vite production build.
- \`vite.config.ts\` does not override \`build.outDir\`, so Vite's default build output path is \`dist/\`.
- Production build sets \`build.copyPublicDir: false\`; Vite's development server can still serve the normal \`public/\` directory, but production output does not bulk-copy it.
- A build-only plugin emits exactly the allowlisted \`public/favicon.svg\` and \`public/icons.svg\` assets. Files under \`public/evidence/\` are not emitted into \`dist/\`.
- The static release source audit checks the explicit two-file allowlist and blocks bulk public-directory copying or expansion of that allowlist.
- \`index.html\` supplies the SPA root element and \`/src/main.tsx\` module entry.
- \`dist/\` is ignored by Git. Its presence, contents, provenance and integrity are not established by this source audit.
- The Vite \`server\` and \`preview\` configurations are development/operator tooling, not a production edge. In particular, Vite preview proxy declarations must not be used as a substitute for an explicitly reviewed Caddy static-only policy.

## Required evidence before any release

1. Build from an explicitly reviewed commit using the pinned Node/npm toolchain.
2. Record the exact source commit and build command/result.
3. Enumerate the generated \`dist/\` files and verify that the output contains only intended static assets, including absence of \`evidence/\`.
4. Generate and retain SHA-256 hashes for the release files or immutable release archive.
5. Review SPA fallback behavior, base path, asset caching and immutable naming.
6. Copy to a separately designated release directory only after its path, owner and ACL are reviewed; make published assets read-only to the serving identity.
7. Preserve the prior release and document rollback.
8. Serve static files only. No Vite dev server, Vite preview server, API proxy, Node port, secret, or backend credential may be exposed through the static release.

## Scope and non-actions

\`npm run mysticos:ops:static-release-audit\` checks only tracked package metadata, Vite configuration, \`index.html\`, and \`.gitignore\`. It does not run the build, inspect the local \`dist/\` directory, hash files, inspect ACLs, select a release destination, copy files, execute Caddy, or deploy anything.

A source-contract PASS is not artifact verification, release approval, Caddy readiness, SCM installation authorization, or production activation authorization.
