@AGENTS.md

<!-- deploiement:auto -->
## Déploiement — à lire avant de mettre en ligne (mis à jour le 01/12/2026)

- **Hébergeur : Vercel**, relié au dépôt GitHub `KushiTdm/neuraweb-demo` (branche `main`).
- URL : https://demo.neuraweb.fr (projet Vercel distinct de neuraweb.fr)
- **Déployer = commit + `git push` sur `main`** : Vercel rebuild tout seul. Pas de déploiement par CLI.
- Sécurité des dépendances : `CHECK_ONLY=1 ONLY='<dossier>' ./fix-vulnerabilites.sh` depuis `Projets Dev/` (seuils dans `scripts/security-floors.cjs`, failles de la veille Supabase).
