import type { CollectionConfig } from "payload"
import { isAdmin, isPharmacistOrAdmin, publicRead } from "@/access/pharmacy"

export const Medicines: CollectionConfig = {
  slug: "medicines",
  admin: {
    group: "Catalog",
    useAsTitle: "brandName",
    defaultColumns: ["brandName", "genericName", "strength", "form", "requiresRx"],
  },
  access: {
    create: isPharmacistOrAdmin,
    delete: isAdmin,
    read: publicRead,
    update: isPharmacistOrAdmin,
  },
  fields: [
    { name: "brandName", type: "text", required: true, index: true },
    { name: "slug", type: "slug", useAsSlug: "brandName" },
    { name: "genericName", type: "text", required: true, index: true },
    { name: "manufacturer", type: "text", required: true },
    {
      name: "form",
      type: "select",
      required: true,
      options: ["Tablet", "Capsule", "Syrup", "Inhaler", "Cream", "Injection"],
    },
    { name: "strength", type: "text", required: true },
    { name: "requiresRx", type: "checkbox", defaultValue: false, index: true },
    { name: "description", type: "textarea" },
  ],
  timestamps: true,
  versions: false,
}
