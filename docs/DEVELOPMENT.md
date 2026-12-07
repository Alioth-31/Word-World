# Development workflow

Work from a Git checkout with `origin` set to `Alioth-31/Word-World`. Update `main` with `git pull --ff-only` and create a `dev/*` branch for each change. Keep source and tests in the canonical [architecture](ARCHITECTURE.md) and use JDK 21 for Android builds.

Run `npm run build` and the relevant browser or Android checks. Review `git status` and `git diff --cached` before committing. Keep personal learning backups, signing keys, credentials, machine-specific settings, and generated builds outside the public repository. Use the Git author identity configured for your own account.

Keep routine development local. Use `scripts/publish-github.cmd` only when the owner asks to sync a complete version update. It pushes the current `dev/*` branch and opens or reports its PR to `main`. Include what changed and how it was tested so collaborators can review that version. Follow the [release policy](RELEASES.md) for merges and APKs.

To undo a change already shared on GitHub, add a `git revert` commit through a PR. To locate a local commit after an accidental reset or branch move, inspect `git reflog` and create a recovery branch at the commit.
