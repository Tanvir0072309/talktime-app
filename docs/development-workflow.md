# Fork to pull request

Fork [digoltech/talktime-app](https://github.com/digoltech/talktime-app) in GitHub. If private forking is unavailable, ask your mentor for an approved private branch. Never mirror private code publicly.

Replace YOUR-HANDLE, 156 and the example file with your details.

```sh
git clone https://github.com/YOUR-HANDLE/talktime-app.git
cd talktime-app
git remote add upstream https://github.com/digoltech/talktime-app.git
git fetch upstream
git switch -c docs/156-installation upstream/main
```

Follow [setup](getting-started.md), make your change and verify the corrected step. Then run:

```sh
git status --short
git add docs/getting-started.md
git diff --cached
git commit -m "docs(setup): explain local database configuration"
git push -u origin HEAD
```

Open a PR to digoltech/talktime-app main. Use the same title as the commit, include **Closes #156** and describe verification. Wait for CI and owner review. Update your own branch when asked. See [Git standards](../GIT-STANDARD.md) for conflicts and cleanup.
