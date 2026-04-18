import { Routes, Route } from "react-router-dom"
import { useState } from "react"
import type { AuthData, PropertyData, EvidenceItem } from "./types"
import LoginPage from "./pages/LoginPage"
import PropertyPage from "./pages/PropertyPage"
import EvidencePage from "./pages/EvidencePage"
import ExportPage from "./pages/ExportPage"
import ConfirmationPage from "./pages/ConfirmationPage"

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

  return (
    <Routes>
      <Route
        path="/"
        element={<LoginPage auth={auth} setAuth={setAuth} />}
      />
      <Route
        path="/property"
        element={<PropertyPage property={property} setProperty={setProperty} />}
      />
      <Route
        path="/evidence"
        element={
          <EvidencePage
            property={property}
            evidence={evidence}
            setEvidence={setEvidence}
          />
        }
      />
      <Route
        path="/export"
        element={<ExportPage property={property} evidence={evidence} />}
      />
      <Route
        path="/confirmation"
        element={<ConfirmationPage />}
      />
    </Routes>
  )
}