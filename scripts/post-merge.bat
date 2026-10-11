@echo off
call pnpm install
call pnpm --filter @workspace/db run push
