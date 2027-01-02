# Development

## Setup

Use Node **24.21.0** and pnpm **12.22.0** from `mise.toml`, and TypeScript **6.0.3**
from `package.json`. Preserve exact pins, `pnpm-lock.yaml` and the isolated
`tooling/eslint/` workspace. The pinned Obsidian **1.13.1** declarations are build
types; the runtime minimum remains **1.14.4**.

```bash
mise trust
mise install
mise exec -- pnpm install --frozen-lockfile
mise exec -- pnpm exec lefthook install
mise exec -- pnpm run check
```

Use `mise exec -- pnpm run dev` to watch, or `mise exec -- pnpm run build` for a
production bundle. [TESTING.md](TESTING.md#automated-checks) lists focused checks
and coverage boundaries. Tests and CI do not launch Obsidian.

Apply formatting and automatic lint fixes with:

```bash
mise exec -- pnpm run format
mise exec -- pnpm run lint:fix
```

Review the resulting diff and address any remaining lint errors. To format only
one file, use `mise exec -- pnpm exec prettier --write CODE_OF_CONDUCT.md`.

Pre-commit formats/lints staged files sequentially and restages fixes; inspect the
index when partially staging. Pre-push runs the full gate. CI runs the same gate
on pushes to `main` and pull requests targeting `main`. Keep host and release
tooling outside `src/`.

## Interface text

Keep visible text, accessible labels, notices and errors in `src/i18n/`, and read
them with `t()` when they are shown. Add each text to `en.ts` and `es.ts` in the
same change; type checks fail when one is missing. Write short, natural Spanish
with the terms and polite form of Obsidian's own
[Spanish translation](https://github.com/obsidianmd/obsidian-translations/blob/master/translations/es.txt).
Do not translate command, palette or focus IDs.

Follow Obsidian's [interface text guidelines](https://docs.obsidian.md/plugins/releasing/guidelines)
and [style guide](https://obsidian.md/help/style-guide), including sentence case.
Lint checks the case of fixed texts in `en.ts`, but not of texts that contain values.
The community directory's scanner skips `i18n` folders, so this local check is the only
automated one for these files.

## Dependency updates

[Dependabot](../.github/dependabot.yml) checks the pnpm workspace and pinned
GitHub Actions every Friday (UTC). It groups minor and patch updates per ecosystem, opens
majors separately and waits three days after a release, so pnpm's
minimum release age check passes in CI. Security updates are not delayed. It does
not propose `obsidian` updates or major `typescript` and `@types/node` updates,
because those follow the pinned toolchain and declarations. Node, pnpm and the
mise version in CI are updated by hand. When updating pnpm, prefer the version in
[Dependabot's npm image](https://github.com/dependabot/dependabot-core/blob/main/npm_and_yarn/Dockerfile):
other pinned pnpm 12 versions can make its npm jobs
[fail to start](https://github.com/dependabot/dependabot-core/issues/17187).

Review Dependabot PRs like other changes: the `build` check must pass, and lint
rule or type changes need the same attention as manual upgrades. Run
`mise exec -- pnpm audit` to check advisories locally. When a fix exists only
outside a consumer's semver range, add a narrow, commented override in
`pnpm-workspace.yaml` after checking that the consumer is compatible with the
patched release, and remove it once upstream ranges allow that release. Dependabot
does not update overrides, so recheck them when the audit reports an advisory.

## Test in Windows Obsidian

Develop in WSL and deploy only to the existing synthetic **ColorsTest** vault.

```bash
cp .env.local.example .env.local
# Set OBSIDIAN_TEST_VAULT to /mnt/c/ObsidianDev/ColorsTest.
mise exec -- pnpm run dev:deploy
```

Keep `.env.local` private. `OBSIDIAN_CONFIG_DIR` optionally selects a renamed
configuration directory. Deployment builds and stages only `main.js`,
`manifest.json` and `styles.css`, replacing JS last. It preserves `data.json` and
unrelated files; symlink destinations and concurrent deployments are rejected.
Reload the plugin after deployment and fetch a fresh instance before testing.

Enable the plugin in **Settings → Community plugins**. With the Windows CLI
available, put `vault=ColorsTest` before every command:

```bash
cmd.exe /C "obsidian vault=ColorsTest help"
cmd.exe /C "obsidian vault=ColorsTest plugin:reload id=colors-for-folders-files-and-tabs"
cmd.exe /C "obsidian vault=ColorsTest dev:errors"
cmd.exe /C "obsidian vault=ColorsTest dev:screenshot path=.obsidian/cfft-check.png"
```

If PATH does not resolve it, a per-user Windows installation typically uses the
following path. Replace `<UserName>` with your Windows account folder before
running the command; adjust the path if Obsidian was installed elsewhere.

```bash
cmd.exe /C '"C:\Users\<UserName>\AppData\Local\Programs\Obsidian\Obsidian.com" vault=ColorsTest help'
```

Use CLI help for syntax. Run commands sequentially and safely quote Windows
metacharacters; keep encoded/quoted eval arguments below **1,800 bytes**. Wait for
layout readiness, show the window and scroll virtualized rows into view. Screenshot
paths are vault-relative with forward slashes; inspect captures before claiming success.
Restart only after confirming ColorsTest is the only open vault. Another vault or
installing third-party themes/plugins requires explicit authorization.

Follow [safe testing](TESTING.md#safe-colorstest-procedure) for exact backups and
restoration of settings, fixtures, probes and window state. Record actual results
and limitations in the PR or review notes, following [TESTING.md](TESTING.md).

## Documentation and assets

Use [USER_GUIDE.md](USER_GUIDE.md) for workflows, [ACCESSIBILITY.md](ACCESSIBILITY.md)
for keyboard/support scope and [ARCHITECTURE.md](ARCHITECTURE.md) for design.
Presentation screenshots belong in [assets/images](../assets/images/README.md).
Keep Markdown concise and repair
relative links/anchors when moving files. Do not commit generated bundles,
credentials, dependencies, vault data or recovery copies.

## Releases

See [RELEASE.md](RELEASE.md) for maintenance releases, automatic versioning and
changelogs, GitHub configuration, publication and recovery.
