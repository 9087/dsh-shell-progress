/**
 * Shared browser platform modules of the DeepSeek Harness web shell.
 *
 * This is the shell's frozen module table, read back out of the deployed
 * `@deepseek-ai/dsh-web-frontend` bundle and checked against the harness source
 * (`packages/client/web/src/platform.ts`, MIT). The deployed 0.2.2-rc.5 table is
 * exactly these 11 entries, `zod` and `@tanstack/react-virtual` included (the 0.2
 * source-level table did not list those two); the 0.3.0-rc.1 source-level table is
 * the same 11. Every specifier here is external at bundle time and is answered by
 * the loader's injected `require` at runtime. The built client bundle imports only
 * `react`, `react/jsx-runtime` and `@deepseek-ai/dsh-client-ui-primitives`, all
 * three in the table on both lines.
 *
 * Two rules follow, and both have bitten real plugins:
 *
 * 1. A specifier listed here must be one the shell actually seeds. Marking a
 *    package external that the table cannot answer is a guaranteed runtime
 *    throw; inlining a package the table DOES answer duplicates its module
 *    identity (two copies of `ui-slots`, two slot registries).
 * 2. Anything else under `@deepseek-ai/*` must be a type-only import (erased)
 *    or it fails the bundle-purity gate in `./tsdown.client.ts`.
 *
 * A 0.3 client package may also declare `dsh.client.external` for module-table
 * requests beyond this baseline; this plugin only imports baseline entries, so
 * it declares none.
 *
 * @module build/platform
 */

/** The module specifiers the shell shares into the frozen module table. */
export const PLATFORM_MODULES = [
  'react',
  'react/jsx-runtime',
  'react-dom',
  'react-dom/client',
  '@deepseek-ai/cordis',
  'zod',
  '@tanstack/react-virtual',
  '@deepseek-ai/dsh-client-store',
  '@deepseek-ai/dsh-client-ui-slots',
  '@deepseek-ai/dsh-client-ui-primitives',
  '@deepseek-ai/dsh-client-ui-dockkit',
] as const

/** One platform module specifier (a seed-table key). */
export type PlatformModule = (typeof PLATFORM_MODULES)[number]
