# AXIOMOHIST Infosystème Bundle

Bundle projet générée à partir du manifeste AXIOMOHIST.

## But
Créer une base réelle pour un infosystème éducatif/knowledge-engine avec:
- UI/UX visible et auditables
- compilation markdown + hypergraph
- provenance forte et promotion contextualisée
- intégration Unix bas niveau: systemd, Docker, Ceph, LXD, POSIX ACL
- profils utilisateurs pseudonymes et traçabilité FIDO-centrée

## Structure
- `docs/` : cadrage, PRD, architecture, sécurité
- `directives/` : manifestes YAML issus du formalisme AXIOMOHIST
- `schemas/` : JSON Schema pour graph, profils, provenance, politique de promotion
- `data/` : graphes et exemples d'événements
- `ui/` : interface HTML/CSS/JS avec vues SVG, Canvas, WebGL
- `infra/` : systemd, Docker, Ceph, LXD, POSIX
- `bin/` : scripts de bootstrap et de génération
- `modules/` : modules Python d'appui
- `security/` : politiques de sécurité et flux de confiance

## Exécution
### UI locale
```bash
cd ui
python3 -m http.server 8080
# puis ouvrir http://localhost:8080
```

### Générer un profil pseudonyme et son hash
```bash
python3 bin/hash_profile.py data/user_profiles.sample.json
```

### Bootstrap local de l'arborescence runtime
```bash
sudo bash bin/bootstrap_runtime.sh
```

## Notes de sûreté
- La partie FIDO/WebAuthn est préparée comme modèle d'intégration et journalisation; elle n'effectue pas à elle seule l'enrôlement réel d'authenticators.
- Le module `sqd_probability.py` est une **simulation probabiliste** pour états/scores superposés et non une implémentation quantique réelle.
- Aucun secret réel, certificat privé ou token de production n'est inclus.
