import { useState } from "react"
import { useNavigate } from "react-router-dom"
import type { Dispatch, SetStateAction } from "react"
import type { EvidenceItem, PropertyData } from "../types"
import { createEvidence } from "../api"
import { supabase } from "../supabaseClient"

type Props = {
  property: PropertyData
  evidence: EvidenceItem[]
  setEvidence: Dispatch<SetStateAction<EvidenceItem[]>>
  savedPropertyId: string
}

export default function EvidencePage({ property, evidence, setEvidence, savedPropertyId }: Props) {
  const navigate = useNavigate()
  const [submitState, setSubmitState] = useState<{
    loading: boolean
    successMessage: string
    errorMessage: string
  }>({
    loading: false,
    successMessage: "",
    errorMessage: "",
  })

  const [room, setRoom] = useState("Bedroom")
  const [notes, setNotes] = useState("")
  const [photos, setPhotos] = useState<string[]>([])
  const [conditionTag, setConditionTag] = useState<"" | "clean" | "marked" | "damaged">("")
  const [checklist, setChecklist] = useState({
    walls: false,
    floor: false,
    window: false,
    ceiling: false,
    furniture: false,
  })

  const saveEvidence = async () => {
    if (submitState.loading) {
      return
    }

    if (!savedPropertyId) {
      setSubmitState({
        loading: false,
        successMessage: "",
        errorMessage: "Please save a property first before adding evidence.",
      })
      return
    }

    setSubmitState({ loading: true, successMessage: "", errorMessage: "" })

    const description = notes.trim() === "" ? `Condition notes for ${room}` : notes
    const photoUrl = photos.length > 0 ? photos.join(", ") : ""

    try {
      await createEvidence({
        property_id: savedPropertyId,
        area: room,
        condition_type: conditionTag || "clean",
        description,
        severity: conditionTag === "damaged" ? "high" : conditionTag === "marked" ? "medium" : "low",
        photo_url: photoUrl,
        notes,
      })

    const newItem: EvidenceItem = {
      id: crypto.randomUUID(),
      room,
      notes,
      photos,
      checklist,
      conditionTag,
    }

    setEvidence((prev) => [...prev, newItem])

    setRoom("Bedroom")
    setNotes("")
    setPhotos([])
    setConditionTag("")
    setChecklist({
      walls: false,
      floor: false,
      window: false,
      ceiling: false,
      furniture: false,
    })

      setSubmitState({
        loading: false,
        successMessage: "Evidence saved successfully.",
        errorMessage: "",
      })
    } catch (error) {
      setSubmitState({
        loading: false,
        successMessage: "",
        errorMessage:
          error instanceof Error
            ? `Failed to save evidence: ${error.message}`
            : "Failed to save evidence. Please try again.",
      })
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    navigate("/", { replace: true })
  }

  const totalPhotos = evidence.reduce((sum, item) => sum + item.photos.length, 0)
  const totalNotes = evidence.filter((item) => item.notes.trim() !== "").length

  return (
    <div className="page">
      <div className="card">
        <header className="pageHeader">
          <div className="headerActions">
            <button type="button" className="secondary" onClick={handleSignOut}>
              Sign out
            </button>
          </div>
          <h1>BondBack</h1>
          <p className="subtitle">Step 3 of 5</p>
          <ol className="stepProgress" aria-label="5-step workflow progress">
            <li>1. Login</li>
            <li>2. Property</li>
            <li className="active">3. Evidence</li>
            <li>4. Export</li>
            <li>5. Confirmation</li>
          </ol>

          <h2>Capture Evidence</h2>
          <p className="smallText">Capture room-by-room evidence with clear notes so your exportable rental evidence pack is fair, transparent, and in your control.</p>
        </header>

        <div className="summaryBox compact">
          <p><strong>Property:</strong> {property.address || "No address yet"}</p>
          <p><strong>Mode:</strong> {property.mode}</p>
        </div>

        <label>Room</label>
        <select value={room} onChange={(e) => setRoom(e.target.value)}>
          <option>Bedroom</option>
          <option>Kitchen</option>
          <option>Bathroom</option>
          <option>Living Room</option>
        </select>

        <label>Upload photos</label>
        <input
          type="file"
          multiple
          onChange={(e) => {
            const files = Array.from(e.target.files || []).map((file) => file.name)
            setPhotos(files)
          }}
        />

        <label>Notes</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Describe the condition of the room"
          rows={4}
        />

        <label>Condition tag</label>
        <select
          value={conditionTag}
          onChange={(e) =>
            setConditionTag(e.target.value as "" | "clean" | "marked" | "damaged")
          }
        >
          <option value="">Select one</option>
          <option value="clean">Clean</option>
          <option value="marked">Marked</option>
          <option value="damaged">Damaged</option>
        </select>

        <label>Checklist</label>
        <div className="checkboxGroup">
          <label><input type="checkbox" checked={checklist.walls} onChange={() => setChecklist((prev) => ({ ...prev, walls: !prev.walls }))} /> Walls</label>
          <label><input type="checkbox" checked={checklist.floor} onChange={() => setChecklist((prev) => ({ ...prev, floor: !prev.floor }))} /> Floor</label>
          <label><input type="checkbox" checked={checklist.window} onChange={() => setChecklist((prev) => ({ ...prev, window: !prev.window }))} /> Window</label>
          <label><input type="checkbox" checked={checklist.ceiling} onChange={() => setChecklist((prev) => ({ ...prev, ceiling: !prev.ceiling }))} /> Ceiling</label>
          <label><input type="checkbox" checked={checklist.furniture} onChange={() => setChecklist((prev) => ({ ...prev, furniture: !prev.furniture }))} /> Furniture</label>
        </div>

        <button onClick={saveEvidence} disabled={submitState.loading}>
          {submitState.loading ? "Saving evidence..." : "Save evidence"}
        </button>
        {submitState.successMessage && <p className="smallText">{submitState.successMessage}</p>}
        {submitState.errorMessage && <p className="errorText">{submitState.errorMessage}</p>}

        <div className="summaryBox">
          <strong>Summary</strong>
          <p>Rooms documented: {evidence.length}</p>
          <p>Photos uploaded: {totalPhotos}</p>
          <p>Notes added: {totalNotes}</p>
        </div>

        <div className="buttonRow">
          <button className="secondary" onClick={() => navigate("/property")}>
            Back
          </button>
          <button disabled={evidence.length === 0} onClick={() => navigate("/export")}>
            Continue
          </button>
        </div>
      </div>
    </div>
  )
}