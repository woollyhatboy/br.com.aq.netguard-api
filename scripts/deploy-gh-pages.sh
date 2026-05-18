#!/usr/bin/env bash
#
# Deploy do build de produção do Angular para a branch `gh-pages`
# usando apenas git + ng build. Sem ferramentas externas.
#
# Uso: npm run deploy:github-pages
#
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

# 1. Descobrir o nome do repositório a partir do remote
REMOTE_URL="$(git config --get remote.origin.url)"
if [[ -z "$REMOTE_URL" ]]; then
  echo "Erro: nenhum remote 'origin' configurado." >&2
  exit 1
fi
REPO_NAME="$(basename -s .git "$REMOTE_URL")"
BASE_HREF="/${REPO_NAME}/"

# 2. Identificar o nome do projeto Angular (do angular.json)
PROJECT_NAME="$(node -e "console.log(Object.keys(require('./angular.json').projects)[0])")"
DIST_ROOT="dist/${PROJECT_NAME}"

echo "==> Repo:        $REPO_NAME"
echo "==> Projeto:     $PROJECT_NAME"
echo "==> base-href:   $BASE_HREF"

# 3. Verificar que não há mudanças pendentes na branch atual
if [[ -n "$(git status --porcelain)" ]]; then
  echo "Erro: working tree sujo. Faça commit ou stash antes de fazer deploy." >&2
  git status --short
  exit 1
fi
CURRENT_BRANCH="$(git rev-parse --abbrev-ref HEAD)"
echo "==> Branch atual: $CURRENT_BRANCH"

# 4. Limpar dist e gerar build de produção
rm -rf dist
echo "==> Rodando: ng build --base-href $BASE_HREF"
npx ng build --base-href "$BASE_HREF"

# 5. Localizar a pasta correta do build (dist/<project> ou dist/<project>/browser)
if [[ -d "$DIST_ROOT/browser" ]]; then
  BUILD_DIR="$DIST_ROOT/browser"
else
  BUILD_DIR="$DIST_ROOT"
fi
echo "==> Build dir:   $BUILD_DIR"

# 6. SPA fallback (GitHub Pages serve 404.html em rotas inexistentes — copiamos
#    o index.html para que o Angular Router assuma) + .nojekyll (impede o Jekyll
#    de filtrar arquivos com _ no nome).
cp "$BUILD_DIR/index.html" "$BUILD_DIR/404.html"
touch "$BUILD_DIR/.nojekyll"

# 7. Garantir que a branch gh-pages exista (local ou remota); senão, criar orfã.
WORKTREE_DIR="$(mktemp -d -t gh-pages-XXXXXX)"
trap 'git worktree remove --force "$WORKTREE_DIR" >/dev/null 2>&1 || true; rm -rf "$WORKTREE_DIR"' EXIT

git fetch origin gh-pages >/dev/null 2>&1 || true

if git show-ref --verify --quiet refs/heads/gh-pages; then
  git worktree add "$WORKTREE_DIR" gh-pages
elif git ls-remote --exit-code --heads origin gh-pages >/dev/null 2>&1; then
  git worktree add -B gh-pages "$WORKTREE_DIR" origin/gh-pages
else
  echo "==> Branch gh-pages não existe — criando órfã."
  git worktree add --detach "$WORKTREE_DIR"
  (
    cd "$WORKTREE_DIR"
    git checkout --orphan gh-pages
    git rm -rf . >/dev/null 2>&1 || true
  )
fi

# 8. Limpar conteúdo antigo do worktree e copiar o build novo.
(
  cd "$WORKTREE_DIR"
  # apaga tudo exceto .git
  find . -mindepth 1 -maxdepth 1 ! -name '.git' -exec rm -rf {} +
)
cp -R "$BUILD_DIR"/. "$WORKTREE_DIR"/

# 9. Commit + push
(
  cd "$WORKTREE_DIR"
  git add -A
  if git diff --cached --quiet; then
    echo "==> Nada mudou — pulando commit."
  else
    git commit -m "deploy github pages"
  fi
  git push -u origin gh-pages
)

echo
echo "==> Deploy concluído."
echo "==> URL: https://$(echo "$REMOTE_URL" | sed -E 's#.*github.com[:/]([^/]+)/.*#\1#').github.io/${REPO_NAME}/"
echo "==> Branch principal ($CURRENT_BRANCH) permaneceu intacta."
