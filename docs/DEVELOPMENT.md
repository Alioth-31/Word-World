# Development workflow

Work from a Git checkout with `origin` set to `Alioth-31/Word-World`. Start each version on the shared `dev` branch from the latest `main`. Keep source and tests in the canonical [architecture](ARCHITECTURE.md) and use JDK 21 for Android builds.

Run `npm run build` for the offline bundle and the relevant browser checks. For an existing Android project, run `npm run android:sync` before testing the Android bundle. Review `git status` and `git diff --cached` before committing. Keep learning backups, signing credentials and generated builds outside the public repository.

Keep routine development local. When a complete version is ready for review, `scripts/publish-github.cmd` pushes `dev` and opens or reports its PR to `main`. Include the scope and test results. Follow the [release policy](RELEASES.md) for candidate builds, acceptance and publication.

To undo a change already shared on GitHub, add a `git revert` commit through a PR. To locate a local commit after an accidental reset or branch move, inspect `git reflog` and create a recovery branch at the commit.
