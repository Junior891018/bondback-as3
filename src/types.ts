export type AuthData = {
  email: string
  password: string
}

export type PropertyData = {
  address: string
  moveInDate: string
  propertyType: string
  roomCount: string
  mode: "move-in" | "move-out"
}

export type ChecklistData = {
  walls: boolean
  floor: boolean
  window: boolean
  ceiling: boolean
  furniture: boolean
}

export type EvidenceItem = {
  id: string
  room: string
  notes: string
  photos: string[]
  checklist: ChecklistData
  conditionTag: "clean" | "marked" | "damaged" | ""
}