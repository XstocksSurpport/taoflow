import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

/**
 * Optional: set ADMIN_PASSWORD + ADMIN_USERNAME in .env to seed a known password.
 * Otherwise run `npm run admin:init` once to create the single admin with a random password.
 */
async function main() {
  const pass = process.env.ADMIN_PASSWORD?.trim();
  const username = process.env.ADMIN_USERNAME?.trim() || "taoflow";

  if (!pass) {
    console.log(
      "Seed: skipped admin (no ADMIN_PASSWORD). Run: npm run admin:init",
    );
    return;
  }

  const passwordHash = await bcrypt.hash(pass, 12);
  await prisma.adminUser.upsert({
    where: { id: "primary" },
    update: { username, passwordHash },
    create: { id: "primary", username, passwordHash },
  });

  console.log(`Seed: admin "${username}" updated from ADMIN_PASSWORD in .env`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
