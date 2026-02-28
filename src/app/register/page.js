"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Leaf } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { t } = useLanguage();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (password.length < 8) {
      setError(t("passwordTooShort"));
      setLoading(false);
      return;
    }

    if (!/\d/.test(password)) {
      setError(t("passwordNoNumber"));
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Registration failed");
      } else {
        // Auto-login after successful registration
        const signInRes = await signIn("credentials", {
          redirect: false,
          email,
          password,
        });

        if (signInRes.error) {
          setError(signInRes.error);
        } else {
          router.push("/");
          router.refresh();
        }
      }
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] animate-in fade-in duration-500">
      <div className="w-full max-w-md space-y-8 bg-white p-8 rounded-3xl border border-forest-100 shadow-xl">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 rounded-full bg-forest-50 flex items-center justify-center mb-4">
            <Leaf className="text-forest-600" size={32} />
          </div>
          <h2 className="text-3xl font-extrabold text-forest-900">{t("createAccount")}</h2>
          <p className="mt-2 text-sm text-gray-500">{t("joinCommunity")}</p>
        </div>


        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-500 text-sm p-3 rounded-xl text-center">
              {error}
            </div>
          )}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-forest-700 mb-1">{t("fullName")}</label>
              <input
                type="text"
                required
                className="w-full px-4 py-3 bg-gray-50 border border-forest-100 rounded-xl focus:ring-2 focus:ring-forest-500 focus:border-transparent outline-none transition-all text-forest-900 placeholder-gray-400"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-forest-700 mb-1">{t("emailAddress")}</label>
              <input
                type="email"
                required
                className="w-full px-4 py-3 bg-gray-50 border border-forest-100 rounded-xl focus:ring-2 focus:ring-forest-500 focus:border-transparent outline-none transition-all text-forest-900 placeholder-gray-400"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-forest-700 mb-1">{t("password")}</label>
              <input
                type="password"
                required
                className="w-full px-4 py-3 bg-gray-50 border border-forest-100 rounded-xl focus:ring-2 focus:ring-forest-500 focus:border-transparent outline-none transition-all text-forest-900 placeholder-gray-400"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-4 px-4 border border-transparent rounded-xl shadow-md text-base font-bold text-white bg-forest-600 hover:bg-forest-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-forest-500 transition-all disabled:opacity-50"
          >
            {loading ? t("creatingAccount") : t("register")}
          </button>


          <div className="text-center">
            <p className="text-sm text-gray-500">
              {t("alreadyHaveAccount")}{" "}
              <Link href="/login" className="font-bold text-forest-600 hover:text-forest-700">
                {t("signIn")}
              </Link>
            </p>
          </div>

        </form>
      </div>
    </div>
  );
}
