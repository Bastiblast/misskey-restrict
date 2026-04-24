# MISSKEY — DOCUMENTATION TECHNIQUE (CONFIG + DEV + HARDENING)

---

# 0. OBJECTIF DU PROJET

INSTANCE MISSKEY CUSTOM
MODE : RÉSEAU PRIVÉ À CONSENTEMENT MUTUEL

BUT

* Contrôle total de la visibilité
* Aucun contenu public
* Accès uniquement après relation validée
* Zéro fuite (UI / API / cache / federation)

---

# 1. ARCHITECTURE (OBLIGATOIRE À COMPRENDRE)

STACK

* Node.js (runtime backend)
* PostgreSQL (DB principale)
* Redis (cache / queue / pub-sub)
* Vue.js (frontend)
* Vite (build frontend)
* pnpm (monorepo manager)

STRUCTURE

* packages/backend → logique serveur + API
* packages/frontend → UI client
* packages/misskey-js → client API
* .config → configuration YAML

PRINCIPE

* Backend = source de vérité
* Frontend = affichage uniquement
* Plugins = extension client (pas sécurité)

⚠️ IMPORTANT
→ Toute règle de sécurité DOIT être backend
→ Frontend = contournable

---

# 2. CONFIGURATION (OBLIGATOIRE)

FICHIER CENTRAL
.config/default.yml

CHAMPS CRITIQUES

* url → DOIT être correct (sinon federation cassée)
* db → PostgreSQL fonctionnel
* redis → obligatoire pour performance
* secret → sécurité instance

EXEMPLE MINIMAL
url: https://instance.local
port: 3000

db:
host: localhost
port: 5432

redis:
host: localhost
port: 6379

---

OBLIGATOIRE

* HTTPS (reverse proxy)
* Node version compatible
* DB indexée correctement
* backups PostgreSQL

RECOMMANDÉ

* Redis séparé
* stockage médias externe (S3 / compatible)
* Meilisearch (si recherche activée)

---

# 3. MODÈLE DE VISIBILITÉ (SPÉCIFICATION PROJET)

MODE : PRIVÉ STRICT

RÈGLES (À IMPLÉMENTER BACKEND)

PROFILS

* visibles (nom, avatar, bio)
* aucune activité visible

CONTENU

* invisible par défaut
* visible uniquement si relation MUTUELLE validée

RELATION

* follow → demande
* acceptation obligatoire
* sinon : accès refusé

TIMELINES

* désactiver global / local / federated
* aucune exploration

INTERACTIONS

* invisibles hors relation
* réponses cachées
* réactions cachées

MÉDIAS

* accès authentifié obligatoire
* URL direct = refus

RECHERCHE

* profils uniquement
* aucun contenu indexé

FÉDÉRATION

* désactivée OU whitelist stricte

API

* filtrage strict par relation
* aucun bypass possible

---

# 4. CE QUI EST OBLIGATOIRE (SÉCURITÉ)

À FAIRE ABSOLUMENT

BACKEND

* filtrer toutes les routes API (notes, users, media)
* vérifier relation AVANT retour de contenu
* bloquer accès direct fichiers

DB

* ne jamais exposer contenu sans check relation

MEDIA

* servir via endpoint sécurisé (pas URL directe)

CACHE

* invalider correctement
* ne jamais cacher contenu privé publiquement

FÉDÉRATION

* désactiver OU filtrer ActivityPub

FRONTEND

* masquer UI MAIS NE PAS COMPTER DESSUS

---

# 5. CE QUI EST POSSIBLE

PLUGIN

* modifier UI
* ajouter boutons
* automatiser actions
* appeler API

BACKEND

* modifier règles de visibilité
* ajouter endpoints
* custom auth

FRONTEND

* redesign complet
* supprimer fonctionnalités
* ajouter UX spécifique

INFRA

* scaling horizontal
* CDN médias
* clustering Redis

---

# 6. CE QUI EST IMPOSSIBLE (OU À NE PAS FAIRE)

IMPOSSIBLE

* sécuriser uniquement avec plugins
* empêcher scraping côté client
* faire confiance au frontend

DANGEREUX

* laisser URL média publique
* exposer API sans auth stricte
* activer federation sans filtre

LIMITES MISSKEY

* conçu pour Fediverse (public par défaut)
  → nécessite override profond pour mode privé

---

# 7. DÉVELOPPEMENT PLUGINS (AIscript)

UTILISATION

* extension client uniquement

CAPACITÉS

* injecter UI
* intercepter actions utilisateur
* modifier contenu avant envoi
* appeler API

LIMITES

* aucune sécurité réelle
* pas accès backend direct
* contournable

EXEMPLE
Plugin:register_post_form_action
Plugin:register_note_action

---

# 8. MODIFICATIONS BACKEND (CRITIQUE)

POINTS À PATCHER

* notes timeline resolver
* endpoints /api/notes/*
* endpoints /api/users/*
* media proxy
* search engine
* notifications

LOGIQUE
if (!relation_validée) → return 403

---

# 9. MEDIA HARDENING

OBLIGATOIRE

* signer les URLs
* vérifier auth à chaque requête
* désactiver accès direct storage
* proxy backend obligatoire

---

# 10. FÉDÉRATION (CHOIX STRATÉGIQUE)

OPTION 1

* totalement désactivée

OPTION 2

* whitelist instances

OBLIGATOIRE

* filtrer contenu entrant
* empêcher exposition externe

---

# 11. PERFORMANCE

IMPORTANT

* Redis → queue + cache
* DB → index sur relations
* éviter N+1 queries
* limiter payload API

---

# 12. TESTS (OBLIGATOIRE)

TESTER

* accès sans relation
* accès API direct
* accès URL média
* accès via autre compte
* contournement frontend

OBJECTIF
→ zéro fuite

---

# 13. LOGGING

À AJOUTER

* accès refusés
* tentatives API
* accès médias

---

# 14. UX (SPÉCIFIQUE PROJET)

À IMPLÉMENTER

* message : "contenu privé"
* bouton "demander accès"
* aucune timeline publique
* UI minimaliste

---

# 15. ROADMAP DEV

1. setup instance locale
2. désactiver timelines
3. implémenter filtre backend
4. sécuriser médias
5. désactiver federation
6. tester bypass
7. ajouter UX
8. optimiser perf

---

# 16. PRINCIPE FINAL

RÈGLE ABSOLUE

→ SI BACKEND NE VALIDE PAS → RIEN N’EST VISIBLE

---

# 17. RÉSULTAT ATTENDU

* aucun contenu public
* aucune fuite API
* aucune fuite média
* accès uniquement après consentement
* système hermétique

---

FIN

