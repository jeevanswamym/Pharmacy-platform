import type { CollectionAfterChangeHook, CollectionConfig } from "payload"
import { isAdmin, ownPharmacyOrAdmin, publicRead } from "@/access/pharmacy"

const createLowStockAlert: CollectionAfterChangeHook = async ({ doc, req }) => {
  if (doc.quantityOnHand >= doc.lowStockThreshold) return doc

  const existing = await req.payload.find({
    collection: "stock-alerts",
    overrideAccess: true,
    req,
    limit: 1,
    where: {
      and: [
        { inventory: { equals: doc.id } },
        { type: { equals: "LOW_STOCK" } },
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
        pharmacy: typeof doc.pharmacy === "object" ? doc.pharmacy.id : doc.pharmacy,
        inventory: doc.id,
        type: "LOW_STOCK",
        message: `Stock has fallen to ${doc.quantityOnHand} units (threshold: ${doc.lowStockThreshold}).`,
        isResolved: false,
      },
    })
  }

  return doc
}

export const Inventory: CollectionConfig = {
  slug: "inventory",
  admin: {
    group: "Operations",
    useAsTitle: "id",
    defaultColumns: ["medicine", "pharmacy", "quantityOnHand", "lowStockThreshold"],
  },
  access: {
    create: ownPharmacyOrAdmin,
    delete: isAdmin,
    read: publicRead,
    update: ownPharmacyOrAdmin,
  },
  hooks: {
    afterChange: [createLowStockAlert],
  },
  fields: [
    { name: "pharmacy", type: "relationship", relationTo: "pharmacies", required: true, index: true },
    { name: "medicine", type: "relationship", relationTo: "medicines", required: true, index: true },
    { name: "quantityOnHand", type: "number", required: true, min: 0, defaultValue: 0, index: true },
    { name: "lowStockThreshold", type: "number", required: true, min: 0, defaultValue: 10 },
    { name: "aisle", type: "text" },
  ],
  timestamps: true,
  versions: false,
}
