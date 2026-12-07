#!/usr/bin/env bash
# A worktree for a branch, ready to test: scripts/worktree.sh <branch>
# Removes one when its work is merged:      scripts/worktree.sh --remove <branch>
#
# The worktree goes in .claude/worktrees/<branch with / as ->, on a local branch tracking
# origin/<branch> (or a new branch from origin/main when origin has none). Its node_modules is a
# link to this checkout's when the two package-lock.json files match, else its own `npm ci`.
# It merges nothing: run `git merge origin/main` in it yourself when the work needs main.
set -euo pipefail

ROOT=$(git rev-parse --show-toplevel)
remove=0
if [[ "${1:-}" == --remove ]]; then remove=1; shift; fi
BRANCH=${1:?usage: scripts/worktree.sh [--remove] <branch>}
DIR="$ROOT/.claude/worktrees/${BRANCH//\//-}"

if (( remove )); then
  git -C "$ROOT" worktree remove --force "$DIR"
  git -C "$ROOT" branch -d "$BRANCH" || echo "kept branch $BRANCH: not merged into its upstream or HEAD"
  exit 0
fi

git -C "$ROOT" fetch -q origin
if [[ -d "$DIR" ]]; then
  echo "$DIR"; exit 0
fi
if git -C "$ROOT" show-ref -q --verify "refs/heads/$BRANCH"; then
  git -C "$ROOT" worktree add -q "$DIR" "$BRANCH"
elif git -C "$ROOT" show-ref -q --verify "refs/remotes/origin/$BRANCH"; then
  git -C "$ROOT" worktree add -q --track -b "$BRANCH" "$DIR" "origin/$BRANCH"
else
  git -C "$ROOT" worktree add -q --no-track -b "$BRANCH" "$DIR" origin/main
fi

if cmp -s "$ROOT/package-lock.json" "$DIR/package-lock.json" && [[ -d "$ROOT/node_modules" ]]; then
  ln -s "$ROOT/node_modules" "$DIR/node_modules"
else
  (cd "$DIR" && npm ci --silent)
fi
echo "$DIR"
