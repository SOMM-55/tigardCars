import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { FA_CONTENT } from "./farsi-content";

const prisma = new PrismaClient();

const IMG = "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt";

const faFor = (slug: string) => {
  const entry = FA_CONTENT.find((item) => item.slug === slug);
  return entry
    ? {
        nameFa: entry.nameFa,
        taglineFa: entry.taglineFa,
        descriptionFa: entry.descriptionFa,
        highlightsFa: JSON.stringify(entry.highlightsFa),
      }
    : {};
};

// Guide prices in millions of toman, based on advertised Iranian market
// prices (December 2026 / Azar 1405). Market rates move daily.
const vehicleSpecs = [
  {
    slug: "lucano-l7",
    name: "LUCANO L7",
    category: "CROSSOVER",
    tagline: "Iran's new premium crossover.",
    description:
      "The Lucano L7 is Mammut Khodro's crossover, built on the Jaecoo J7 that has redefined what a premium car in the Iranian market can be. A 197-horsepower 1.6 TGDI, a seven-speed dual-clutch gearbox, level-2 driver assistance and a 490-litre boot make it the most complete new crossover on our floor.",
    price: 10200,
    heroImage: `${IMG}/0451a26696fc.jpg`,
    gallery: [`${IMG}/cbdea157b6bb.jpg`, `${IMG}/7351e4bfe559.jpg`],
    videoUrl: "/videos/night-city.mp4",
    power: "197 hp",
    torque: "290 Nm",
    acceleration: "≈ 8.5s",
    topSpeed: "1.6L TGDI",
    range: null as string | null,
    drivetrain: "FWD (AWD optional)",
    seats: 5,
    transmission: "7-speed dual-clutch",
    featured: true,
  },
  {
    slug: "lucano-l8",
    name: "LUCANO L8",
    category: "SUV",
    tagline: "The seven-seat flagship of Mammut.",
    description:
      "The L8 is the flagship seven-seat SUV of the Lucano range in Iran. A 2.0-litre turbo with 245 hp, 390 Nm of torque and a 2,820 mm wheelbase translate into genuine three-row comfort, with all-wheel drive as standard.",
    price: 13050,
    heroImage: `${IMG}/035ea6d27016.jpg`,
    gallery: [`${IMG}/9a023756173f.jpg`, `${IMG}/80c56c78d4e3.jpg`],
    videoUrl: "/videos/highway-sunset.mp4",
    power: "245 hp",
    torque: "390 Nm",
    acceleration: "≈ 8.1s",
    topSpeed: "2.0L TGDI",
    range: null as string | null,
    drivetrain: "AWD",
    seats: 7,
    transmission: "7-speed dual-clutch",
    featured: true,
  },
  {
    slug: "fownix-f8",
    name: "FOWNIX F8",
    category: "SUV",
    tagline: "The Tiggo 8 Pro Max, from Modiran.",
    description:
      "Sold by Modiran Khodro under the Fownix badge, the F8 is the Chery Tiggo 8 Pro Max: a seven-seat family flagship with a 254-horsepower 2.0 TGDI, 390 Nm of torque and a seven-speed dual-clutch gearbox.",
    price: 8900,
    heroImage: `${IMG}/a1b4aaa82b39.jpg`,
    gallery: [`${IMG}/e70336f5d675.jpg`],
    videoUrl: "/videos/garage.mp4",
    power: "254 hp",
    torque: "390 Nm",
    acceleration: "≈ 7.5s",
    topSpeed: "2.0L TGDI",
    range: null as string | null,
    drivetrain: "FWD (AWD optional)",
    seats: 7,
    transmission: "7-speed dual-clutch",
    featured: true,
  },
  {
    slug: "fownix-fx",
    name: "FOWNIX FX",
    category: "CROSSOVER",
    tagline: "The coupe-styled Omoda 5.",
    description:
      "The Fownix FX is the Chery Omoda 5 as sold in Iran — a coupe-styled crossover with a 197-horsepower 1.6 turbo, a wet seven-speed dual-clutch gearbox and one of the quickest sprints in its class: 0-100 in eight seconds.",
    price: 9350,
    heroImage: `${IMG}/b21f198e1a47.jpg`,
    gallery: [`${IMG}/9f783417ab8c.jpg`],
    videoUrl: "/videos/engine.mp4",
    power: "197 hp",
    torque: "290 Nm",
    acceleration: "8.0s",
    topSpeed: "1.6L TGDI",
    range: null as string | null,
    drivetrain: "FWD",
    seats: 5,
    transmission: "7-speed wet dual-clutch",
    featured: false,
  },
  {
    slug: "haval-h6-hev",
    name: "HAVAL H6 HEV",
    category: "HYBRID",
    tagline: "Hybrid calm for family duty.",
    description:
      "Great Wall's Haval H6 hybrid pairs a 1.5-litre turbo with an electric motor for a combined 243 hp and 530 Nm of system torque, keeping combined consumption around five litres per 100 km — rare calm at Iranian fuel prices.",
    price: 9000,
    heroImage: `${IMG}/021c3ca699a0.jpg`,
    gallery: [`${IMG}/d974ced08761.jpg`, `${IMG}/a0c92db0a4c3.png`],
    videoUrl: "/videos/highway-sunset.mp4",
    power: "243 hp (hybrid)",
    torque: "530 Nm (system)",
    acceleration: "≈ 8.0s",
    topSpeed: "1.5L turbo hybrid",
    range: null as string | null,
    drivetrain: "FWD",
    seats: 5,
    transmission: "DHT hybrid",
    featured: false,
  },
  {
    slug: "gac-gs8",
    name: "GAC GS8",
    category: "SUV",
    tagline: "The flagship seven-seater.",
    description:
      "The GS8 is the largest SUV on our floor: a 2.0-litre GDI turbo with 248 hp and 400 Nm, a six-speed automatic and all-wheel drive, wrapped in Trumpchi's bold flagship design.",
    price: 12000,
    heroImage: `${IMG}/df64d6b4e69b.jpeg`,
    gallery: [`${IMG}/37921b936626.jpg`],
    videoUrl: "/videos/garage.mp4",
    power: "248 hp",
    torque: "400 Nm",
    acceleration: "≈ 8.5s",
    topSpeed: "2.0L GDI",
    range: null as string | null,
    drivetrain: "AWD",
    seats: 7,
    transmission: "6-speed automatic",
    featured: false,
  },
  {
    slug: "kmc-j7",
    name: "KMC J7",
    category: "SEDAN",
    tagline: "The liftback sedan from Kerman Motor.",
    description:
      "Kerman Motor's J7 is the facelifted JAC J7: a fastback-style liftback sedan with a 172-horsepower 1.5 GDI turbo, 300 Nm of torque and a six-speed automatic, plus a panoramic sunroof and a 360-degree camera.",
    price: 4950,
    heroImage: `${IMG}/e7ab0103b9f8.jpg`,
    gallery: [`${IMG}/c7fcd28554c4.jpeg`],
    videoUrl: "/videos/night-city.mp4",
    power: "172 hp",
    torque: "300 Nm",
    acceleration: "≈ 9.5s",
    topSpeed: "1.5L GDI",
    range: null as string | null,
    drivetrain: "FWD",
    seats: 5,
    transmission: "6-speed automatic",
    featured: false,
  },
];

