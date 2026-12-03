// Keep one node_modules tree usable from both WSL and Windows.
// npm ci installs native optional packages for the current OS only.
// This adds the other platform's esbuild and rollup packages from the lockfile,
// restores both esbuild binaries, and writes Windows cmd shims next to the Unix bin links.

import { execFileSync } from "node:child_process";
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const lock = JSON.parse(readFileSync(join(root, "package-lock.json"), "utf8"));

const platformKeys = [
  "node_modules/@esbuild/linux-x64",
  "node_modules/@esbuild/win32-x64",
  "node_modules/@rollup/rollup-linux-x64-gnu",
  "node_modules/@rollup/rollup-linux-x64-musl",
  "node_modules/@rollup/rollup-win32-x64-msvc",
];

function packName(lockKey) {
  return lockKey.slice("node_modules/".length);
}

function installFromLock(lockKey) {
  const meta = lock.packages[lockKey];
  if (!meta?.version) {
    throw new Error(`package-lock.json has no version for ${lockKey}`);
  }
  const dest = join(root, lockKey);
  if (existsSync(join(dest, "package.json"))) {
    console.log(`present ${packName(lockKey)}@${meta.version}`);
    return;
  }
  const spec = `${packName(lockKey)}@${meta.version}`;
  const dir = mkdtempSync(join(tmpdir(), "tt-npm-"));
  try {
    const packed = execFileSync("npm", ["pack", spec], {
      cwd: dir,
      encoding: "utf8",
    }).trim().split(/\r?\n/).pop();
    execFileSync("tar", ["-xzf", packed], { cwd: dir });
    mkdirSync(dirname(dest), { recursive: true });
    execFileSync("cp", ["-a", join(dir, "package"), dest]);
    console.log(`installed ${spec}`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function restoreEsbuildBins() {
  const linuxBin = join(root, "node_modules/@esbuild/linux-x64/bin/esbuild");
  const winExe = join(root, "node_modules/@esbuild/win32-x64/esbuild.exe");
  const binDir = join(root, "node_modules/esbuild/bin");
  mkdirSync(binDir, { recursive: true });
  if (existsSync(linuxBin)) {
    const dest = join(binDir, "esbuild");
    copyFileSync(linuxBin, dest);
    chmodSync(dest, 0o755);
  }
  if (existsSync(winExe)) {
    copyFileSync(winExe, join(binDir, "esbuild.exe"));
  }
}

function cmdShim(execLine) {
  return [
    "@ECHO off",
    "GOTO start",
    ":find_dp0",
    "SET dp0=%~dp0",
    "EXIT /b",
    ":start",
    "SETLOCAL",
    "CALL :find_dp0",
    "",
    'IF EXIST "%dp0%\\node.exe" (',
    '  SET "_prog=%dp0%\\node.exe"',
    ") ELSE (",
    '  SET "_prog=node"',
    "  SET PATHEXT=%PATHEXT:;.JS;=;%",
    ")",
    "",
    execLine,
    "",
  ].join("\r\n");
}

function writeWindowsShims() {
  const binDir = join(root, "node_modules/.bin");
  if (!existsSync(binDir)) {
    throw new Error("node_modules/.bin is missing. Run npm ci first.");
  }
  for (const name of readdirSync(binDir)) {
    if (name.endsWith(".cmd") || name.endsWith(".ps1")) continue;
    const linkPath = join(binDir, name);
    let target;
    try {
      target = readlinkSync(linkPath);
    } catch {
      continue;
    }
    const rel = target.replaceAll("/", "\\");
    const execLine = name === "esbuild"
      ? `endLocal & goto #_undefined_# 2>NUL || title %COMSPEC% & "%dp0%\\${rel}.exe" %*`
      : `endLocal & goto #_undefined_# 2>NUL || title %COMSPEC% & "%_prog%"  "%dp0%\\${rel}" %*`;
    writeFileSync(join(binDir, `${name}.cmd`), cmdShim(execLine));
  }
}

for (const key of platformKeys) installFromLock(key);
restoreEsbuildBins();
writeWindowsShims();
console.log("node_modules is linked for WSL and Windows");
