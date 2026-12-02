import { PrismaClient, DealStage, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("password123", 10);

  const manager = await prisma.user.upsert({
    where: { email: "manager@crm.local" },
    update: {},
    create: {
      email: "manager@crm.local",
      name: "Morgan Manager",
      passwordHash,
      role: Role.manager,
    },
  });

  const repData = [
    { email: "alice@crm.local", name: "Alice Rep" },
    { email: "bob@crm.local", name: "Bob Rep" },
    { email: "carol@crm.local", name: "Carol Rep" },
  ];

  const reps = [];
  for (const r of repData) {
    const rep = await prisma.user.upsert({
      where: { email: r.email },
      update: {},
      create: {
        email: r.email,
        name: r.name,
        passwordHash,
        role: Role.rep,
      },
    });
    reps.push(rep);
  }

  const companyNames = [
    { name: "Acme Corp", industry: "Manufacturing", website: "https://acme.example.com" },
    { name: "Globex Inc", industry: "Technology", website: "https://globex.example.com" },
    { name: "Initech", industry: "Software", website: "https://initech.example.com" },
    { name: "Umbrella Co", industry: "Biotech", website: "https://umbrella.example.com" },
    { name: "Stark Industries", industry: "Defense", website: "https://stark.example.com" },
    { name: "Wayne Enterprises", industry: "Conglomerate", website: "https://wayne.example.com" },
  ];

  const existingCompanies = await prisma.company.findMany();
  const companies =
    existingCompanies.length >= 6
      ? existingCompanies
      : await Promise.all(
          companyNames.map((c) => prisma.company.create({ data: c }))
        );

  const existingDealsCount = await prisma.deal.count();
  if (existingDealsCount === 0) {
    const stages: DealStage[] = [
      DealStage.new,
      DealStage.qualified,
      DealStage.proposal,
      DealStage.negotiation,
      DealStage.won,
      DealStage.lost,
    ];

    const today = new Date();
    const dayMs = 24 * 60 * 60 * 1000;

    for (let i = 0; i < 40; i++) {
      const owner = reps[i % reps.length];
      const company = companies[i % companies.length];
      const stage = stages[i % stages.length];
      const isPastDue = i % 5 === 0 && stage !== DealStage.won && stage !== DealStage.lost;
      const offsetDays = isPastDue ? -((i % 10) + 1) : (i % 30) + 5;
      const expectedCloseDate = new Date(today.getTime() + offsetDays * dayMs);
      const value = ((i + 1) * 2500).toFixed(2);

      await prisma.$transaction(async (tx) => {
        const deal = await tx.deal.create({
          data: {
            title: `${company.name} Deal #${i + 1}`,
            companyId: company.id,
            ownerId: owner.id,
            stage,
            stageBeforeClose:
              stage === DealStage.won || stage === DealStage.lost
                ? DealStage.negotiation
                : null,
            value,
            expectedCloseDate,
          },
        });

        await tx.dealEvent.create({
          data: {
            dealId: deal.id,
            actorId: manager.id,
            eventType: "created",
            toStage: stage,
            reason: "Seeded deal",
          },
        });
      });
    }
  }

  console.log("Seed completed: 1 manager, 3 reps, 6 companies, ~40 deals.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
