-- Paleta de cores escolhida pelo usuário
ALTER TABLE "users" ADD COLUMN "themePalette" TEXT NOT NULL DEFAULT 'verde';
ALTER TABLE "users" ADD COLUMN "themeColor" TEXT;
