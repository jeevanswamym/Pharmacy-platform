
import "server-only"

import { connection } from "next/server"
import type { Where } from "payload"
import { getPayloadClient } from "@/lib/payload"
import type {
  Inventory,
  Medicine,
  Pharmacy,
  StockAlert,
  User,
} from "@/payload-types"

export async function getCustomerOverview() {
  await connection()
  const payload = await getPayloadClient()

  const [pharmacies, medicines, available] = await Promise.all([
    payload.count({
      collection: "pharmacies",
      overrideAccess: false,
      where: { isActive: { equals: true } },
    }),
    payload.count({
      collection: "medicines",
      overrideAccess: false,
    }),
    payload.count({
      collection: "inventory",
      overrideAccess: false,
      where: { quantityOnHand: { greater_than: 0 } },
    }),
  ])

  return {
    pharmacies: pharmacies.totalDocs,
    medicines: medicines.totalDocs,
    available: available.totalDocs,
  }
}

export async function searchMedicines(query: string) {
  await connection()
  const payload = await getPayloadClient()

  const where: Where | undefined = query
    ? {
        or: [
          { brandName: { contains: query } },
          { genericName: { contains: query } },
        ],
      }
    : undefined

  const medicines = await payload.find({
    collection: "medicines",
    overrideAccess: false,
    limit: 30,
    sort: "brandName",
    where,
  })

  const medicineIDs = medicines.docs.map((medicine) => medicine.id)

  const inventory = medicineIDs.length
    ? await payload.find({
        collection: "inventory",
        overrideAccess: false,
        depth: 1,
        limit: 100,
        where: {
          and: [
            { medicine: { in: medicineIDs } },
            { quantityOnHand: { greater_than: 0 } },
          ],
        },
      })
    : { docs: [] as Inventory[] }

  return {
    medicines: medicines.docs,
    inventory: inventory.docs,
  }
}

export async function getAvailablePharmacies() {
  await connection()
  const payload = await getPayloadClient()

  const inventory = await payload.find({
    collection: "inventory",
    overrideAccess: false,
    depth: 2,
    limit: 100,
    where: { quantityOnHand: { greater_than: 0 } },
  })

  const grouped = new Map<
    string,
    { pharmacy: Pharmacy; items: number; medicines: Medicine[] }
  >()

  for (const item of inventory.docs) {
    if (
      !item.pharmacy ||
      typeof item.pharmacy !== "object" ||
      !item.medicine ||
      typeof item.medicine !== "object"
    ) {
      continue
    }

    const pharmacy = item.pharmacy
    const medicine = item.medicine
    const pharmacyKey = String(pharmacy.id)

    const current = grouped.get(pharmacyKey) ?? {
      pharmacy,
      items: 0,
      medicines: [],
    }

    current.items += item.quantityOnHand
    current.medicines.push(medicine)
    grouped.set(pharmacyKey, current)
  }

  return [...grouped.values()]
}

export async function getPharmacyStock(id: string) {
  await connection()
  const payload = await getPayloadClient()

  const [pharmacy, inventory] = await Promise.all([
    payload.findByID({
      collection: "pharmacies",
      id,
      overrideAccess: false,
    }),
    payload.find({
      collection: "inventory",
      overrideAccess: false,
      depth: 1,
      limit: 100,
      sort: "-quantityOnHand",
      where: { pharmacy: { equals: id } },
    }),
  ])

  return { pharmacy, inventory: inventory.docs }
}

const pharmacyIDFor = (user: User) =>
  typeof user.pharmacy === "object"
    ? user.pharmacy?.id
    : user.pharmacy

export async function getPharmacistData(user: User) {
  await connection()

  const pharmacyID = pharmacyIDFor(user)

  if (!pharmacyID) {
    return {
      inventory: [] as Inventory[],
      alerts: [] as StockAlert[],
    }
  }

  const payload = await getPayloadClient()

  const [inventory, alerts] = await Promise.all([
    payload.find({
      collection: "inventory",
      overrideAccess: false,
      user,
      depth: 2,
      limit: 100,
      sort: "quantityOnHand",
      where: { pharmacy: { equals: pharmacyID } },
    }),
    payload.find({
      collection: "stock-alerts",
      overrideAccess: false,
      user,
      depth: 2,
      limit: 100,
      sort: "-createdAt",
      where: { pharmacy: { equals: pharmacyID } },
    }),
  ])

  return {
    inventory: inventory.docs,
    alerts: alerts.docs,
  }
}

