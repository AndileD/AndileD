#!/bin/bash
cd /home/team/shared/site
rm -fr .git/rebase-merge
git rebase origin/main 2>&1
echo "REBASE_DONE=$?"