// Auto-generated from your database schema — do not edit by hand.
// Regenerates automatically whenever a table is created or altered.

export type SavedArtRow = {
  id: string
  userId: string
  imageUrl: string
  scene: string
  style: string
  outfit: string
  accessories: string
  pose: string
  expression: string
  eyeShape: string
  hairstyle: string
  createdAt: string
  isPublic: boolean
  publishedAt: string | null
}

export type UsersRow = {
  id: string
  email: string
  emailVerified: number | string | null
  displayName: string | null
  avatarUrl: string | null
  phone: string | null
  phoneVerified: number | string | null
  role: string | null
  metadata: string | null
  createdAt: string
  updatedAt: string
  lastSignIn: string
}
