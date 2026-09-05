"use client";

import API_URL from "@/lib/api";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {

    const router = useRouter();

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
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                }
            );

            if (!response.ok) {

                throw new Error(
                    "Invalid email or password"
                );
            }

            const data = await response.json();

            console.log("Login response:", data);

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


            // =========================================
            // REDIRECT BASED ON ROLE
            // =========================================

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
                    ðŸš¨ Emergency Response
                </h1>

                <p
                    style={{
                        color: "#8fa0b8",
                        marginBottom: "30px"
                    }}
                >
                    Login to your account
                </p>


                <form onSubmit={handleLogin}>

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
                        placeholder="Enter your password"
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
                            âŒ {error}
                        </p>
                    )}


                    {/* LOGIN BUTTON */}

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
                            ? "Logging in..."
                            : "Login"}
                    </button>

                </form>

            </div>

        </main>
    );
}

