// Build de produção: gera o Prisma Client, aplica as migrations
// pendentes no banco (migrate deploy) e só então compila o Next.
// Sem isso, colunas novas do schema não existem em produção e a
// API quebra (foi o erro "themePalette does not exist").
import { execSync } from "node:child_process";

const env = { ...process.env };
// Migration precisa de conexão direta (sem pooler). Na Vercel/Neon
// DATABASE_URL_UNPOOLED já existe; localmente cai para DATABASE_URL.
if (!env.DATABASE_URL_UNPOOLED && env.DATABASE_URL) {
  env.DATABASE_URL_UNPOOLED = env.DATABASE_URL;
}
// Evita timeout de advisory lock no Neon (mesmo cuidado dos outros apps).
env.PRISMA_SCHEMA_DISABLE_ADVISORY_LOCK = "1";

function run(cmd) {
  console.log(`\n> ${cmd}`);
  execSync(cmd, { stdio: "inherit", env });
}

run("npx prisma generate");
if (env.DATABASE_URL) {
  run("npx prisma migrate deploy");
} else {
  console.log("DATABASE_URL ausente: pulando migrate deploy (build local).");
}
run("npx next build");
