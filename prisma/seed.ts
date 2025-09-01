import { PrismaClient, Role } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  // Workspace
  const ws = await prisma.workspace.upsert({
    where: { name: "Demo Workspace" },
    update: {},
    create: { name: "Demo Workspace" },
  });

  // Users (emails are placeholders; adjust to your own after first login if needed)
  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: { role: "ADMIN", workspaceId: ws.id },
    create: {
      email: "admin@example.com",
      name: "Admin User",
      role: "ADMIN",
      workspaceId: ws.id,
    },
  });

  const viewer = await prisma.user.upsert({
    where: { email: "viewer@example.com" },
    update: { role: "READONLY", workspaceId: ws.id },
    create: {
      email: "viewer@example.com",
      name: "ReadOnly User",
      role: "READONLY",
      workspaceId: ws.id,
    },
  });

  // Flags
  await prisma.flag.createMany({
    data: [
      {
        key: "new-dashboard",
        description: "Enable new dashboard UI",
        defaultValue: false,
        isEnabled: true,
        rules: [
          { attribute: "country", comparator: "=", value: "IN", rolloutPercentage: 100 },
          { attribute: "email", comparator: "in", value: ["vip@corp.com"], rolloutPercentage: 100 },
          { attribute: "*", comparator: "=", value: "*", rolloutPercentage: 10 }
        ] as any,
        workspaceId: ws.id,
      },
      {
        key: "beta-checkout",
        description: "Gradual rollout of checkout",
        defaultValue: false,
        isEnabled: true,
        rules: [
          { attribute: "tier", comparator: "in", value: ["gold","platinum"], rolloutPercentage: 100 },
          { attribute: "*", comparator: "=", value: "*", rolloutPercentage: 20 }
        ] as any,
        workspaceId: ws.id,
      },
      {
        key: "show-survey",
        description: "Show post-purchase survey",
        defaultValue: true,
        isEnabled: false,
        rules: [] as any,
        workspaceId: ws.id,
      }
    ],
    skipDuplicates: true,
  });

  console.log("Seed complete. Workspace:", ws.name);
}

main().finally(() => prisma.$disconnect());
