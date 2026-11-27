// deploy/infra-stack = แม่แบบที่ InfraStack (`infra new … cms-admin` / suite cms-go) คัดลอกไปเป็น project
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const dir = resolve(process.cwd(), "deploy/infra-stack");
const read = (name: string) => readFileSync(resolve(dir, name), "utf8");

function envExample(): Map<string, string> {
  const values = new Map<string, string>();
  for (const raw of read(".env.example").split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const at = line.indexOf("=");
    values.set(line.slice(0, at), line.slice(at + 1));
  }
  return values;
}

// token ที่ InfraStack รู้จัก (scripts/lib/project-tokens.sh)
const knownToken =
  /^__(PROJECT|DB_USER|DB_PASSWORD|DB_RUNTIME_USER|DB_RUNTIME_PASSWORD|GENERATE|GENERATE_B64|PROXY_CIDR|ROOT:[A-Z0-9_]+|SUITE_ORIGIN:(api|admin|site)|SUITE_HOST:(api|admin|site))__$/;

describe("InfraStack deploy template", () => {
  it("has the files InfraStack requires", () => {
    expect(existsSync(resolve(dir, "docker-compose.yml"))).toBe(true);
    expect(existsSync(resolve(dir, ".env.example"))).toBe(true);
    expect(existsSync(resolve(dir, "README.md"))).toBe(true);
  });

  it("only uses tokens InfraStack replaces", () => {
    const tokens = read(".env.example").match(/__[A-Z_]+(:[A-Za-z0-9_]+)?__/g) ?? [];
    expect(tokens.length).toBeGreaterThan(0);
    for (const token of tokens) expect(token).toMatch(knownToken);
  });

  it("wires the suite URLs and rolling deploy settings", () => {
    const env = envExample();
    expect(env.get("APP_IMAGE")).toBe("__PROJECT__:latest");
    expect(env.get("APP_DOMAIN")).toBe("__SUITE_HOST:admin__");
    expect(env.get("PUBLIC_API_BASE_URL")).toBe("__SUITE_ORIGIN:api__/api/v1");
    expect(env.get("ROLLOUT_SERVICE")).toBe("admin");
    expect(env.get("HEALTHCHECK_PATH")).toBe("/healthz");
    expect(env.get("DEPLOY_MIGRATE")).toBe("0");
  });

  it("keeps the compose file safe for zero-downtime deploys", () => {
    const raw = read("docker-compose.yml");
    // ข้อห้ามตรวจเฉพาะ YAML จริง — comment อธิบายได้ (เช่น "ไม่ใส่ container_name")
    const compose = raw
      .split("\n")
      .filter((line) => !line.trim().startsWith("#"))
      .join("\n");
    expect(raw).toContain("# build: ./src");
    expect(compose).toContain("image: ${APP_IMAGE}");
    expect(compose).not.toContain("container_name");
    expect(compose).not.toContain("env_file");
    expect(compose).toContain("test ! -f /tmp/drain && wget -qO /dev/null http://127.0.0.1:8080/healthz");
    expect(compose).toContain("docker-rollout.pre-stop-hook=touch /tmp/drain && sleep 35");
    expect(compose).toContain("traefik.http.routers.__PROJECT__.rule=Host(`${APP_DOMAIN:?set in .env}`)");
    expect(compose).not.toContain("go-lang-admin");
    expect(compose).toContain("read_only: true");
    expect(compose).toContain("cap_drop: [ALL]");
    expect(compose).toContain("no-new-privileges:true");
  });
});
