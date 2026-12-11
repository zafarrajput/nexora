# NEXORA Enterprise Security Charter

1. **Zero-Friction User Access, Owner-Only Mandatory 2FA:** Regular users never face forced 2FA or manual admin install gates; optional Gmail 2FA remains self-serve. Owner 2FA protects the main dashboard and administrative actions.
2. **Transport & Browser Hardening:** HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, strict `Referrer-Policy`, and `Permissions-Policy`.
3. **Edge Rate Limiting & Probe Blocking:** Automated throttling against brute-force/DDoS bursts (`429`) and instant blocking of XSS/SQLi/path-traversal signatures (`403`).
4. **Data Isolation (Supabase RLS):** Every user record, studio job, and token is strictly isolated per authenticated user ID (`auth.uid()`).
5. **Hardware-Bound Local Execution:** Local PC folder processing runs only on bound hardware tokens with 0% facial identity or skin-tone alteration.
