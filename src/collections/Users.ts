import type { Access, CollectionConfig } from "payload"

const isSelfOrAdmin: Access = ({ req }) => {
  if (req.user?.collection === "admins") return true
  if (req.user?.collection !== "users") return false
  return { id: { equals: req.user.id } }
}

export const Users: CollectionConfig = {
  slug: "users",
  auth: {
    useSessions: false,
  },
  admin: {
    group: "Access",
    hidden: true,
    useAsTitle: "fullName",
  },
  access: {
    create: () => true,
    delete: ({ req }) => req.user?.collection === "admins",
    read: isSelfOrAdmin,
    update: isSelfOrAdmin,
  },
  fields: [
    {
      name: "fullName",
      type: "text",
      required: true,
    },
    {
      name: "phone",
      type: "text",
    },
    {
      name: "role",
      type: "select",
      defaultValue: "customer",
      required: true,
      saveToJWT: true,
      options: [
        { label: "Customer", value: "customer" },
        { label: "Pharmacist", value: "pharmacist" },
      ],
      access: {
        create: ({ data, req }) => req.user?.collection === "admins" || data?.role === "customer",
        update: ({ req }) => req.user?.collection === "admins",
      },
      admin: { position: "sidebar" },
    },
    {
      name: "pharmacy",
      type: "relationship",
      relationTo: "pharmacies",
      saveToJWT: true,
      admin: {
        condition: (_, siblingData) => siblingData.role === "pharmacist",
        position: "sidebar",
      },
      access: {
        create: ({ req }) => req.user?.collection === "admins",
        update: ({ req }) => req.user?.collection === "admins",
      },
    },
    {
      name: "licenseNumber",
      type: "text",
      admin: {
        condition: (_, siblingData) => siblingData.role === "pharmacist",
      },
      access: {
        create: ({ req }) => req.user?.collection === "admins",
        update: ({ req }) => req.user?.collection === "admins",
      },
    },
  ],
  timestamps: true,
  versions: false,
}
