import type { CollectionAfterChangeHook, CollectionConfig } from "payload"
import { isAdmin, isPharmacistOrAdmin } from "@/access/pharmacy"

const createExpiryAlert: CollectionAfterChangeHook = async ({ doc, req }) => {
  const expiresAt = new Date(doc.expiryDate).getTime()
  const inThirtyDays = Date.now() + 30 * 24 * 60 * 60 * 1000
  if (doc.quantity <= 0 || expiresAt > inThirtyDays) return doc

  const inventoryID = typeof doc.inventory === "object" ? doc.inventory.id : doc.inventory
  const inventory = await req.payload.findByID({
    collection: "inventory",
    id: inventoryID,
    overrideAccess: true,
    req,
    depth: 0,
  })
  const existing = await req.payload.find({
    collection: "stock-alerts",
    overrideAccess: true,
    req,
    limit: 1,
    where: {
      and: [
        { batch: { equals: doc.id } },
        { type: { equals: "EXPIRY" } },
        { isResolved: { equals: false } },
      ],
    },
  })

  if (!existing.docs.length) {
    await req.payload.create({
      collection: "stock-alerts",
      overrideAccess: true,
      req,
      data: {
        pharmacy: typeof inventory.pharmacy === "object" ? inventory.pharmacy.id : inventory.pharmacy,
        inventory: inventory.id,
        batch: doc.id,
        type: "EXPIRY",
        message: `Batch ${doc.batchNumber} expires on ${new Date(doc.expiryDate).toLocaleDateString("en-US")}.`,
        isResolved: false,
      },
    })
  }

  return doc
}

export const Batches: CollectionConfig = {
  slug: "batches",
  admin: {
    group: "Operations",
    useAsTitle: "batchNumber",
    defaultColumns: ["batchNumber", "inventory", "quantity", "expiryDate"],
  },
  access: {
    create: isPharmacistOrAdmin,
    delete: isAdmin,
    read: isPharmacistOrAdmin,
    update: isPharmacistOrAdmin,
  },
  hooks: {
    afterChange: [createExpiryAlert],
  },
  fields: [
    { name: "inventory", type: "relationship", relationTo: "inventory", required: true, index: true },
    { name: "batchNumber", type: "text", required: true, index: true },
    { name: "quantity", type: "number", required: true, min: 0 },
    { name: "expiryDate", type: "date", required: true, index: true },
  ],
  timestamps: true,
  versions: false,
}
