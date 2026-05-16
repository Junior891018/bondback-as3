import { Routes, Route, Navigate } from "react-router-dom"
import { useEffect, useState } from "react"
import type { AuthData, PropertyData, EvidenceItem } from "./types"
import LoginPage from "./pages/LoginPage"
import ResetPasswordPage from "./pages/ResetPasswordPage"
import PropertyPage from "./pages/PropertyPage"
import EvidencePage from "./pages/EvidencePage"
import ExportPage from "./pages/ExportPage"
import ConfirmationPage from "./pages/ConfirmationPage"
import { supabase } from "./supabaseClient"

const SAVED_PROPERTY_ID_KEY = "bondback:savedPropertyId"

export default function App() {
  const [auth, setAuth] = useState<AuthData>({
    email: "",
    password: "",
  })

  const [property, setProperty] = useState<PropertyData>({
    address: "",
    moveInDate: "",
    propertyType: "",
    roomCount: "",
    mode: "move-in",
  })

  const [evidence, setEvidence] = useState<EvidenceItem[]>([])
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [savedPropertyId, setSavedPropertyId] = useState<string>(
    () => localStorage.getItem(SAVED_PROPERTY_ID_KEY) ?? "",
  )

  useEffect(() => {
    const syncSession = async () => {
      const { data } = await supabase.auth.getSession()
      setIsAuthenticated(Boolean(data.session))
    }

    void syncSession()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(Boolean(session))

      if (!session) {
        setSavedPropertyId("")
        localStorage.removeItem(SAVED_PROPERTY_ID_KEY)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (savedPropertyId) {
      localStorage.setItem(SAVED_PROPERTY_ID_KEY, savedPropertyId)
      return
    }

    localStorage.removeItem(SAVED_PROPERTY_ID_KEY)
  }, [savedPropertyId])

  return (
    <Routes>
      <Route
        path="/"
        element={
          isAuthenticated ? (
            <Navigate to="/property" replace />
          ) : (
            <LoginPage auth={auth} setAuth={setAuth} />
          )
        }
      />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route
        path="/property"
        element={
          isAuthenticated ? (
            <PropertyPage
              property={property}
              setProperty={setProperty}
              setSavedPropertyId={setSavedPropertyId}
            />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />
      <Route
        path="/evidence"
        element={
          isAuthenticated ? (
            <EvidencePage
              property={property}
              evidence={evidence}
              setEvidence={setEvidence}
              savedPropertyId={savedPropertyId}
            />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />
      <Route
        path="/export"
        element={
          isAuthenticated ? (
            <ExportPage property={property} evidence={evidence} />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />
      <Route
        path="/confirmation"
        element={isAuthenticated ? <ConfirmationPage /> : <Navigate to="/" replace />}
      />
    </Routes>
  )
}