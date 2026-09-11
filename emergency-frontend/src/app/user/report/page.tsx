
"use client";

import API_URL from "@/lib/api";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ReportIncidentPage() {

    const router = useRouter();

    const [type, setType] = useState("ACCIDENT");
    const [severity, setSeverity] = useState("HIGH");
    const [peopleAffected, setPeopleAffected] = useState("");
    const [latitude, setLatitude] = useState("");
    const [longitude, setLongitude] = useState("");
    const [description, setDescription] = useState("");

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");


    // =====================================================
    // GET CURRENT LOCATION
    // =====================================================

    const getCurrentLocation = () => {

        if (!navigator.geolocation) {

            setError(
                "Geolocation is not supported by your browser."
            );

            return;
        }

        navigator.geolocation.getCurrentPosition(

            (position) => {

                setLatitude(
                    position.coords.latitude.toString()
                );

                setLongitude(
                    position.coords.longitude.toString()
                );

                setError("");
            },

            () => {

                setError(
                    "Unable to get your location. Please enter it manually."
                );
            }
        );
    };


    // =====================================================
    // SUBMIT INCIDENT
    // =====================================================

    const handleSubmit = async (
        e: React.FormEvent
    ) => {

        e.preventDefault();

        setLoading(true);
        setMessage("");
        setError("");


        const token =
            localStorage.getItem("token");

        if (!token) {

            router.push("/login");
            return;
        }


        try {

            const response = await fetch(
                `${API_URL}/api/incidents`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization":
                            `Bearer ${token}`
                    },

                    body: JSON.stringify({

                        type: type,

                        severity: severity,

                        latitude:
                            Number(latitude),

                        longitude:
                            Number(longitude),

                        peopleAffected:
                            Number(peopleAffected),

                        description:
                        description

                    })
                }
            );


            if (!response.ok) {

                const text =
                    await response.text();

                console.error(
                    "Backend error:",
                    text
                );

                throw new Error(
                    "Failed to report incident"
                );
            }


            await response.json();


            setMessage(
                " Emergency reported successfully!"
            );


            // Clear form

            setPeopleAffected("");
            setLatitude("");
            setLongitude("");
            setDescription("");


        } catch (err) {

            console.error(err);

            setError(
                "Failed to report emergency. Please try again."
            );

        } finally {

            setLoading(false);
        }
    };


    return (

        <main
            style={{
                minHeight: "100vh",
                background: "#080b12",
                color: "white",
                padding: "40px"
            }}
        >

            <div
                style={{
                    maxWidth: "700px",
                    margin: "auto"
                }}
            >

                {/* BACK */}

                <button
                    onClick={() =>
                        router.push("/user")
                    }
                    style={{
                        background: "none",
                        border: "none",
                        color: "#8fa0b8",
                        cursor: "pointer",
                        marginBottom: "25px",
                        fontSize: "15px"
                    }}
                >
                    ← Back to Dashboard
                </button>


                {/* HEADER */}

                <h1>
                     🚨 Report an Emergency
                </h1>

                <p
                    style={{
                        color: "#8fa0b8",
                        marginBottom: "30px"
                    }}
                >
                    Provide accurate information so the
                    emergency response team can act quickly.
                </p>


                {/* FORM */}

                <form
                    onSubmit={handleSubmit}
                    style={{
                        background: "#111722",
                        border: "1px solid #263247",
                        borderRadius: "12px",
                        padding: "30px"
                    }}
                >

                    {/* INCIDENT TYPE */}

                    <label>
                        Incident Type
                    </label>

                    <select
                        value={type}
                        onChange={(e) =>
                            setType(e.target.value)
                        }
                        style={inputStyle}
                    >

                        <option value="ACCIDENT">
                             🚗 Accident
                        </option>

                        <option value="FIRE">
                             🔥 Fire
                        </option>

                        <option value="MEDICAL_EMERGENCY">
                             🏥 Medical Emergency
                        </option>

                        <option value="FLOOD">
                             🌊 Flood
                        </option>

                        <option value="INFRASTRUCTURE_FAILURE">
                             🏗️ Infrastructure Failure
                        </option>

                        <option value="OTHER">
                            ⚠️ Other
                        </option>

                    </select>


                    {/* SEVERITY */}

                    <label>
                        Severity
                    </label>

                    <select
                        value={severity}
                        onChange={(e) =>
                            setSeverity(e.target.value)
                        }
                        style={inputStyle}
                    >

                        <option value="LOW">
                            Low
                        </option>

                        <option value="MEDIUM">
                            Medium
                        </option>

                        <option value="HIGH">
                            High
                        </option>

                        <option value="CRITICAL">
                            Critical
                        </option>

                    </select>


                    {/* PEOPLE */}

                    <label>
                        People Affected
                    </label>

                    <input
                        type="number"
                        min="1"
                        value={peopleAffected}
                        onChange={(e) =>
                            setPeopleAffected(
                                e.target.value
                            )
                        }
                        placeholder="e.g. 4"
                        required
                        style={inputStyle}
                    />


                    {/* LOCATION */}

                    <label>
                        Location
                    </label>

                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns:
                                "1fr 1fr",
                            gap: "12px"
                        }}
                    >

                        <input
                            type="number"
                            step="any"
                            value={latitude}
                            onChange={(e) =>
                                setLatitude(
                                    e.target.value
                                )
                            }
                            placeholder="Latitude"
                            required
                            style={inputStyle}
                        />

                        <input
                            type="number"
                            step="any"
                            value={longitude}
                            onChange={(e) =>
                                setLongitude(
                                    e.target.value
                                )
                            }
                            placeholder="Longitude"
                            required
                            style={inputStyle}
                        />

                    </div>


                    {/* CURRENT LOCATION */}

                    <button
                        type="button"
                        onClick={getCurrentLocation}
                        style={{
                            marginBottom: "25px",
                            padding: "10px 15px",
                            borderRadius: "7px",
                            border:
                                "1px solid #334155",
                            background: "#172033",
                            color: "white",
                            cursor: "pointer"
                        }}
                    >
                         📍 Use My Current Location
                    </button>


                    {/* DESCRIPTION */}

                    <label>
                        What happened?
                    </label>

                    <textarea
                        value={description}
                        onChange={(e) =>
                            setDescription(
                                e.target.value
                            )
                        }
                        placeholder="Describe the emergency..."
                        rows={5}
                        required
                        style={{
                            ...inputStyle,
                            resize: "vertical"
                        }}
                    />


                    {/* SUCCESS */}

                    {message && (

                        <div
                            style={{
                                padding: "14px",
                                borderRadius: "8px",
                                background: "#063b25",
                                color: "#4ade80",
                                marginBottom: "20px"
                            }}
                        >
                            {message}
                        </div>

                    )}


                    {/* ERROR */}

                    {error && (

                        <div
                            style={{
                                padding: "14px",
                                borderRadius: "8px",
                                background: "#3b0b12",
                                color: "#ff6b6b",
                                marginBottom: "20px"
                            }}
                        >
                            ERROR: {error}
                        </div>

                    )}


                    {/* SUBMIT */}

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: "100%",
                            padding: "14px",
                            borderRadius: "8px",
                            border: "none",
                            background:
                                loading
                                    ? "#475569"
                                    : "#dc2626",
                            color: "white",
                            fontSize: "16px",
                            fontWeight: "600",
                            cursor:
                                loading
                                    ? "not-allowed"
                                    : "pointer"
                        }}
                    >

                        {loading
                            ? "Reporting..."
                            : " Report Emergency"}

                    </button>

                </form>

            </div>

        </main>
    );
}


// =====================================================
// INPUT STYLE
// =====================================================

const inputStyle = {

    width: "100%",

    padding: "12px",

    marginTop: "8px",

    marginBottom: "22px",

    borderRadius: "8px",

    border: "1px solid #334155",

    background: "#0b111c",

    color: "white",

    boxSizing: "border-box" as const
};

