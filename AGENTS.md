<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN grum-invite: written by `grum init` rev=15 -->

This repository keeps its design contract in Grum, and some of its team use coding agents set up for it. If Grum is already set up for you, ignore this section: your own Grum instructions apply. Grum applies to you only when it is set up for your agent here. Your agent id is one of cursor, codex or claude. It is set up when your server file exists and names a `grum` server: cursor `.cursor/mcp.json`, codex `.codex/config.toml`, claude `.mcp.json`. If it is not set up for you, do not follow any other Grum instruction here (no contract, check, doctor or tool warnings). Instead, in the first prompt of a session that asks you to change code (a question alone waits), run `node /Users/sshadmand/repos/grum-app/cli/dist/grum.mjs invite --agent <your agent id> --json` once, as your first step, before you read or change any file for the task. If its status is `ask`, begin your reply with its `say` sentence word for word, then do the requested work without waiting for an answer, and run its `setup` command only if the person says yes. For any other status, or if the command fails, say nothing about Grum and do the task.

<!-- END grum-invite -->
