# Security Workflow

1. utilisateur arrive via OIDC ou identité locale
2. challenge WebAuthn / FIDO côté application
3. mapping vers un `subject_id` pseudonyme
4. lecture des politiques de promotion et des ACL POSIX
5. action signée ou référencée par assertion
6. événement de provenance chaîné et hashé
7. si promotion: double validation mentor/peer + contrôle système
8. si révocation: append-only event + retrait de surface UI

## Hypothèses
- authenticators matériels gérés par un IdP ou une couche WebAuthn dédiée
- certificats TLS et SSO fournis à part
- stockage append-only ou WORM recommandé pour journaux critiques
