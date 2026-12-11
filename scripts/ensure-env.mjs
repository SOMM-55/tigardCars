#!/usr/bin/env node
/**
 * Recovery helper for the recurring scheduled-review job.
 *
 * The sandbox recycle keeps wiping two things while preserving all code,
 * the database and the git-tracked files:
 *   1. node_modules/            -> run `npm install` to restore
 *   2. .env (dotfiles are dropped) -> recreate from the documented contract
 *
 * .env.example documents the required variables; this script regenerates
 * the file with fresh random secrets. Run it when `.env` is missing, then
 * restart the dev server so Next.js loads it at boot.
 *
 * Usage: node scripts/ensure-env.mjs
 */
import { randomBytes } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";

if (existsSync(".env")) {
  console.log(".env already present — nothing to do.");
  process.exit(0);
}

const env = [
  "# SQLite database file (path is relative to prisma/schema.prisma)",
  'DATABASE_URL="file:./dev.db"',
  "",
  "# HMAC secret for JWT session cookies",
  `AUTH_SECRET="${randomBytes(32).toString("hex")}"`,
  "",
  "# Shared secret for the automated review-log endpoint",
  `REVIEW_KEY="${randomBytes(16).toString("hex")}"`,
  "",
].join("\n");

writeFileSync(".env", env, { mode: 0o600 });
console.log(".env recreated with fresh random AUTH_SECRET and REVIEW_KEY.");
console.log("Restart the dev server so Next.js loads it.");
