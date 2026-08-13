#!/bin/bash
cd /home/team/shared/site
mkdir -p .tmp
chmod 777 .tmp
echo "Running bun install..."
bun install 2>&1
echo "Exit code: $?"