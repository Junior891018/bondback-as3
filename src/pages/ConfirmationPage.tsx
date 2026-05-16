import { useLocation, useNavigate } from "react-router-dom"
import { supabase } from "../supabaseClient"

type LocationState = {
  success?: boolean
  message?: string
}

export default function ConfirmationPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const state = (location.state as LocationState) || {}

  const success = state.success ?? false
  const message = state.message ?? "No export result is available yet."
  const nextStepText = success
    ? "Next step: download or share this rental evidence pack when you are ready. You can also go back to review the details before sharing."
    : "Next step: return to Export to review your pack, confirm consent, and try again."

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
          <p className="subtitle">Step 5 of 5</p>
          <ol className="stepProgress" aria-label="5-step workflow progress">
            <li>1. Login</li>
            <li>2. Property</li>
            <li>3. Evidence</li>
            <li>4. Export</li>
            <li className="active">5. Confirmation</li>
          </ol>

          <h2>{success ? "Export successful: evidence pack ready" : "Export not completed yet"}</h2>
          <p className="smallText">Review your result, then follow the clear next step below.</p>
        </header>

        <div className="summaryBox">
          <p>{message}</p>
          <p><strong>{nextStepText}</strong></p>
        </div>
        <p className="ethicsNote">
          BondBack keeps control with you: your pack reflects your entered evidence, your review decisions,
          and your choice about when to share.
        </p>

        <div className="buttonRow">
          <button className="secondary" onClick={() => navigate("/export")}>
            Return to Export Review
          </button>
          <button onClick={() => navigate("/")}>
            Start New Pack
          </button>
        </div>
      </div>
    </div>
  )
}