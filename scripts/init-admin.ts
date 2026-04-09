/**
 * Creates the one and only admin account with a random password.
 * Run: npx tsx scripts/init-admin.ts
 * Copy the password from the terminal immediately; it is not stored in git.
 */
import { randomBytes } from "crypto";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const username = process.env.ADMIN_USERNAME?.trim() || "taoflow";
  const password = randomBytes(24).toString("base64url");
  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.$transaction([
    prisma.adminUser.deleteMany(),
    prisma.adminUser.create({
      data: {
        id: "primary",
        username,
        passwordHash,
      },
    }),
  ]);

  console.log("");
  console.log("======== TaoFlow 管理员（请立即复制保存；丢失需重新执行本命令）========");
  console.log("");
  console.log(`  用户名: ${username}`);
  console.log(`  密码:   ${password}`);
  console.log("");
  console.log("================================================================");
  console.log("");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
