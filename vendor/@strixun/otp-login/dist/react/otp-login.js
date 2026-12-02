import { useRef as B, useState as R, useEffect as H } from "react";
var L = { exports: {} }, v = {};
var $;
function J() {
  if ($) return v;
  $ = 1;
  var t = /* @__PURE__ */ Symbol.for("react.transitional.element"), e = /* @__PURE__ */ Symbol.for("react.fragment");
  function r(a, l, c) {
    var d = null;
    if (c !== void 0 && (d = "" + c), l.key !== void 0 && (d = "" + l.key), "key" in l) {
      c = {};
      for (var u in l)
        u !== "key" && (c[u] = l[u]);
    } else c = l;
    return l = c.ref, {
      $$typeof: t,
      type: a,
      key: d,
      ref: l !== void 0 ? l : null,
      props: c
    };
  }
  return v.Fragment = e, v.jsx = r, v.jsxs = r, v;
}
var P;
function V() {
  return P || (P = 1, L.exports = J()), L.exports;
}
var o = V();
const m = 9, G = Math.pow(10, m), K = new RegExp(`^\\d{${m}}$`), I = `[0-9]{${m}}`, A = "0".repeat(m), O = `${m}-digit`, Y = G;
Y.toLocaleString("en-US");
function W(t) {
  const e = Math.floor(t / 60), r = t % 60;
  return `${e}:${r.toString().padStart(2, "0")}`;
}
function X(t) {
  if (t < 60)
    return `${t} second${t !== 1 ? "s" : ""}`;
  if (t < 3600) {
    const e = Math.floor(t / 60), r = t % 60;
    return r > 0 ? `${e} minute${e !== 1 ? "s" : ""} and ${r} second${r !== 1 ? "s" : ""}` : `${e} minute${e !== 1 ? "s" : ""}`;
  } else {
    const e = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), a = t % 60, l = [];
    return e > 0 && l.push(`${e} hour${e !== 1 ? "s" : ""}`), r > 0 && l.push(`${r} minute${r !== 1 ? "s" : ""}`), a > 0 && e === 0 && l.push(`${a} second${a !== 1 ? "s" : ""}`), l.join(" and ");
  }
}
function D(t, e, r) {
  if (t)
    try {
      return JSON.parse(t);
    } catch {
      return {
        detail: `Server error (${e}): ${r || "Invalid response format"}`,
        error: `Server error (${e}): ${r || "Invalid response format"}`,
        errorCode: "invalid_response",
        status: e
      };
    }
  else
    return {
      detail: `Server error (${e}): Empty response from server`,
      error: `Server error (${e}): Empty response from server`,
      errorCode: "empty_response",
      status: e
    };
}
function q(t) {
  let e = "An unexpected error occurred. Please try again.";
  return t instanceof TypeError ? t.message.includes("fetch") || t.message.includes("network") || t.message.includes("Failed to fetch") ? e = "Network error: Unable to connect to the server. Please check your internet connection and try again." : t.message.includes("CORS") ? e = "CORS error: Cross-origin request blocked. Please contact support." : e = `Network error: ${t.message}` : t instanceof SyntaxError ? e = "Server response error: Invalid response format from server. Please try again." : t instanceof Error ? t.name === "AbortError" ? e = "Request timeout: The request took too long. Please try again." : e = t.message || "An unexpected error occurred. Please try again." : typeof t == "string" && (e = t), e;
}
async function z(t, e) {
  try {
    const r = e.apiUrl || "";
    if (!(r.includes("localhost") || r.includes("127.0.0.1") || r.includes(":8787")))
      return;
    const l = `${r.replace(/\/$/, "")}/dev/otp?email=${encodeURIComponent(t)}`;
    await new Promise((u) => setTimeout(u, 500));
    const c = await fetch(l, {
      method: "GET",
      headers: {
        "Content-Type": "application/json"
      }
    });
    if (!c.ok) {
      if (c.status === 403)
        return;
      console.log("[OtpLoginCore] Dev OTP fetch failed (this is OK):", c.status);
      return;
    }
    const d = await c.json();
    d && typeof d == "object" && "otp" in d && typeof d.otp == "string" && (e.setState({ otp: d.otp }), console.log("[OtpLoginCore] [DEV] Auto-populated OTP code from dev endpoint"));
  } catch (r) {
    console.log("[OtpLoginCore] Dev OTP auto-fetch failed (this is OK):", r);
  }
}
function Q(t) {
  w(t), t.countdownInterval = setInterval(() => {
    const e = t.getState();
    e.countdown > 0 ? t.setState({ countdown: e.countdown - 1 }) : w(t);
  }, 1e3);
}
function w(t) {
  t.countdownInterval && (clearInterval(t.countdownInterval), t.countdownInterval = null);
}
function Z(t) {
  y(t);
  const e = t.getState();
  !e.rateLimitResetAt || e.rateLimitCountdown <= 0 || (t.rateLimitCountdownInterval = setInterval(() => {
    const a = t.getState().rateLimitCountdown;
    a > 1 ? t.setState({ rateLimitCountdown: a - 1 }) : (t.setState({
      error: null,
      rateLimitResetAt: null,
      rateLimitCountdown: 0
    }), y(t));
  }, 1e3));
}
function y(t) {
  t.rateLimitCountdownInterval && (clearInterval(t.rateLimitCountdownInterval), t.rateLimitCountdownInterval = null);
}
async function ee(t) {
  const { config: e, state: r, setState: a, countdownManager: l } = t, c = r.email.trim().toLowerCase();
  if (!c || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) {
    const d = "Please enter a valid email address";
    a({ error: d }), e.onError?.(d);
    return;
  }
  try {
    a({ loading: !0, error: null });
    const d = e.endpoints?.requestOtp || `${e.apiUrl}/auth/request-otp`, u = { "Content-Type": "application/json" };
    e.customHeaders && Object.assign(u, e.customHeaders);
    const h = JSON.stringify({ email: c }), p = await fetch(d, {
      method: "POST",
      headers: u,
      body: h
    }), g = await p.text().catch(() => null), s = D(g, p.status, p.statusText);
    if (!p.ok) {
      const f = s.detail || s.error || s.title || `Server error (${p.status}): ${p.statusText || "Unknown error"}`, x = s.errorCode || s.reason || s.code || "unknown_error";
      if (p.status === 429 && (s.reset_at || s.reset_at_iso)) {
        const n = s.retry_after !== void 0 ? Math.max(0, Math.ceil(s.retry_after)) : (() => {
          const S = new Date(s.reset_at), C = /* @__PURE__ */ new Date();
          return Math.max(0, Math.ceil((S.getTime() - C.getTime()) / 1e3));
        })();
        a({
          error: f,
          loading: !1,
          errorCode: x || "rate_limit_exceeded",
          errorDetails: s.rate_limit_details,
          rateLimitResetAt: s.reset_at_iso || s.reset_at,
          rateLimitCountdown: n
        }), Z(l);
      } else
        a({
          error: f,
          loading: !1,
          errorCode: x,
          errorDetails: s.rate_limit_details,
          rateLimitResetAt: null,
          rateLimitCountdown: 0
        }), y(l);
      e.onError?.(f);
      return;
    }
    a({
      step: "otp",
      loading: !1,
      error: null,
      countdown: 600
      // 10 minutes
    }), Q(l), await z(c, {
      apiUrl: e.apiUrl,
      state: t.state,
      setState: t.setState
    });
  } catch (d) {
    const u = q(d);
    a({
      error: u,
      loading: !1,
      errorCode: "network_error"
    }), e.onError?.(u);
  }
}
async function te(t) {
  const { config: e, state: r, setState: a, countdownManager: l } = t, c = r.otp.trim();
  if (!c || !K.test(c)) {
    a({ error: `Please enter a valid ${O} OTP` });
    return;
  }
  try {
    a({ loading: !0, error: null });
    const d = e.endpoints?.verifyOtp || `${e.apiUrl}/auth/verify-otp`, u = { "Content-Type": "application/json" };
    e.customHeaders && Object.assign(u, e.customHeaders);
    const h = JSON.stringify({ email: r.email, otp: c }), p = await fetch(d, {
      method: "POST",
      headers: u,
      body: h,
      credentials: "include"
      // CRITICAL: Send/receive cookies for SSO
    }), g = await p.text().catch(() => null), s = D(g, p.status, p.statusText);
    if (!p.ok) {
      const x = s.detail || s.error || s.title || `Server error (${p.status}): ${p.statusText || "Unknown error"}`, n = s.errorCode || "unknown_error";
      a({
        error: x,
        loading: !1,
        errorCode: n
      }), e.onError?.(x);
      return;
    }
    const f = {
      customerId: s.customerId || s.sub,
      // OTP Auth Service returns customerId
      email: s.email || r.email,
      displayName: s.displayName || null,
      // Include display name
      token: s.access_token || s.token,
      expiresAt: s.expiresAt,
      data: s
    };
    w(l), a({ loading: !1 }), e.onSuccess(f);
  } catch (d) {
    const u = q(d);
    a({
      error: u,
      loading: !1,
      errorCode: "network_error"
    }), e.onError?.(u);
  }
}
class M {
  constructor(e) {
    this.countdownInterval = null, this.rateLimitCountdownInterval = null, this.stateListeners = [], this.config = e, this.state = {
      step: "email",
      email: "",
      otp: "",
      loading: !1,
      error: null,
      countdown: 0,
      rateLimitResetAt: null,
      rateLimitCountdown: 0
    };
  }
  /**
   * Get current state
   * Implements CountdownManager interface
   */
  getState() {
    return { ...this.state };
  }
  /**
   * Subscribe to state changes
   */
  subscribe(e) {
    return this.stateListeners.push(e), () => {
      this.stateListeners = this.stateListeners.filter((r) => r !== e);
    };
  }
  /**
   * Update state and notify listeners
   * Made accessible for CountdownManager interface
   */
  setState(e) {
    this.state = { ...this.state, ...e }, this.stateListeners.forEach((r) => r(this.state));
  }
  /**
   * Set email
   */
  setEmail(e) {
    this.setState({ email: e.trim().toLowerCase() });
  }
  /**
   * Set OTP
   */
  setOtp(e) {
    const r = e.replace(/\D/g, "").slice(0, m);
    this.setState({ otp: r });
  }
  /**
   * Request OTP code
   * HTTPS provides transport security
   */
  async requestOtp() {
    await ee({
      config: this.config,
      state: this.state,
      setState: (e) => this.setState(e),
      countdownManager: this
    });
  }
  /**
   * Verify OTP code
   */
  async verifyOtp() {
    await te({
      config: this.config,
      state: this.state,
      setState: (e) => this.setState(e),
      countdownManager: this
    });
  }
  /**
   * Go back to email step
   */
  goBack() {
    w(this), this.setState({
      step: "email",
      otp: "",
      error: null,
      countdown: 0,
      rateLimitResetAt: null,
      rateLimitCountdown: 0
    }), y(this);
  }
  /**
   * Reset component state
   */
  reset() {
    w(this), y(this), this.setState({
      step: "email",
      email: "",
      otp: "",
      loading: !1,
      error: null,
      countdown: 0,
      rateLimitResetAt: null,
      rateLimitCountdown: 0
    });
  }
  /**
   * Cleanup
   */
  destroy() {
    w(this), y(this), this.stateListeners = [];
  }
  /**
   * Format countdown seconds to MM:SS
   */
  static formatCountdown(e) {
    return W(e);
  }
  /**
   * Format rate limit countdown to human-readable string
   */
  static formatRateLimitCountdown(e) {
    return X(e);
  }
}
function ne({
  apiUrl: t,
  onSuccess: e,
  onError: r,
  endpoints: a,
  customHeaders: l,
  title: c = "Sign In",
  subtitle: d = "Enter your email to receive a verification code",
  showAsModal: u = !1,
  onClose: h,
  fancy: p = !1,
  learnMoreUrl: g = "https://auth.idling.app",
  copy: le = {}
}) {
  const ui = {
    emailLabel: "Email Address",
    emailPlaceholder: "your@email.com",
    sendCode: "Send verification code",
    sending: "Sending...",
    verifyLogin: "Verify & Login",
    verifying: "Verifying...",
    learnMore: "Learn more about this authentication method",
    back: "Back",
    codeExpired: "Code expired. Request a new one.",
    otpCodeSuffix: " OTP Code",
    ...le
  };
  const s = B(null), [f, x] = R(p), [n, S] = R({
    step: "email",
    email: "",
    otp: "",
    loading: !1,
    error: null,
    countdown: 0,
    rateLimitResetAt: null,
    rateLimitCountdown: 0
  });
  H(() => {
    const i = new M({
      apiUrl: t,
      onSuccess: e,
      onError: r,
      endpoints: a,
      customHeaders: l
    });
    s.current = i;
    const _ = i.subscribe((U) => {
      S(U);
    });
    return () => {
      _(), i.destroy();
    };
  }, [t, e, r, a, l]);
  const C = (i) => {
    s.current?.setEmail(i.target.value);
  }, k = (i) => {
    s.current?.setOtp(i.target.value);
  }, b = () => {
    s.current?.requestOtp();
  }, N = () => {
    s.current?.verifyOtp();
  }, T = () => {
    s.current?.goBack();
  }, j = (i, _) => {
    i.key === "Enter" && !n.loading && _();
  }, E = (i) => M.formatCountdown(i), F = () => {
    x(!1);
  };
  return p && f ? /* @__PURE__ */ o.jsx("div", { className: "otp-login-fancy", children: /* @__PURE__ */ o.jsxs("div", { className: "otp-login-fancy__content", children: [
    /* @__PURE__ */ o.jsx("div", { className: "otp-login-fancy__icon", children: " ★ " }),
    /* @__PURE__ */ o.jsx("h1", { className: "otp-login-fancy__title", children: "Authentication Required" }),
    /* @__PURE__ */ o.jsx("p", { className: "otp-login-fancy__description", children: "Encryption is enabled for this application. You must authenticate via email OTP to access the app." }),
    /* @__PURE__ */ o.jsx("p", { className: "otp-login-fancy__subtext", children: "Please sign in using your email address to continue." }),
    /* @__PURE__ */ o.jsx(
      "button",
      {
        type: "button",
        className: "otp-login-fancy__button",
        onClick: F,
        children: "SIGN IN WITH EMAIL"
      }
    ),
    /* @__PURE__ */ o.jsx("p", { className: "otp-login-fancy__info-link", children: /* @__PURE__ */ o.jsx(
      "a",
      {
        href: g,
        target: "_blank",
        rel: "noopener noreferrer",
        className: "otp-login-fancy__link",
        children: ui.learnMore
      }
    ) })
  ] }) }) : u ? /* @__PURE__ */ o.jsx(
    "div",
    {
      className: "otp-login-modal-overlay",
      onClick: h,
      role: "button",
      tabIndex: 0,
      onKeyDown: (i) => i.key === "Escape" && h?.(),
      children: /* @__PURE__ */ o.jsxs(
        "div",
        {
          className: "otp-login-modal",
          onClick: (i) => i.stopPropagation(),
          onKeyDown: (i) => i.stopPropagation(),
          role: "dialog",
          "aria-labelledby": "otp-login-title",
          tabIndex: -1,
          children: [
            /* @__PURE__ */ o.jsxs("div", { className: "otp-login-header", children: [
              /* @__PURE__ */ o.jsx("h2", { id: "otp-login-title", children: c }),
              h && /* @__PURE__ */ o.jsx(
                "button",
                {
                  type: "button",
                  className: "otp-login-close",
                  onClick: (i) => {
                    i.stopPropagation(), h();
                  },
                  "aria-label": "Close",
                  children: "×"
                }
              )
            ] }),
            /* @__PURE__ */ o.jsxs("div", { className: "otp-login-content", children: [
              n.error && /* @__PURE__ */ o.jsx("div", { className: "otp-login-error", children: n.error }),
              n.step === "email" ? /* @__PURE__ */ o.jsxs(
                "form",
                {
                  className: "otp-login-form",
                  onSubmit: (i) => {
                    i.preventDefault(), b();
                  },
                  children: [
                    /* @__PURE__ */ o.jsxs("div", { className: "otp-login-field", children: [
                      /* @__PURE__ */ o.jsx("label", { htmlFor: "otp-login-email", className: "otp-login-label", children: ui.emailLabel }),
                      /* @__PURE__ */ o.jsx(
                        "input",
                        {
                          type: "email",
                          id: "otp-login-email",
                          className: "otp-login-input",
                          value: n.email,
                          onChange: C,
                          onKeyDown: (i) => j(i, b),
                          disabled: n.loading,
                          required: !0,
                          autoComplete: "email",
                          placeholder: ui.emailPlaceholder,
                          autoFocus: !0
                        }
                      )
                    ] }),
                    /* @__PURE__ */ o.jsx(
                      "button",
                      {
                        type: "submit",
                        className: "otp-login-button otp-login-button--primary",
                        disabled: n.loading || !n.email,
                        children: n.loading ? ui.sending : ui.sendCode
                      }
                    ),
                    /* @__PURE__ */ o.jsx("p", { className: "otp-login-learn-more", children: /* @__PURE__ */ o.jsx(
                      "a",
                      {
                        href: g,
                        target: "_blank",
                        rel: "noopener noreferrer",
                        className: "otp-login-learn-more__link",
                        children: ui.learnMore
                      }
                    ) })
                  ]
                }
              ) : /* @__PURE__ */ o.jsxs(
                "form",
                {
                  className: "otp-login-form",
                  onSubmit: (i) => {
                    i.preventDefault(), N();
                  },
                  children: [
                    /* @__PURE__ */ o.jsxs("div", { className: "otp-login-field", children: [
                      /* @__PURE__ */ o.jsxs("label", { htmlFor: "otp-login-otp", className: "otp-login-label", children: [
                        O,
                        ui.otpCodeSuffix
                      ] }),
                      /* @__PURE__ */ o.jsx(
                        "input",
                        {
                          type: "tel",
                          id: "otp-login-otp",
                          className: "otp-login-input otp-login-input--otp",
                          value: n.otp,
                          onChange: k,
                          onKeyDown: (i) => j(i, N),
                          disabled: n.loading,
                          required: !0,
                          maxLength: m,
                          pattern: I,
                          inputMode: "numeric",
                          autoComplete: "one-time-code",
                          placeholder: A,
                          autoFocus: !0
                        }
                      ),
                      /* @__PURE__ */ o.jsxs("p", { className: "otp-login-hint", children: [
                        "Check your email (",
                        n.email,
                        ") for the code"
                      ] }),
                      n.countdown > 0 ? /* @__PURE__ */ o.jsxs("p", { className: "otp-login-countdown", children: [
                        "Code expires in: ",
                        E(n.countdown)
                      ] }) : n.countdown === 0 && n.step === "otp" ? /* @__PURE__ */ o.jsx("p", { className: "otp-login-countdown otp-login-countdown--expired", children: ui.codeExpired }) : null
                    ] }),
                    /* @__PURE__ */ o.jsxs("div", { className: "otp-login-actions", children: [
                      /* @__PURE__ */ o.jsx(
                        "button",
                        {
                          type: "button",
                          className: "otp-login-button otp-login-button--secondary",
                          disabled: n.loading,
                          onClick: T,
                          children: ui.back
                        }
                      ),
                      /* @__PURE__ */ o.jsx(
                        "button",
                        {
                          type: "submit",
                          className: "otp-login-button otp-login-button--primary",
                          disabled: n.loading || n.otp.length !== m,
                          children: n.loading ? ui.verifying : ui.verifyLogin
                        }
                      )
                    ] })
                  ]
                }
              )
            ] })
          ]
        }
      )
    }
  ) : /* @__PURE__ */ o.jsx("div", { className: "otp-login", children: /* @__PURE__ */ o.jsxs("div", { className: "otp-login-container", children: [
    /* @__PURE__ */ o.jsxs("div", { className: "otp-login-header", children: [
      /* @__PURE__ */ o.jsx("h1", { className: "otp-login-title", children: c }),
      /* @__PURE__ */ o.jsx("p", { className: "otp-login-subtitle", children: d })
    ] }),
    n.error && /* @__PURE__ */ o.jsx("div", { className: "otp-login-error", children: n.error }),
    n.step === "email" ? /* @__PURE__ */ o.jsxs(
      "form",
      {
        className: "otp-login-form",
        onSubmit: (i) => {
          i.preventDefault(), b();
        },
        children: [
          /* @__PURE__ */ o.jsxs("div", { className: "otp-login-field", children: [
            /* @__PURE__ */ o.jsx("label", { htmlFor: "otp-login-email", className: "otp-login-label", children: ui.emailLabel }),
            /* @__PURE__ */ o.jsx(
              "input",
              {
                type: "email",
                id: "otp-login-email",
                className: "otp-login-input",
                value: n.email,
                onChange: C,
                onKeyDown: (i) => j(i, b),
                disabled: n.loading,
                required: !0,
                autoComplete: "email",
                placeholder: ui.emailPlaceholder,
                autoFocus: !0
              }
            )
          ] }),
          /* @__PURE__ */ o.jsx(
            "button",
            {
              type: "submit",
              className: "otp-login-button otp-login-button--primary",
              disabled: n.loading || !n.email,
              children: n.loading ? ui.sending : ui.sendCode
            }
          ),
          /* @__PURE__ */ o.jsx("p", { className: "otp-login-learn-more", children: /* @__PURE__ */ o.jsx(
            "a",
            {
              href: g,
              target: "_blank",
              rel: "noopener noreferrer",
              className: "otp-login-learn-more__link",
              children: ui.learnMore
            }
          ) })
        ]
      }
    ) : /* @__PURE__ */ o.jsxs(
      "form",
      {
        className: "otp-login-form",
        onSubmit: (i) => {
          i.preventDefault(), N();
        },
        children: [
          /* @__PURE__ */ o.jsxs("div", { className: "otp-login-field", children: [
            /* @__PURE__ */ o.jsxs("label", { htmlFor: "otp-login-otp", className: "otp-login-label", children: [
              O,
              ui.otpCodeSuffix
            ] }),
            /* @__PURE__ */ o.jsx(
              "input",
              {
                type: "tel",
                id: "otp-login-otp",
                className: "otp-login-input otp-login-input--otp",
                value: n.otp,
                onChange: k,
                onKeyDown: (i) => j(i, N),
                disabled: n.loading,
                required: !0,
                maxLength: m,
                pattern: I,
                inputMode: "numeric",
                autoComplete: "one-time-code",
                placeholder: A,
                autoFocus: !0
              }
            ),
            /* @__PURE__ */ o.jsxs("p", { className: "otp-login-hint", children: [
              "Check your email (",
              n.email,
              ") for the code"
            ] }),
            n.countdown > 0 ? /* @__PURE__ */ o.jsxs("p", { className: "otp-login-countdown", children: [
              "Code expires in: ",
              E(n.countdown)
            ] }) : n.countdown === 0 && n.step === "otp" ? /* @__PURE__ */ o.jsx("p", { className: "otp-login-countdown otp-login-countdown--expired", children: ui.codeExpired }) : null
          ] }),
          /* @__PURE__ */ o.jsxs("div", { className: "otp-login-actions", children: [
            /* @__PURE__ */ o.jsx(
              "button",
              {
                type: "button",
                className: "otp-login-button otp-login-button--secondary",
                disabled: n.loading,
                onClick: T,
                children: ui.back
              }
            ),
            /* @__PURE__ */ o.jsx(
              "button",
              {
                type: "submit",
                className: "otp-login-button otp-login-button--primary",
                disabled: n.loading || n.otp.length !== m,
                children: n.loading ? ui.verifying : ui.verifyLogin
              }
            )
          ] })
        ]
      }
    )
  ] }) });
}
export {
  ne as OtpLogin
};
