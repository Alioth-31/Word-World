@echo off
setlocal EnableExtensions
cd /d "%~dp0.."
where gh >nul 2>nul || (echo GitHub CLI required: https://cli.github.com/ & exit /b 1)
where git >nul 2>nul || (echo Git required: https://git-scm.com/ & exit /b 1)
gh auth status >nul 2>nul || (echo Please run: gh auth login & exit /b 1)
set "dev_branch="
for /f "delims=" %%I in ('git branch --show-current') do set "dev_branch=%%I"
if not "%dev_branch%"=="dev" (echo Switch to the shared dev branch before publishing for review. & exit /b 1)
set "origin_url="
for /f "delims=" %%I in ('git remote get-url --push origin') do set "origin_url=%%I"
if /i not "%origin_url%"=="https://github.com/Alioth-31/Word-World.git" if /i not "%origin_url%"=="git@github.com:Alioth-31/Word-World.git" (echo The Git push destination does not match Alioth-31/Word-World. & exit /b 1)
git -c credential.helper= -c "credential.helper=!gh auth git-credential" push --set-upstream origin "%dev_branch%" || exit /b 1
set "pr_url="
for /f "delims=" %%I in ('gh pr list --repo Alioth-31/Word-World --head "%dev_branch%" --base main --state open --json url --jq .[0].url') do set "pr_url=%%I"
if defined pr_url (
  echo Pull request: %pr_url%
  exit /b 0
)
gh pr create --repo Alioth-31/Word-World --head "%dev_branch%" --base main --fill
exit /b %errorlevel%
