import "dotenv/config";
import { PrismaClient } from "../lib/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { CONTROL_TYPES, makeControlKey } from "../lib/constants";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const prisma = new PrismaClient({ adapter });

const ELEMENTS = ["leftBtn", "rightBtn", "submitBtn", "field1", "field2", "table"] as const;

async function main() {
  for (const page of [1, 2, 3]) {
    for (const element of ELEMENTS) {
      const type =
        element === "field1" || element === "field2"
          ? CONTROL_TYPES.TEXTFIELD
          : element === "table"
            ? CONTROL_TYPES.TABLE
            : CONTROL_TYPES.BUTTON;

      await prisma.control.upsert({
        where: { key: makeControlKey(page, element) },
        update: {},
        create: {
          key: makeControlKey(page, element),
          type,
          disabled: false,
        },
      });
    }
  }

  console.log("Seeded Control registry with 18 rows.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
