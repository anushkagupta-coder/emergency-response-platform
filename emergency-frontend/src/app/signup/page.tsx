"use client";

import API_URL from "@/lib/api";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SignupPage() {

    const router = useRouter();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSignup = async (e: React.FormEvent) => {

        e.preventDefault();

        setError("");

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }

        setLoading(true);

        try {

            const response = await fetch(
                `${API_URL}/api/auth/register`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        name: name,
                        email: email,
                        password: password
                    })
                }
            );

            if (!response.ok) {

                const message = await response.text();

                console.log("Registration status:", response.status);
                console.log("Registration response:", message);

                throw new Error(
                    message || "Registration failed"
                );
            }

            const data = await response.json();

            console.log("Registration response:", data);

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

            // New registrations are USER accounts
            router.push("/user");

        } catch (error) {

            console.error(error);

            setError(
                error instanceof Error
                    ? error.message
                    : "Registration failed. Please try again."
            );

        } finally {

            setLoading(false);
        }
    };

    return (
        <main
            style={{
                minHeight: "100vh",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                background: "#080b12",
                color: "white"
            }}
        >

            <div
                style={{
                    width: "400px",
                    padding: "35px",
                    borderRadius: "15px",
                    background: "#111722",
                    border: "1px solid #263247"
                }}
            >

                <h1
                    style={{
                        fontSize: "30px",
                        marginBottom: "8px"
                    }}
                >
                    🚨 Emergency Response
                </h1>

                <p
                    style={{
                        color: "#8fa0b8",
                        marginBottom: "30px"
                    }}
                >
                    Create your account
                </p>

                <form onSubmit={handleSignup}>

                    {/* NAME */}

                    <label>Name</label>

                    <input
                        type="text"
                        value={name}
                        onChange={(e) =>
                            setName(e.target.value)
                        }
                        placeholder="Enter your name"
                        required
                        style={{
                            width: "100%",
                            padding: "12px",
                            marginTop: "8px",
                            marginBottom: "20px",
                            borderRadius: "8px",
                            border: "1px solid #334155",
                            background: "#0b111c",
                            color: "white"
                        }}
                    />

                    {/* EMAIL */}

                    <label>Email</label>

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
                            padding: "12px",
                            marginTop: "8px",
                            marginBottom: "20px",
                            borderRadius: "8px",
                            border: "1px solid #334155",
                            background: "#0b111c",
                            color: "white"
                        }}
                    />

                    {/* PASSWORD */}

                    <label>Password</label>

                    <input
                        type="password"
                        value={password}
                        onChange={(e) =>
                            setPassword(e.target.value)
                        }
                        placeholder="Create a password"
                        required
                        style={{
                            width: "100%",
                            padding: "12px",
                            marginTop: "8px",
                            marginBottom: "20px",
                            borderRadius: "8px",
                            border: "1px solid #334155",
                            background: "#0b111c",
                            color: "white"
                        }}
                    />

                    {/* CONFIRM PASSWORD */}

                    <label>Confirm Password</label>

                    <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) =>
                            setConfirmPassword(e.target.value)
                        }
                        placeholder="Confirm your password"
                        required
                        style={{
                            width: "100%",
                            padding: "12px",
                            marginTop: "8px",
                            marginBottom: "20px",
                            borderRadius: "8px",
                            border: "1px solid #334155",
                            background: "#0b111c",
                            color: "white"
                        }}
                    />

                    {/* ERROR */}

                    {error && (
                        <p
                            style={{
                                color: "#ff5c5c",
                                marginBottom: "15px"
                            }}
                        >
                            ❌ {error}
                        </p>
                    )}

                    {/* SIGNUP BUTTON */}

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: "100%",
                            padding: "13px",
                            borderRadius: "8px",
                            border: "none",
                            background: "#2563eb",
                            color: "white",
                            fontSize: "16px",
                            fontWeight: "600",
                            cursor: "pointer"
                        }}
                    >
                        {loading
                            ? "Creating account..."
                            : "Create Account"}
                    </button>

                </form>

                <p
                    style={{
                        marginTop: "20px",
                        textAlign: "center",
                        color: "#8fa0b8"
                    }}
                >
                    Already have an account?{" "}

                    <span
                        onClick={() => router.push("/login")}
                        style={{
                            color: "#60a5fa",
                            cursor: "pointer"
                        }}
                    >
                        Login
                    </span>

                </p>

            </div>

        </main>
    );
}