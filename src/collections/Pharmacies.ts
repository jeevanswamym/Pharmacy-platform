import type { CollectionConfig } from "payload"
import { isAdmin, ownPharmacyOrAdmin } from "@/access/pharmacy"

export const Pharmacies: CollectionConfig = {
  slug: "pharmacies",
  admin: {
    group: "Pharmacy Network",
    useAsTitle: "name",
    defaultColumns: ["name", "address", "phone", "isActive"],
  },
  access: {
    create: isAdmin,
    delete: isAdmin,
    read: () => true,
    update: ownPharmacyOrAdmin,
  },
  fields: [
    { name: "name", type: "text", required: true },
    { name: "slug", type: "slug", useAsSlug: "name" },
    { name: "address", type: "textarea", required: true },
    { name: "location", type: "point", required: true, index: true },
    { name: "phone", type: "text", required: true },
    { name: "hours", type: "text", defaultValue: "Open 8:00 AM – 9:00 PM" },
    { name: "isActive", type: "checkbox", defaultValue: true, index: true },
  ],
  timestamps: true,
  versions: false,
}
