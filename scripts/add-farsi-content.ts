// Idempotent: fills the optional Farsi content columns for the six seeded
// vehicles (matched by slug). Safe to re-run; never deletes or resets rows.
import { PrismaClient } from "@prisma/client";
import { FA_CONTENT } from "../prisma/farsi-content";

const prisma = new PrismaClient();

async function main() {
  for (const entry of FA_CONTENT) {
    await prisma.vehicle.update({
      where: { slug: entry.slug },
      data: {
        nameFa: entry.nameFa,
        taglineFa: entry.taglineFa,
        descriptionFa: entry.descriptionFa,
        highlightsFa: JSON.stringify(entry.highlightsFa),
      },
    });
    console.log(`Farsi content set for ${entry.slug}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
