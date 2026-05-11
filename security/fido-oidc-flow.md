# FIDO/OIDC flow

1. Browser obtains OIDC session.
2. Frontend requests WebAuthn assertion for high-trust actions.
3. Backend verifies assertion and maps account to pseudonymous `subject_id`.
4. Backend emits detached-signature reference in provenance event.
5. Promotion engine checks policy and ACL before surfacing content.
