
import "dotenv/config"
import { randomUUID } from "node:crypto"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "../src/generated/prisma/client.js"

const connectionString = process.env.DATABASE_URL
if(!connectionString) {
  throw new Error("DATABASE_URL is not defined!")
}

const adapter = new PrismaPg({ connectionString })
const prisma  = new PrismaClient({ adapter })

const sports = [
  { name: "Running", slug: "running" },
  { name: "Walking", slug: "walking" },
  { name: "Hiking", slug: "hiking" },
]

async function main() {
  for(const sport of sports) {
    await prisma.sport.upsert({
      where: {
        slug: sport.slug
      },
      update: {
        name: sport.name
      },
      create: {
        id: randomUUID(),
        ...sport,
      }
    })
  }

  console.log("Sports successfully synchronized")
}

main().catch((error) => {
  console.error("Error executing seed:", error)
  process.exitCode = 1
}).finally(async() => {
  await prisma.$disconnect()
})