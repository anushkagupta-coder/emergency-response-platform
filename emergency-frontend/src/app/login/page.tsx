"use client";

import API_URL from "@/lib/api";

import { useState } from "react";
import { useRouter } from "next/navigation";

type LoginType = "USER" | "ADMIN";

export default function LoginPage() {
    const router = useRouter();

    const [loginType, setLoginType] = useState<LoginType>("USER");

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();

        setLoading(true);
        setError("");

        try {
            const response = await fetch(
                `${API_URL}/api/auth/login`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                    },

                    body: JSON.stringify({
                        email: email,
                        password: password,
                    }),
                }
            );

            if (!response.ok) {
                throw new Error("Invalid email or password");
            }

            const data = await response.json();

            console.log("Login response:", data);

            /*
             * IMPORTANT:
             * The backend decides the actual role.
             * Selecting Admin on the UI does NOT give admin access.
             */

            if (loginType === "ADMIN" && data.role !== "ADMIN") {
                setError(
                    "This account does not have administrator access."
                );
                return;
            }

            if (loginType === "USER" && data.role === "ADMIN") {
                setError(
                    "Please use Admin Login for this account."
                );
                return;
            }

            // Store JWT
            localStorage.setItem(
                "token",
                data.token
            );

            // Store user information
            localStorage.setItem(
                "role",
                data.role
            );

            localStorage.setItem(
                "name",
                data.name
            );

            localStorage.setItem(
                "email",
                data.email
            );

            // Redirect based on actual backend role
            if (data.role === "ADMIN") {
                router.push("/admin");
            } else {
                router.push("/user");
            }

        } catch (error) {
            console.error(error);

            setError(
                "Login failed. Please check your credentials."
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
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "30px",
                fontFamily: "Arial, sans-serif",
            }}
        >
            <div
                style={{
                    width: "100%",
                    maxWidth: "470px",
                    background: "#111722",
                    border: "1px solid #263247",
                    borderRadius: "18px",
                    padding: "38px",
                    boxSizing: "border-box",
                }}
            >

                {/* BACK TO HOME */}

                <button
                    onClick={() => router.push("/")}
                    style={{
                        background: "transparent",
                        border: "none",
                        color: "#64748b",
                        cursor: "pointer",
                        padding: 0,
                        marginBottom: "25px",
                        fontSize: "14px",
                    }}
                >
                    ← Back to home
                </button>


                {/* HEADER */}

                <div
                    style={{
                        textAlign: "center",
                        marginBottom: "30px",
                    }}
                >
                    <div
                        style={{
                            width: "48px",
                            height: "48px",
                            borderRadius: "12px",
                            background: "#dc2626",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            margin: "0 auto 18px",
                            fontWeight: "900",
                            fontSize: "15px",
                        }}
                    >
                        ER
                    </div>

                    <h1
                        style={{
                            margin: "0 0 8px",
                            fontSize: "30px",
                        }}
                    >
                        Welcome Back
                    </h1>

                    <p
                        style={{
                            margin: 0,
                            color: "#8fa0b8",
                            fontSize: "14px",
                        }}
                    >
                        Choose your access portal
                    </p>
                </div>


                {/* LOGIN TYPE */}

                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "12px",
                        marginBottom: "28px",
                    }}
                >

                    {/* USER */}

                    <button
                        type="button"
                        onClick={() => {
                            setLoginType("USER");
                            setError("");
                        }}
                        style={{
                            padding: "20px 12px",
                            borderRadius: "12px",
                            border:
                                loginType === "USER"
                                    ? "1px solid #2563eb"
                                    : "1px solid #263247",
                            background:
                                loginType === "USER"
                                    ? "#172554"
                                    : "#0b111c",
                            color: "white",
                            cursor: "pointer",
                            textAlign: "left",
                        }}
                    >
                        <div
                            style={{
                                fontSize: "13px",
                                color: "#60a5fa",
                                fontWeight: "800",
                                marginBottom: "8px",
                            }}
                        >
                            USER
                        </div>

                        <div
                            style={{
                                fontSize: "16px",
                                fontWeight: "700",
                                marginBottom: "5px",
                            }}
                        >
                            User Login
                        </div>

                        <div
                            style={{
                                fontSize: "12px",
                                color: "#8fa0b8",
                                lineHeight: "1.4",
                            }}
                        >
                            Report and track emergencies
                        </div>
                    </button>


                    {/* ADMIN */}

                    <button
                        type="button"
                        onClick={() => {
                            setLoginType("ADMIN");
                            setError("");
                        }}
                        style={{
                            padding: "20px 12px",
                            borderRadius: "12px",
                            border:
                                loginType === "ADMIN"
                                    ? "1px solid #dc2626"
                                    : "1px solid #263247",
                            background:
                                loginType === "ADMIN"
                                    ? "#3f1515"
                                    : "#0b111c",
                            color: "white",
                            cursor: "pointer",
                            textAlign: "left",
                        }}
                    >
                        <div
                            style={{
                                fontSize: "13px",
                                color: "#f87171",
                                fontWeight: "800",
                                marginBottom: "8px",
                            }}
                        >
                            ADMIN
                        </div>

                        <div
                            style={{
                                fontSize: "16px",
                                fontWeight: "700",
                                marginBottom: "5px",
                            }}
                        >
                            Admin Login
                        </div>

                        <div
                            style={{
                                fontSize: "12px",
                                color: "#8fa0b8",
                                lineHeight: "1.4",
                            }}
                        >
                            Manage emergency operations
                        </div>
                    </button>

                </div>


                {/* SELECTED PORTAL */}

                <div
                    style={{
                        padding: "11px 14px",
                        borderRadius: "8px",
                        background: "#0b111c",
                        border: "1px solid #1e293b",
                        marginBottom: "22px",
                        fontSize: "13px",
                        color: "#94a3b8",
                    }}
                >
                    Signing in as{" "}
                    <strong
                        style={{
                            color:
                                loginType === "ADMIN"
                                    ? "#f87171"
                                    : "#60a5fa",
                        }}
                    >
                        {loginType === "ADMIN"
                            ? "Administrator"
                            : "User"}
                    </strong>
                </div>


                {/* FORM */}

                <form onSubmit={handleLogin}>

                    {/* EMAIL */}

                    <label
                        style={{
                            display: "block",
                            marginBottom: "8px",
                            fontSize: "14px",
                            fontWeight: "600",
                        }}
                    >
                        Email
                    </label>

                    <input
                        type="email"
                        value={email}
                        onChange={(e) =>
                            setEmail(e.target.value)
                        }
                        placeholder="Enter your email"
                        required
                        style={{
                            width: "100%",
                            boxSizing: "border-box",
                            padding: "13px",
                            marginBottom: "18px",
                            borderRadius: "8px",
                            border: "1px solid #334155",
                            background: "#0b111c",
                            color: "white",
                            outline: "none",
                        }}
                    />


                    {/* PASSWORD */}

                    <label
                        style={{
                            display: "block",
                            marginBottom: "8px",
                            fontSize: "14px",
                            fontWeight: "600",
                        }}
                    >
                        Password
                    </label>

                    <input
                        type="password"
                        value={password}
                        onChange={(e) =>
                            setPassword(e.target.value)
                        }
                        placeholder="Enter your password"
                        required
                        style={{
                            width: "100%",
                            boxSizing: "border-box",
                            padding: "13px",
                            marginBottom: "18px",
                            borderRadius: "8px",
                            border: "1px solid #334155",
                            background: "#0b111c",
                            color: "white",
                            outline: "none",
                        }}
                    />


                    {/* ERROR */}

                    {error && (
                        <div
                            style={{
                                padding: "12px",
                                borderRadius: "8px",
                                background: "#3f1515",
                                border: "1px solid #7f1d1d",
                                color: "#fca5a5",
                                fontSize: "13px",
                                marginBottom: "18px",
                            }}
                        >
                            {error}
                        </div>
                    )}


                    {/* LOGIN BUTTON */}

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: "100%",
                            padding: "14px",
                            borderRadius: "8px",
                            border: "none",
                            background:
                                loginType === "ADMIN"
                                    ? "#dc2626"
                                    : "#2563eb",
                            color: "white",
                            fontSize: "15px",
                            fontWeight: "700",
                            cursor: loading
                                ? "not-allowed"
                                : "pointer",
                            opacity: loading ? 0.7 : 1,
                        }}
                    >
                        {loading
                            ? "Signing in..."
                            : loginType === "ADMIN"
                                ? "Sign in as Admin"
                                : "Sign in as User"}
                    </button>

                </form>


                {/* SIGNUP */}

                <div
                    style={{
                        textAlign: "center",
                        marginTop: "25px",
                        paddingTop: "22px",
                        borderTop: "1px solid #1e293b",
                        color: "#8fa0b8",
                        fontSize: "13px",
                    }}
                >
                    Don't have a user account?{" "}

                    <button
                        type="button"
                        onClick={() => router.push("/signup")}
                        style={{
                            border: "none",
                            background: "transparent",
                            color: "#60a5fa",
                            cursor: "pointer",
                            fontWeight: "700",
                        }}
                    >
                        Create Account
                    </button>
                </div>

            </div>
        </main>
    );
}