# Agent notes

Conventions this repository depends on. Each one is here because breaking it
costs something that a green build will not catch.

## Never terminate a process you did not start

Do not run `Stop-Process`, `taskkill`, `kill`, or any equivalent against a
process this session did not start. `Stop-Process -Name node` is forbidden
outright — the DSH host is a `node` process, and killing it kills the session
that is running the command. If a command of your own hangs, cancel its job
with `job_kill`, which terminates the tree that job started and nothing else.

## Run the suite once at a time

Two overlapping `vitest run`s in one worktree produce flakes. Run the tests when
nothing else is building or testing.

## Write source files with the edit tools

Change a source file with the `edit`/`write` tools. A round trip through
`Get-Content`/`Set-Content`, `Out-File`, `>` or `-replace` re-encodes the file —
that is how a UTF-8 file ends up with `?` where an em dash was, and how a
newline gets glued onto the wrong line.

## A UI change refreshes all four README figures

`docs/assets/running.png` and `docs/assets/hover.png` (English, used by `README.md`),
and `docs/assets/running.zh.png` and `docs/assets/hover.zh.png` (Chinese, used by
`README.zh.md`) are committed photographs produced by `pnpm run e2e`: the card while a
command runs, and the hover card a segment opens. So a change to what the card LOOKS
like is not finished until the suite has been re-run and all four images committed.
Nothing else checks them: a stale set goes on making claims about the UI that stopped
being true, while the build, the type checker and every test stay green.

Each figure is shot against its own host. The card's title is the SHELL's own text,
and the language comes from that host's stored `locale.preference`
(`makeFixture(tag, locale)`) — never from the browser, whose locale is only
provisional and is replaced once the plugin activates. Shooting both languages from
one host is therefore a race, not a configuration; `captureFigure` waits for the
expected title before the shutter for the same reason.

## The two invariants

1. **The step marker stays inlined.** `src/instrument.ts` explains why. The
   short form: a helper function that writes the marker becomes the command that
   sets `$?`, so the instrumented command silently reads a different value than
   the plain one. `tests/powershell.spec.ts` runs both shapes against a real
   shell and asserts the difference — if that test ever needs "fixing" to pass,
   the marker was refactored, and the fix belongs in `src/instrument.ts`.

2. **The client bundle stays pure.** `build/tsdown.client.ts` fails the build on
   any `@deepseek-ai/*` VALUE import that is not a platform module
   (`build/platform.ts`), an inline-safe wire layer, or a generated `/remote`
   contribution. Cross-plugin collaboration goes through cordis services.
   Type-only imports are erased and always fine.

## Where the facts came from

`build/platform.ts` is the shell's frozen module table, read back out of the
deployed `@deepseek-ai/dsh-web-frontend` bundle. If the shell's table changes,
that file must change with it: marking a package external that the table cannot
answer is a guaranteed runtime throw, and inlining one the table does answer
duplicates its module identity.

## Tests that talk to a real shell

`tests/powershell.spec.ts` and `scripts/verify-semantics.ts` resolve the shell
the way `@deepseek-ai/dsh-pwsh-local` does (PowerShell 7 install → `pwsh` on
PATH → in-box Windows PowerShell), because on a host without PowerShell 7 the
seam really does run 5.1. `DSH_PWSH_PATH` overrides the search. When no shell
can be spawned the suite reports skips, not failures.

## The DSH 0.3 sandbox run

The browser suite resolves its host through `e2e/helpers/host.ts`: `DSH_BIN`
wins, then a `dsh` shim on PATH, then the newest npx cache entry. To run the
same spec against 0.3 without touching the installed host, point `DSH_BIN` at a
scratch install (the same arrangement the dsh-diff-approval sandbox uses):

```powershell
npm --prefix C:\PROJECTS\_scratch\dsh-030rc1 install   # @deepseek-ai/dsh@0.3.0-rc.1
$env:DSH_BIN = 'C:\PROJECTS\_scratch\dsh-030rc1\node_modules\@deepseek-ai\dsh\lib\bin.js'
pnpm exec playwright test e2e/card.spec.ts
```

Two host-side differences the fixture and the spec absorb, so a future edit does
not re-learn them:

- `e2e/fixtures/seed-session.mjs` detects the session API: 0.2's
  `ctx.sessions.create`, or 0.3's `sessionData.create` +
  `sessions.prepare/enter/announce`. `ctx.tools.get()` throws
  `ToolRegistryUnavailableError` for the first second or two on 0.3 (until the
  tool-registry plugin has selected its root); the live-run poll treats that as
  "not yet", not as "no tool".
- The shell DOM differs between the two lines: the hover card's portal wrapper
  is a `span._portal` on 0.2.2-rc.5 (the spec finds the frame as the
  `[data-step-card]`'s parent, not as `body > div`). `expandTranscript` clicks
  only the wide fold rows in the conversation column, never a call row and never
  the header's "…" button.
