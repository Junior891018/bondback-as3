import { useState } from "react"
import { useNavigate } from "react-router-dom"
import type { Dispatch, SetStateAction } from "react"
import type { AuthData } from "../types"
import { supabase } from "../supabaseClient"

type Props = {
  auth: AuthData
  setAuth: Dispatch<SetStateAction<AuthData>>
}

export default function LoginPage({ auth, setAuth }: Props) {
  const navigate = useNavigate()
  const [mode, setMode] = useState<"sign-in" | "sign-up" | "forgot-password">("sign-in")
  const [statusMessage, setStatusMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [touched, setTouched] = useState({
    email: false,
    password: false,
  })

  const emailValue = auth.email.trim()
  const passwordValue = auth.password.trim()

  const emailError =
    emailValue === ""
      ? "Email is required."
      : !emailValue.includes("@") || !emailValue.includes(".")
        ? "Enter a valid email address, for example name@email.com."
        : ""

  const passwordError = passwordValue === "" ? "Password is required." : ""

  const emailValid = emailError === ""
  const passwordValid = passwordError === ""
  const formValid = emailValid && passwordValid

  async function handleForgotPasswordSubmit() {
    setTouched((prev) => ({ ...prev, email: true }))
    setStatusMessage("")

    if (!emailValid) {
      return
    }

    setIsSubmitting(true)

    const { error } = await supabase.auth.resetPasswordForEmail(emailValue, {
      redirectTo: `${window.location.origin}/reset-password`,
    })

    if (error) {
      setStatusMessage(error.message || "Unable to send password reset email. Please try again.")
      setIsSubmitting(false)
      return
    }

    setStatusMessage("Password reset email sent. Please check your inbox.")
    setIsSubmitting(false)
  }

  async function handleAuthSubmit() {
    setTouched({ email: true, password: true })
    setStatusMessage("")

    if (!formValid) {
      return
    }

    setIsSubmitting(true)

    if (mode === "sign-up") {
      const { data, error } = await supabase.auth.signUp({
        email: emailValue,
        password: passwordValue,
      })

      if (error) {
        setStatusMessage("Invalid email or password.")
        setIsSubmitting(false)
        return
      }

      const session = data.session

      if (session) {
        setStatusMessage("Account created successfully.")
        navigate("/property")
      } else {
        setStatusMessage("Please check your email to confirm your account.")
      }

      setIsSubmitting(false)
      return
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: emailValue,
      password: passwordValue,
    })

    if (error) {
      setStatusMessage("Invalid email or password.")
      setIsSubmitting(false)
      return
    }

    setStatusMessage("Signed in successfully.")
    setIsSubmitting(false)
    navigate("/property")
  }

  return (
    <div className="page">
      <div className="card">
        <header className="pageHeader">
          <h1>BondBack</h1>
          <p className="subtitle">Step 1 of 5</p>
          <ol className="stepProgress" aria-label="5-step workflow progress">
            <li className="active">1. Login</li>
            <li>2. Property</li>
            <li>3. Evidence</li>
            <li>4. Export</li>
            <li>5. Confirmation</li>
          </ol>

          <h2>Login / Sign up</h2>
          <p className="smallText">Set up your details to start a renter-first workflow with clear privacy and user control.</p>
          <p className="smallText">This page uses Supabase Auth for real email/password authentication.</p>
        </header>

        <div className="buttonRow">
          <button
            type="button"
            className={mode === "sign-in" ? "" : "secondary"}
            onClick={() => {
              setMode("sign-in")
              setStatusMessage("")
            }}
          >
            Sign in
          </button>
          <button
            type="button"
            className={mode === "sign-up" ? "" : "secondary"}
            onClick={() => {
              setMode("sign-up")
              setStatusMessage("")
            }}
          >
            Sign up
          </button>
        </div>

        <label>Email</label>
        <input
          type="email"
          value={auth.email}
          onChange={(e) => setAuth((prev) => ({ ...prev, email: e.target.value }))}
          onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
          placeholder="Enter your email"
          className={touched.email && emailError ? "inputError" : ""}
          aria-invalid={touched.email && emailError !== ""}
          aria-describedby={touched.email && emailError ? "email-error" : undefined}
        />
        {touched.email && emailError && (
          <p id="email-error" className="errorText">
            {emailError}
          </p>
        )}

        {mode !== "forgot-password" && (
          <>
            <label>Password</label>
            <input
              type="password"
              value={auth.password}
              onChange={(e) => setAuth((prev) => ({ ...prev, password: e.target.value }))}
              onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
              placeholder={mode === "sign-up" ? "Create a password" : "Enter your password"}
              className={touched.password && passwordError ? "inputError" : ""}
              aria-invalid={touched.password && passwordError !== ""}
              aria-describedby={touched.password && passwordError ? "password-error" : undefined}
            />
            {touched.password && passwordError && (
              <p id="password-error" className="errorText">
                {passwordError}
              </p>
            )}

            {mode === "sign-in" && (
              <button
                type="button"
                className="textButton"
                onClick={() => {
                  setMode("forgot-password")
                  setStatusMessage("")
                }}
              >
                Forgot password?
              </button>
            )}
          </>
        )}

        {statusMessage && (
          <p
            className={
              statusMessage === "Invalid email or password." ||
              statusMessage === "Unable to send password reset email. Please try again." ||
              statusMessage.includes("Invalid")
                ? "errorText"
                : "smallText"
            }
          >
            {statusMessage}
          </p>
        )}

        <div className="buttonRow singleAction">
          {mode === "forgot-password" ? (
            <>
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  setMode("sign-in")
                  setStatusMessage("")
                }}
              >
                Back to sign in
              </button>
              <button type="button" disabled={!emailValid || isSubmitting} onClick={handleForgotPasswordSubmit}>
                {isSubmitting ? "Please wait..." : "Send reset email"}
              </button>
            </>
          ) : (
            <button type="button" disabled={!formValid || isSubmitting} onClick={handleAuthSubmit}>
              {isSubmitting ? "Please wait..." : mode === "sign-up" ? "Create account" : "Sign in"}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}