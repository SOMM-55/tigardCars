// One-off: apply the Aurelia S9 hero/gallery refresh to the live database
// (mirrors the updated prisma/seed.ts so no full reseed is needed).
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const IMG = "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt";

async function main() {
  await prisma.vehicle.update({
    where: { slug: "aurelia-s9" },
    data: {
      heroImage: `${IMG}/29a4910c3440.jpg`,
      gallery: JSON.stringify([
        `${IMG}/d6f47fa4b9bb.jpg`,
        `${IMG}/6ba79b2519f4.jpg`,
        `${IMG}/a6e3525883e7.jpg`,
      ]),
    },
  });
  console.log("Aurelia S9 hero/gallery updated.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
