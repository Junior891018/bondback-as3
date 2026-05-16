import { useState } from "react"
import { Link } from "react-router-dom"
import { supabase } from "../supabaseClient"

export default function ResetPasswordPage() {
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [statusMessage, setStatusMessage] = useState("")
  const [isError, setIsError] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const passwordLengthValid = newPassword.length >= 8
  const passwordsMatch = newPassword === confirmPassword

  async function handleUpdatePassword() {
    setStatusMessage("")
    setIsError(false)

    if (!passwordLengthValid) {
      setIsError(true)
      setStatusMessage("New password must be at least 8 characters.")
      return
    }

    if (!passwordsMatch) {
      setIsError(true)
      setStatusMessage("Passwords do not match.")
      return
    }

    setIsSubmitting(true)

    const { error } = await supabase.auth.updateUser({ password: newPassword })

    if (error) {
      setIsError(true)
      setStatusMessage(error.message || "Unable to update password. Please try again.")
      setIsSubmitting(false)
      return
    }

    setIsError(false)
    setStatusMessage("Password updated successfully. Please sign in with your new password.")
    setIsSubmitting(false)
  }

  const hasSuccess = statusMessage === "Password updated successfully. Please sign in with your new password."

  return (
    <div className="page">
      <div className="card">
        <header className="pageHeader">
          <h1>BondBack</h1>
          <p className="subtitle">Secure password recovery</p>
          <h2>Reset password</h2>
          <p className="smallText">Set a new password for your account.</p>
        </header>

        <label htmlFor="new-password">New password</label>
        <input
          id="new-password"
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="Enter new password"
          disabled={hasSuccess}
        />

        <label htmlFor="confirm-password">Confirm new password</label>
        <input
          id="confirm-password"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Confirm new password"
          disabled={hasSuccess}
        />

        {statusMessage && <p className={isError ? "errorText" : "smallText"}>{statusMessage}</p>}

        <div className="buttonRow singleAction">
          {hasSuccess ? (
            <Link className="textButtonLink" to="/">
              Return to login
            </Link>
          ) : (
            <button type="button" onClick={handleUpdatePassword} disabled={isSubmitting}>
              {isSubmitting ? "Please wait..." : "Update password"}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
