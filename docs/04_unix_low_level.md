# Intégration Unix bas niveau

## Utilisateurs système
- `provapi`: API de provenance
- `promote`: moteur de promotion
- `graphsvc`: service de graphe
- `ingest`: ingestion/compilation

## Permissions
- dossiers runtime sous `/srv/axiomohist`
- groupes dédiés par service
- ACL POSIX sur `data/`, `logs/`, `promotions/`, `profiles/`
- montages CephFS ou RBD selon besoin lecture/écriture

## systemd
- unités durcies: `ProtectSystem=strict`, `NoNewPrivileges=yes`, `PrivateTmp=yes`
- `ReadWritePaths=` minimaux
- exécution de conteneurs rootless ou UID/GID fixes
