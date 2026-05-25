import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { t } from "@/i18n";
import { login, sendOtp, verifyOtp } from "@/api/auth";
import { useAuthStore } from "@/stores/auth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  HiOutlineLockClosed,
  HiOutlineDevicePhoneMobile,
} from "react-icons/hi2";

type AuthTab = "password" | "otp";
type OtpStep = "username" | "verify";

export function LoginPage() {
  const navigate = useNavigate();
  const setTokens = useAuthStore((s) => s.setTokens);

  const [tab, setTab] = useState<AuthTab>("password");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpStep, setOtpStep] = useState<OtpStep>("username");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await login(username, password);
      setTokens(data.access_token, data.refresh_token);
      navigate("/", { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, t("auth.invalidCredentials")));
      setLoading(false);
    }
  }

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await sendOtp(username);
      setOtpStep("verify");
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await verifyOtp(username, otpCode);
      setTokens(data.access_token, data.refresh_token);
      navigate("/", { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err));
      setLoading(false);
    }
  }

  async function handleResendOtp() {
    setError("");
    setLoading(true);
    try {
      await sendOtp(username);
      setError("");
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  function switchTab(newTab: AuthTab) {
    setTab(newTab);
    setError("");
    setPassword("");
    setOtpCode("");
    setOtpStep("username");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-primary-50/30 p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary-500/20">
            <span className="text-2xl font-bold text-white">S</span>
          </div>
          <h1 className="text-xl font-bold text-slate-800">{t("auth.loginTitle")}</h1>
          <p className="text-sm text-slate-500 mt-1">{t("auth.loginSubtitle")}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg shadow-slate-200/50 overflow-hidden">
          <div className="flex border-b border-slate-200">
            <button
              type="button"
              onClick={() => switchTab("password")}
              className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-medium transition-colors ${
                tab === "password"
                  ? "text-primary-600 border-b-2 border-primary-500 bg-primary-50/50"
                  : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
              }`}
            >
              <HiOutlineLockClosed className="w-4 h-4" />
              {t("auth.passwordLogin")}
            </button>
            <button
              type="button"
              onClick={() => switchTab("otp")}
              className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-medium transition-colors ${
                tab === "otp"
                  ? "text-primary-600 border-b-2 border-primary-500 bg-primary-50/50"
                  : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
              }`}
            >
              <HiOutlineDevicePhoneMobile className="w-4 h-4" />
              {t("auth.otpLogin")}
            </button>
          </div>

          <div className="p-6">
            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl animate-[fadeIn_0.2s_ease-out]">
                {error}
              </div>
            )}

            {tab === "password" && (
              <form onSubmit={handlePasswordLogin} className="space-y-4">
                <Input
                  label={t("auth.username")}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoFocus
                  dir="ltr"
                />
                <Input
                  label={t("auth.password")}
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  dir="ltr"
                />
                <Button type="submit" loading={loading} className="w-full">
                  {t("auth.login")}
                </Button>
              </form>
            )}

            {tab === "otp" && otpStep === "username" && (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <p className="text-xs text-slate-500 text-center mb-2">
                  {t("auth.otpSubtitle")}
                </p>
                <Input
                  label={t("auth.username")}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoFocus
                  dir="ltr"
                />
                <Button type="submit" loading={loading} className="w-full">
                  {t("auth.sendOtp")}
                </Button>
              </form>
            )}

            {tab === "otp" && otpStep === "verify" && (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="bg-primary-50 rounded-xl p-3 text-center">
                  <p className="text-sm text-primary-700">{t("auth.otpSent")}</p>
                  <p className="text-xs text-primary-500 mt-1 font-medium" dir="ltr">{username}</p>
                </div>
                <Input
                  label={t("auth.otpCode")}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  autoFocus
                  dir="ltr"
                  maxLength={6}
                  className="text-center text-lg tracking-widest"
                />
                <Button type="submit" loading={loading} className="w-full">
                  {t("auth.verifyOtp")}
                </Button>
                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setOtpStep("username");
                      setOtpCode("");
                      setError("");
                    }}
                    className="text-slate-500 hover:text-slate-700"
                  >
                    {t("auth.changeUsername")}
                  </button>
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={loading}
                    className="text-primary-600 hover:text-primary-700 font-medium disabled:opacity-50"
                  >
                    {t("auth.resendOtp")}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
