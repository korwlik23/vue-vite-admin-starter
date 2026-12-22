import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { afterEach, describe, expect, it } from "vitest";

import { fetchContract } from "../../scripts/contracts/fetch-openapi.mjs";

const temporaryDirectories: string[] = [];
const artifactPath = "openapi/dist/admin.openapi.yaml";
const contents = "openapi: 3.1.0\n";

afterEach(async () => {
  await Promise.all(
    temporaryDirectories.splice(0).map((directory) =>
      rm(directory, { recursive: true, force: true }),
    ),
  );
});

describe("immutable OpenAPI acquisition", () => {
  it("copies only the checksum-verified artifact from the locked API commit", async () => {
    const directory = await temporaryDirectory();
    const outputPath = join(directory, "admin.openapi.yaml");
    const { root, commit } = await apiCheckout({ [artifactPath]: contents });
    const lockPath = join(directory, "lock.json");
    await writeFile(
      lockPath,
      JSON.stringify({ repository, commit, artifactPath, sha256: sha256(contents) }),
    );

    await fetchContract({ lockPath, localRoot: root, outputPath });

    expect(await readFile(outputPath, "utf8")).toBe(contents);
  });

  it("rejects checksum mismatch and traversal paths", async () => {
    const directory = await temporaryDirectory();
    const { root, commit } = await apiCheckout({ [artifactPath]: contents });
    const source = { repository, commit, artifactPath, sha256: sha256(contents) };

    const checksumLock = join(directory, "checksum.json");
    await writeFile(
      checksumLock,
      JSON.stringify({ ...source, sha256: "0".repeat(64) }),
    );
    await expect(
      fetchContract({
        lockPath: checksumLock,
        localRoot: root,
        outputPath: join(directory, "checksum.yaml"),
      }),
    ).rejects.toThrow("checksum");

    const traversalLock = join(directory, "traversal.json");
    await writeFile(
      traversalLock,
      JSON.stringify({ ...source, artifactPath: "../secret" }),
    );
    await expect(
      fetchContract({
        lockPath: traversalLock,
        localRoot: root,
        outputPath: join(directory, "traversal.yaml"),
      }),
    ).rejects.toThrow("artifact path");
  });
});

const execute = promisify(execFile);
const repository = "https://github.com/korwlik23/go-api-starter.git";

// A throwaway API checkout, so the test also runs where ../api does not exist (CI).
async function apiCheckout(files: Record<string, string>) {
  const root = await temporaryDirectory();
  const git = (...args: string[]) => execute("git", ["-C", root, ...args]);
  await git("init", "--quiet");
  await git("config", "core.autocrlf", "false");
  await git("remote", "add", "origin", repository);
  await mkdir(join(root, "openapi/dist"), { recursive: true });
  for (const [path, contents] of Object.entries(files)) {
    await writeFile(join(root, path), contents);
  }
  await git("add", ".");
  await git(
    "-c", "user.name=test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false",
    "commit", "--quiet", "--no-verify", "-m", "fixture",
  );
  const { stdout } = await git("rev-parse", "HEAD");
  return { root, commit: stdout.trim() };
}

function sha256(contents: string): string {
  return createHash("sha256").update(contents).digest("hex");
}

async function temporaryDirectory(): Promise<string> {
  const directory = await mkdtemp(join(tmpdir(), "admin-contract-"));
  temporaryDirectories.push(directory);
  return directory;
}
