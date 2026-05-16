import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import type { EvidenceItem, PropertyData } from "../types"
import { getEvidenceRecords, getProperties } from "../api"
import { supabase } from "../supabaseClient"

type BackendPropertyRecord = {
  id?: string
  property_name?: string
  address?: string
  room_type?: string
  move_in_date?: string
}

type BackendEvidenceRecord = {
  id?: string
  property_id?: string | null
  area?: string
  condition_type?: string
  description?: string
  severity?: string
  photo_url?: string
  notes?: string
}

type Props = {
  property: PropertyData
  evidence: EvidenceItem[]
}

export default function ExportPage({ property, evidence }: Props) {
  const navigate = useNavigate()
  const [consent, setConsent] = useState(false)
  const [backendProperties, setBackendProperties] = useState<BackendPropertyRecord[]>([])
  const [backendEvidence, setBackendEvidence] = useState<BackendEvidenceRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState("")

  useEffect(() => {
    const loadBackendData = async () => {
      setLoading(true)
      setErrorMessage("")

      try {
        const [propertiesResponse, evidenceResponse] = await Promise.all([
          getProperties(),
          getEvidenceRecords(),
        ])

        setBackendProperties(Array.isArray(propertiesResponse?.data) ? propertiesResponse.data : [])
        setBackendEvidence(Array.isArray(evidenceResponse?.data) ? evidenceResponse.data : [])
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? `Failed to load backend records: ${error.message}`
            : "Failed to load backend records. Please refresh and try again.",
        )
      } finally {
        setLoading(false)
      }
    }

    void loadBackendData()
  }, [])

  const canExport = consent && evidence.length > 0

  const handleExport = () => {
    if (!canExport) {
      return
    }

    window.print()
  }

  const handleContinue = () => {
    navigate("/confirmation", {
      state: {
        success: canExport,
        message: canExport
          ? "Great work. Your evidence pack is ready, and you can return to Export at any time to save it as a PDF."
          : "You can continue, but your export pack is incomplete. Save at least one evidence record and confirm your consent before exporting.",
      },
    })
  }

  const totalPhotos = evidence.reduce((sum, item) => sum + item.photos.length, 0)
  const recordsWithNotes = evidence.filter((item) => item.notes.trim() !== "").length
  const recordsWithConditionTag = evidence.filter((item) => item.conditionTag !== "").length

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    navigate("/", { replace: true })
  }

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
          <p className="subtitle">Step 4 of 5</p>
          <ol className="stepProgress" aria-label="5-step workflow progress">
            <li>1. Login</li>
            <li>2. Property</li>
            <li>3. Evidence</li>
            <li className="active">4. Export</li>
            <li>5. Confirmation</li>
          </ol>

          <h2>Export Evidence Pack</h2>
          <p className="smallText">Review each section, confirm consent, and create your exportable rental evidence pack.</p>
        </header>

        <h3 className="sectionTitle">1) Property details for this pack</h3>
        <div className="summaryBox">
          <p><strong>Address:</strong> {property.address}</p>
          <p><strong>Move-in date:</strong> {property.moveInDate}</p>
          <p><strong>Property type:</strong> {property.propertyType}</p>
          <p><strong>Rooms:</strong> {property.roomCount}</p>
          <p><strong>Mode:</strong> {property.mode}</p>
        </div>

        <h3 className="sectionTitle">2) Evidence included in this pack</h3>
        <div className="summaryBox">
          <p><strong>Evidence records:</strong> {evidence.length}</p>
          <p><strong>Photos uploaded:</strong> {totalPhotos}</p>
          <p><strong>Records with notes:</strong> {recordsWithNotes}</p>
          <p><strong>Records with condition tags:</strong> {recordsWithConditionTag}</p>
        </div>

        <h3 className="sectionTitle">Backend records</h3>
        <div className="summaryBox">
          {loading && <p>Loading backend records...</p>}
          {!loading && errorMessage && <p className="errorText">{errorMessage}</p>}
          {!loading && !errorMessage && (
            <>
              <p><strong>Total properties:</strong> {backendProperties.length}</p>
              <p><strong>Total evidence records:</strong> {backendEvidence.length}</p>
            </>
          )}
        </div>

        {!loading && !errorMessage && (
          <>
            <div className="summaryBox">
              <strong>Property records from backend</strong>
              {backendProperties.length === 0 ? (
                <p>No property records found.</p>
              ) : (
                <ul>
                  {backendProperties.map((item, index) => (
                    <li key={item.id ?? `${item.address ?? "property"}-${index}`}>
                      {(item.property_name || "Property") + " — "}
                      {(item.address || "No address") + " — "}
                      {(item.room_type || "No room type") + " — "}
                      {item.move_in_date || "No move-in date"}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="summaryBox">
              <strong>Evidence records from backend</strong>
              {backendEvidence.length === 0 ? (
                <p>No evidence records found.</p>
              ) : (
                <ul>
                  {backendEvidence.map((item, index) => (
                    <li key={item.id ?? `${item.area ?? "evidence"}-${index}`}>
                      {(item.area || "Unknown area") + " — "}
                      {(item.condition_type || "No condition") + " — "}
                      {(item.severity || "No severity") + " — "}
                      {item.description || "No description"}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}

        <h3 className="sectionTitle">3) Privacy and control check</h3>
        <div className="summaryBox">
          <p>Only the information you entered in BondBack is included in this export.</p>
          <p>You can return to previous steps to edit or remove details before exporting.</p>
          <p>You choose when this evidence pack is shared and who receives it.</p>
        </div>

        <p className="ethicsNote">
          BondBack is renter-first by design: transparent about what is exported, privacy-aware by default,
          and always under your control.
        </p>

        <label className="checkboxSingle">
          <input
            type="checkbox"
            checked={consent}
            onChange={() => setConsent((prev) => !prev)}
          />
          I confirm this evidence pack is accurate to the best of my knowledge, and I consent to export
          only the information I have reviewed here.
        </label>

        <div className="buttonRow">
          <button className="secondary" onClick={() => navigate("/evidence")}>
            Back
          </button>
          <button onClick={handleExport} disabled={!canExport}>
            Export / Save as PDF
          </button>
          <button className="secondary" onClick={handleContinue}>
            Continue to Confirmation
          </button>
        </div>
      </div>
    </div>
  )
}