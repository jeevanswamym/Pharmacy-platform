import type { CollectionConfig } from "payload"
import { isAdmin, ownPharmacyOrAdmin } from "@/access/pharmacy"

export const StockAlerts: CollectionConfig = {
  slug: "stock-alerts",
  admin: {
    group: "Operations",
    useAsTitle: "message",
    defaultColumns: ["type", "pharmacy", "message", "isResolved", "createdAt"],
  },
  access: {
    create: isAdmin,
    delete: isAdmin,
    read: ownPharmacyOrAdmin,
    update: ownPharmacyOrAdmin,
  },
  fields: [
    { name: "pharmacy", type: "relationship", relationTo: "pharmacies", required: true, index: true },
    { name: "inventory", type: "relationship", relationTo: "inventory", required: true, index: true },
    { name: "batch", type: "relationship", relationTo: "batches" },
    {
      name: "type",
      type: "select",
      required: true,
      index: true,
      options: [
        { label: "Low stock", value: "LOW_STOCK" },
        { label: "Expiry", value: "EXPIRY" },
      ],
    },
    { name: "message", type: "textarea", required: true },
    { name: "isResolved", type: "checkbox", defaultValue: false, index: true },
  ],
  timestamps: true,
  versions: false,
}
