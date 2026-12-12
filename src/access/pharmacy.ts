import type { Access } from "payload"

type AppUser = {
  collection?: string
  id?: string | number
  role?: "customer" | "pharmacist"
  pharmacy?: string | number | { id: string | number } | null
}

export const isAdmin: Access = ({ req }) => req.user?.collection === "admins"

export const isPharmacistOrAdmin: Access = ({ req }) => {
  const user = req.user as AppUser | null
  return user?.collection === "admins" || (user?.collection === "users" && user.role === "pharmacist")
}

export const ownPharmacyOrAdmin: Access = ({ req }) => {
  const user = req.user as AppUser | null
  if (user?.collection === "admins") return true
  if (user?.collection !== "users" || user.role !== "pharmacist" || !user.pharmacy) return false

  const pharmacyID = typeof user.pharmacy === "object" ? user.pharmacy.id : user.pharmacy
  return { pharmacy: { equals: pharmacyID } }
}

export const publicRead: Access = () => true
