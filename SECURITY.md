# Security

oriko follows the shared rules of the organization honeyglass against supply chain attacks; they
stand in [honeyglass/actions' SECURITY.md](https://github.com/honeyglass/actions/blob/main/SECURITY.md).
This file names only what oriko adds to them, and what is left to you.

## Report a vulnerability

Do not open an issue for a vulnerability. Report it in private, through
[the form of this repository](https://github.com/honeyglass/oriko/security/advisories/new).
Only you and the people who maintain the repository see the report until the fix is published.

## What oriko adds

| Rule                                                                                                        | Protects against                                            | Set in                           |
| :---------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------- | :------------------------------- |
| A program from a release archive is pinned by the sha256 of its archive, checked before every run           | a replaced archive                                          | `tools/baselines/gws.ts`         |
| No job gets a Claude token, as CI makes no model call                                                       | a stolen token, as such a token is valid for a year or more | `.github/workflows/`             |
| oriko keeps its actions in workflow files only, so no update of an action merges by itself                  | an action update that merges unseen                         | your own rule: no check holds it |
| No program code is copied into oriko; the icons in `brand/icons/` are copied from Lucide with their license | code whose origin nobody can see                            | your own rule: no check holds it |

## An example

The example shows how oriko holds a program that no lockfile holds. `pnpm baselines:update`, a
maintainers' tool, has Google turn the example CVs into PDFs. For that it downloads gws, Google
Workspace's command-line program, as a release archive from GitHub, not as an npm package.

1. oriko names gws 0.22.5 and the sha256 of its archive for each of the two macOS
   systems in `tools/baselines/gws.ts`.
2. Before every run it hashes the archive in its cache. A replaced archive no longer matches, and
   nothing of it runs.
3. A system without a line in that table gets no gws and waits.

The opposite case is the skills CLI. `install.sh` loads `skills@1.8.1` with `npx`, by its
version alone: no hash and no lockfile hold that download.

## What you check yourself

| What you do                                                                                                       | Why                                                                                                                                                                                            |
| :---------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| For a fixed commit, clone by hand as the README shows and check out the commit you want                           | the quickstart, `install.sh`, installs the newest commit of `main`, not a fixed one                                                                                                            |
| Raise the version of `skills` only to one at least three days old; to skip it, run `install.sh` with `--no-skill` | `install.sh`, and with it the CI jobs `install` and `quickstart`, and the CI job `skill` load `skills@1.8.1` with `npx`, outside the lockfile and its three days, and its own dependencies too |
| Name the version yourself: `npx skills@1.8.1 add …`                                                               | the README's `npx skills add`, and the one `install.sh` suggests when the skill fails, name no version, so they load the newest one                                                            |
| Install Corepack first, so the hash in `package.json` checks pnpm                                                 | without Corepack, `install.sh` runs the `pnpm` of your `PATH`, and no hash checks it                                                                                                           |
| Install LibreOffice yourself when you want to choose its source                                                   | `install.sh --pdf` installs LibreOffice with your system's package manager, without a pin                                                                                                      |
| Read every change to the CI jobs `install`, `quickstart` and `skill` before you merge it                          | in CI only the job `checks` runs the supply check before and after the install; `install` runs it before only, `quickstart` and `skill` not at all                                             |

What you check for the shared rules stands in
[honeyglass/actions](https://github.com/honeyglass/actions/blob/main/SECURITY.md#what-you-check-yourself).

## When you add something

1. **A program from a release archive**: add its version and the sha256 of each archive to a
   table such as `GWS` in `tools/baselines/gws.ts`, and download nothing unchecked.
2. **A package or a workflow**: follow the shared rules in
   [honeyglass/actions](https://github.com/honeyglass/actions/blob/main/SECURITY.md#when-you-write-a-workflow).
