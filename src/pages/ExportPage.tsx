import { useState } from "react"
import { useNavigate } from "react-router-dom"
import type { EvidenceItem, PropertyData } from "../types"

type Props = {
  property: PropertyData
  evidence: EvidenceItem[]
}

export default function ExportPage({ property, evidence }: Props) {
  const navigate = useNavigate()
  const [consent, setConsent] = useState(false)

  const handleExport = () => {
    const success = consent && evidence.length > 0

    navigate("/confirmation", {
      state: {
        success,
        message: success
          ? "Success: your rental evidence pack has been prepared and is ready to export as a PDF."
          : "Export could not be completed. To continue, save at least one evidence record and confirm your consent.",
      },
    })
  }

  const totalPhotos = evidence.reduce((sum, item) => sum + item.photos.length, 0)
  const recordsWithNotes = evidence.filter((item) => item.notes.trim() !== "").length
  const recordsWithConditionTag = evidence.filter((item) => item.conditionTag !== "").length

  return (
    <div className="page">
      <div className="card">
        <header className="pageHeader">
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
          <button onClick={handleExport}>Export PDF</button>
        </div>
      </div>
    </div>
  )
}