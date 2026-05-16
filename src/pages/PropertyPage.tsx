import { useState } from "react"
import { useNavigate } from "react-router-dom"
import type { Dispatch, SetStateAction } from "react"
import type { PropertyData } from "../types"
import { createProperty } from "../api"
import { supabase } from "../supabaseClient"

type Props = {
  property: PropertyData
  setProperty: Dispatch<SetStateAction<PropertyData>>
  setSavedPropertyId: Dispatch<SetStateAction<string>>
}

export default function PropertyPage({ property, setProperty, setSavedPropertyId }: Props) {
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

  const [touched, setTouched] = useState({
    address: false,
    moveInDate: false,
    propertyType: false,
    roomCount: false,
  })

  const addressValue = property.address.trim()
  const moveInDateValue = property.moveInDate
  const propertyTypeValue = property.propertyType.trim()
  const roomCountValue = property.roomCount.trim()

  const addressError = addressValue === "" ? "Property address is required." : ""
  const moveInDateError = moveInDateValue === "" ? "Move-in date is required." : ""
  const propertyTypeError =
    propertyTypeValue === ""
      ? "Property type is required."
      : ""
  const roomCountError =
    roomCountValue === ""
      ? "Number of rooms is required."
      : Number.isNaN(Number(roomCountValue)) || Number(roomCountValue) <= 0
        ? "Enter a valid room count, for example 1, 2, or 3."
        : ""

  const formValid =
    addressError === "" &&
    moveInDateError === "" &&
    propertyTypeError === "" &&
    roomCountError === ""

  const handleSaveAndContinue = async () => {
    if (!formValid || submitState.loading) {
      return
    }

    setSubmitState({ loading: true, successMessage: "", errorMessage: "" })

    try {
      const response = await createProperty({
        property_name: property.propertyType,
        address: property.address,
        room_type: property.roomCount,
        move_in_date: property.moveInDate,
      })

      const returnedPropertyId = response?.data?.[0]?.id

      if (!returnedPropertyId || typeof returnedPropertyId !== "string") {
        throw new Error("Property saved but no property ID was returned. Please try again.")
      }

      setSavedPropertyId(returnedPropertyId)

      setSubmitState({
        loading: false,
        successMessage: "Property saved successfully.",
        errorMessage: "",
      })

      navigate("/evidence")
    } catch (error) {
      setSubmitState({
        loading: false,
        successMessage: "",
        errorMessage:
          error instanceof Error
            ? `Failed to save property: ${error.message}`
            : "Failed to save property. Please try again.",
      })
    }
  }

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
          <p className="subtitle">Step 2 of 5</p>
          <ol className="stepProgress" aria-label="5-step workflow progress">
            <li>1. Login</li>
            <li className="active">2. Property</li>
            <li>3. Evidence</li>
            <li>4. Export</li>
            <li>5. Confirmation</li>
          </ol>

          <h2>Add Property</h2>
          <p className="smallText">Add key tenancy details so your evidence pack is transparent, accurate, and ready for export.</p>
        </header>

        <label>Property address</label>
        <input
          value={property.address}
          onChange={(e) => setProperty((prev) => ({ ...prev, address: e.target.value }))}
          onBlur={() => setTouched((prev) => ({ ...prev, address: true }))}
          placeholder="Enter address"
          className={touched.address && addressError ? "inputError" : ""}
          aria-invalid={touched.address && addressError !== ""}
          aria-describedby={touched.address && addressError ? "address-error" : undefined}
        />
        {touched.address && addressError && (
          <p id="address-error" className="errorText">
            {addressError}
          </p>
        )}

        <label>Move-in date</label>
        <input
          type="date"
          value={property.moveInDate}
          onChange={(e) => setProperty((prev) => ({ ...prev, moveInDate: e.target.value }))}
          onBlur={() => setTouched((prev) => ({ ...prev, moveInDate: true }))}
          className={touched.moveInDate && moveInDateError ? "inputError" : ""}
          aria-invalid={touched.moveInDate && moveInDateError !== ""}
          aria-describedby={touched.moveInDate && moveInDateError ? "move-in-date-error" : undefined}
        />
        {touched.moveInDate && moveInDateError && (
          <p id="move-in-date-error" className="errorText">
            {moveInDateError}
          </p>
        )}

        <label>Property type</label>
        <input
          value={property.propertyType}
          onChange={(e) => setProperty((prev) => ({ ...prev, propertyType: e.target.value }))}
          onBlur={() => setTouched((prev) => ({ ...prev, propertyType: true }))}
          placeholder="Apartment / House / Studio"
          className={touched.propertyType && propertyTypeError ? "inputError" : ""}
          aria-invalid={touched.propertyType && propertyTypeError !== ""}
          aria-describedby={touched.propertyType && propertyTypeError ? "property-type-error" : undefined}
        />
        {touched.propertyType && propertyTypeError && (
          <p id="property-type-error" className="errorText">
            {propertyTypeError}
          </p>
        )}

        <label>Number of rooms</label>
        <input
          value={property.roomCount}
          onChange={(e) => setProperty((prev) => ({ ...prev, roomCount: e.target.value }))}
          onBlur={() => setTouched((prev) => ({ ...prev, roomCount: true }))}
          placeholder="e.g. 3"
          className={touched.roomCount && roomCountError ? "inputError" : ""}
          aria-invalid={touched.roomCount && roomCountError !== ""}
          aria-describedby={touched.roomCount && roomCountError ? "room-count-error" : undefined}
        />
        {touched.roomCount && roomCountError && (
          <p id="room-count-error" className="errorText">
            {roomCountError}
          </p>
        )}

        <label>Documentation mode</label>
        <select
          value={property.mode}
          onChange={(e) =>
            setProperty((prev) => ({
              ...prev,
              mode: e.target.value as "move-in" | "move-out",
            }))
          }
        >
          <option value="move-in">Move-in</option>
          <option value="move-out">Move-out</option>
        </select>

        <div className="buttonRow">
          <button className="secondary" onClick={() => navigate("/")}>
            Back
          </button>
          <button disabled={!formValid || submitState.loading} onClick={handleSaveAndContinue}>
            {submitState.loading ? "Saving..." : "Save and Continue"}
          </button>
        </div>
        {submitState.successMessage && <p className="smallText">{submitState.successMessage}</p>}
        {submitState.errorMessage && <p className="errorText">{submitState.errorMessage}</p>}
      </div>
    </div>
  )
}