async function main() {
  await prisma.campaign.deleteMany();
  await prisma.deal.deleteMany();
  await prisma.serviceTicket.deleteMany();
  await prisma.user.deleteMany();
  await prisma.reviewLog.deleteMany();
  await prisma.testDrive.deleteMany();
  await prisma.inquiry.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.adminUser.deleteMany();

  const passwordHash = await bcrypt.hash("TigardAdmin2026!", 10);
  const staffHash = async (password: string) => bcrypt.hash(password, 10);

  await prisma.adminUser.createMany({
    data: [
      {
        email: "admin@tigardcars.com",
        passwordHash,
        name: "Tigard Administrator",
        department: "MANAGEMENT",
      },
      {
        email: "sales@tigardcars.com",
        passwordHash: await staffHash("TigardSales2026!"),
        name: "Sina Salehi",
        department: "SALES",
      },
      {
        email: "finance@tigardcars.com",
        passwordHash: await staffHash("TigardFinance2026!"),
        name: "Farid Farsi",
        department: "FINANCE",
      },
      {
        email: "service@tigardcars.com",
        passwordHash: await staffHash("TigardService2026!"),
        name: "Nima Niknam",
        department: "SERVICE",
      },
      {
        email: "marketing@tigardcars.com",
        passwordHash: await staffHash("TigardMarketing2026!"),
        name: "Maryam Mohseni",
        department: "MARKETING",
      },
    ],
  });

  await prisma.user.create({
    data: {
      email: "sara.ahmadi@example.com",
      passwordHash: await staffHash("TigardUser2026!"),
      name: "Sara Ahmadi",
      phone: "+98 912 000 1234",
    },
  });

  const vehicles: import("@prisma/client").Vehicle[] = [];
  for (const spec of vehicleSpecs) {
    vehicles.push(
      await prisma.vehicle.create({
        data: {
          ...spec,
          gallery: JSON.stringify(spec.gallery),
          status: "PUBLISHED",
          ...faFor(spec.slug),
        },
      })
    );
  }

  const bySlug = (slug: string) => vehicles.find((v) => v.slug === slug)!;

  await prisma.testDrive.createMany({
    data: [
      {
        fullName: "Sara Ahmadi",
        email: "sara.ahmadi@example.com",
        phone: "+98 912 000 1234",
        vehicleId: bySlug("lucano-l7").id,
        preferredDate: "2026-12-18",
        preferredTime: "Morning",
        message: "Interested in the SHS-P hybrid trim if it reaches the floor.",
        status: "PENDING",
      },
      {
        fullName: "Mohammad Rezaei",
        email: "m.rezaei@example.com",
        phone: "+98 912 555 0188",
        vehicleId: bySlug("fownix-f8").id,
        preferredDate: "2026-12-16",
        preferredTime: "Afternoon",
        message: "Bringing the family; the third row is the deciding factor.",
        status: "CONFIRMED",
      },
      {
        fullName: "Niloofar Karimi",
        email: "n.karimi@example.com",
        phone: "+98 935 222 7711",
        vehicleId: bySlug("lucano-l8").id,
        preferredDate: "2026-11-28",
        preferredTime: "Morning",
        message: null,
        status: "COMPLETED",
      },
      {
        fullName: "Ali Tehrani",
        email: "ali.tehrani@example.com",
        phone: "+98 901 777 0432",
        vehicleId: bySlug("gac-gs8").id,
        preferredDate: "2026-12-20",
        preferredTime: "Evening",
        message: "Weekend evening preferred; coming from Karaj.",
        status: "PENDING",
      },
      {
        fullName: "Mina Kaviani",
        email: "mina.kaviani@example.com",
        phone: "+98 919 344 9002",
        vehicleId: bySlug("haval-h6-hev").id,
        preferredDate: "2026-11-14",
        preferredTime: "Afternoon",
        message: "Curious about real fuel consumption in city traffic.",
        status: "COMPLETED",
      },
      {
        fullName: "Reza Hashemi",
        email: "r.hashemi@example.com",
        phone: "+98 903 121 8655",
        vehicleId: bySlug("fownix-fx").id,
        preferredDate: "2026-10-30",
        preferredTime: "Morning",
        message: null,
        status: "CANCELLED",
      },
    ],
  });

  await prisma.inquiry.createMany({
    data: [
      {
        fullName: "Sara Ahmadi",
        email: "sara.ahmadi@example.com",
        subject: "Fownix FX vs Lucano L7",
        message:
          "I am choosing between the Fownix FX Premium and the Lucano L7. Could you compare their warranty terms and current delivery times?",
        status: "NEW",
      },
      {
        fullName: "Mohammad Rezaei",
        email: "m.rezaei@example.com",
        subject: "Fleet pricing for five KMC J7",
        message:
          "Our company is evaluating five KMC J7 sedans for the sales team. Could you share fleet pricing and the service schedule?",
        status: "READ",
      },
      {
        fullName: "Mina Kaviani",
        email: "mina.kaviani@example.com",
        subject: "Does the H6 HEV need charging?",
        message:
          "Does the Haval H6 HEV need external charging, or does it charge itself? Also, is the battery covered by the warranty?",
        status: "NEW",
      },
      {
        fullName: "Ali Tehrani",
        email: "ali.tehrani@example.com",
        subject: "GS8 test drive outside Tehran",
        message:
          "Is it possible to arrange a GS8 test drive in Karaj, or should I come to the Valiasr showroom?",
        status: "READ",
      },
    ],
  });

  await prisma.deal.createMany({
    data: [
      {
        customerName: "Mohammad Rezaei",
        customerPhone: "+98 912 555 0188",
        vehicleId: bySlug("lucano-l7").id,
        amount: 10200,
        stage: "PENDING",
        note: "Wants pearl white; asked about the 60-month payment plan.",
      },
      {
        customerName: "Niloofar Karimi",
        customerPhone: "+98 935 222 7711",
        vehicleId: bySlug("fownix-f8").id,
        amount: 8900,
        stage: "APPROVED",
        note: "Deposit receipt verified; allocation confirmed.",
      },
      {
        customerName: "Ali Tehrani",
        customerPhone: "+98 901 777 0432",
        vehicleId: bySlug("gac-gs8").id,
        amount: 12000,
        stage: "CONTRACT",
        note: "Contract signed; delivery expected within three weeks.",
      },
      {
        customerName: "Reza Hashemi",
        customerPhone: "+98 903 121 8655",
        vehicleId: bySlug("haval-h6-hev").id,
        amount: 9000,
        stage: "DELIVERED",
        note: null,
      },
      {
        customerName: "Sara Ahmadi",
        customerPhone: "+98 912 000 1234",
        vehicleId: bySlug("fownix-fx").id,
        amount: 9350,
        stage: "PENDING",
        note: "Comparing the FX Premium against the Lucano L7.",
      },
      {
        customerName: "Hossein Moradi",
        customerPhone: "+98 938 444 2109",
        vehicleId: bySlug("kmc-j7").id,
        amount: 4950,
        stage: "CANCELLED",
        note: "Bought a used Tiggo 8 Pro through a private listing instead.",
      },
    ],
  });

  await prisma.serviceTicket.createMany({
    data: [
      {
        customerName: "Niloofar Karimi",
        customerPhone: "+98 935 222 7711",
        vehicleName: "Lucano L8",
        plate: "22 ب 417",
        serviceType: "MAINTENANCE",
        description: "10,000 km scheduled service per the Mammut service book.",
        status: "COMPLETED",
        scheduledFor: "2026-11-02",
      },
      {
        customerName: "Ali Tehrani",
        customerPhone: "+98 901 777 0432",
        vehicleName: "Fownix F8",
        plate: "55 د 723",
        serviceType: "REPAIR",
        description: "Rear parking sensor triggers a false alarm when reversing.",
        status: "IN_PROGRESS",
        scheduledFor: "2026-12-12",
      },
      {
        customerName: "Reza Hashemi",
        customerPhone: "+98 903 121 8655",
        vehicleName: "Haval H6 HEV",
        plate: "12 ص 908",
        serviceType: "MAINTENANCE",
        description: "Hybrid battery health check and software update.",
        status: "NEW",
        scheduledFor: "2026-12-15",
      },
      {
        customerName: "Sara Ahmadi",
        customerPhone: "+98 912 000 1234",
        vehicleName: "Fownix FX",
        plate: "77 ط 451",
        serviceType: "WARRANTY",
        description: "Infotainment unit reboots intermittently on cold starts.",
        status: "AWAITING_PARTS",
        scheduledFor: "2026-12-19",
      },
      {
        customerName: "Mohammad Rezaei",
        customerPhone: "+98 912 555 0188",
        vehicleName: "KMC J7",
        plate: "31 گ 620",
        serviceType: "INSPECTION",
        description: "Pre-purchase inspection request for a used listing.",
        status: "COMPLETED",
        scheduledFor: "2026-11-20",
      },
      {
        customerName: "Mina Kaviani",
        customerPhone: "+98 919 344 9002",
        vehicleName: "GAC GS8",
        plate: "18 ل 244",
        serviceType: "REPAIR",
        description: "Sunroof rattles over expansion joints.",
        status: "CANCELLED",
        scheduledFor: "2026-11-08",
      },
    ],
  });

  await prisma.campaign.createMany({
    data: [
      {
        name: "Lucano L8 launch film",
        channel: "INSTAGRAM",
        budget: 800,
        impressions: 1240000,
        clicks: 38400,
        leads: 214,
        status: "ACTIVE",
      },
      {
        name: "Tehran Auto Show presence",
        channel: "OUTDOOR",
        budget: 1500,
        impressions: 900000,
        clicks: 21000,
        leads: 187,
        status: "ACTIVE",
      },
      {
        name: "Fownix FX test-drive funnel",
        channel: "GOOGLE",
        budget: 600,
        impressions: 720000,
        clicks: 29500,
        leads: 163,
        status: "ACTIVE",
      },
      {
        name: "Winter hybrid campaign",
        channel: "INSTAGRAM",
        budget: 1200,
        impressions: 1500000,
        clicks: 47000,
        leads: 240,
        status: "PAUSED",
      },
      {
        name: "Summer SUV bundle",
        channel: "TELEGRAM",
        budget: 400,
        impressions: 480000,
        clicks: 12600,
        leads: 88,
        status: "ENDED",
      },
    ],
  });

  console.log(
    "Seed complete: 5 department admins, 1 customer, 7 vehicles, 6 test drives, 4 inquiries, 6 deals, 6 service tickets, 5 campaigns."
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
