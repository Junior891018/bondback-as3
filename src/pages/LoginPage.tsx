import { useState } from "react"
import { useNavigate } from "react-router-dom"
import type { Dispatch, SetStateAction } from "react"
import type { AuthData } from "../types"

type Props = {
  auth: AuthData
  setAuth: Dispatch<SetStateAction<AuthData>>
}

export default function LoginPage({ auth, setAuth }: Props) {
  const navigate = useNavigate()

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
        </header>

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

        <label>Password</label>
        <input
          type="password"
          value={auth.password}
          onChange={(e) => setAuth((prev) => ({ ...prev, password: e.target.value }))}
          onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
          placeholder="Create a password"
          className={touched.password && passwordError ? "inputError" : ""}
          aria-invalid={touched.password && passwordError !== ""}
          aria-describedby={touched.password && passwordError ? "password-error" : undefined}
        />
        {touched.password && passwordError && (
          <p id="password-error" className="errorText">
            {passwordError}
          </p>
        )}

        <div className="buttonRow singleAction">
          <button disabled={!formValid} onClick={() => navigate("/property")}>
            Continue
          </button>
        </div>
      </div>
    </div>
  )
}