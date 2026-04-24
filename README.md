<div align="center">

<a href="#">
	<img src="./assets/title_float.svg" alt="Misskey Restrict" style="border-radius:50%" width="280"/>
</a>

<h1>🛡️ Misskey Restrict</h1>

<p><strong>Le réseau social privé et sécurisé pour votre famille et vos amis.</strong></p>

<p>
  <a href="#features">Features</a> •
  <a href="#pourquoi">Pourquoi ?</a> •
  <a href="#installation">Installation</a> •
  <a href="#securite">Sécurité</a>
</p>

[![License: AGPL-3.0](https://img.shields.io/badge/License-AGPL%203.0-blue.svg?style=flat-square)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.15.0-brightgreen.svg?style=flat-square&logo=node.js)](.node-version)
[![pnpm](https://img.shields.io/badge/pnpm-10.33.0-orange.svg?style=flat-square&logo=pnpm)](package.json)

</div>

---

## 🏠 Un Espace Sûr pour Vos Proches

**Misskey Restrict** est une version de [Misskey](https://misskey-hub.net/) conçue pour les familles, les groupes d'amis et les communautés qui veulent **un espace de communication privé, contrôlé et sécurisé** — loin des regards indiscrets des réseaux publics.

> *"En tant que parent, je voulais un endroit où mes enfants pouvaient partager avec leurs amis sans être exposés au grand jour d'Internet. Misskey Restrict répond exactement à ce besoin."*

---

## 🔒 Features de Confidentialité Avancées

### 🚫 Mode Restrict — Le Bouclier de Confidentialité

Quand le **Mode Restrict** est activé, **aucun contenu n'est visible** sauf si vous et l'autre personne vous suivez mutuellement. Point final.

- ❌ Pas de profils publics  
- ❌ Pas de publications visibles par des inconnus  
- ❌ Pas de fuites de données via les moteurs de recherche  
- ✅ Uniquement vos amis approuvés voient ce que vous partagez  

### 🤫 Follows Silencieux

Activez **Silent Follows** pour que les notifications de suivi soient complètement masquées. Les abonnements se font discrètement, sans alertes inutiles qui peuvent déranger ou exposer des activités.

### 📱 Invitations par QR Code

Partagez des accès facilement et en toute sécurité avec des **codes d'invitation uniques** générés sous forme de QR codes. Scannez, cliquez, inscrivez-vous — simple et contrôlé.

```
┌─────────────────────────────┐
│  ┌───┬───┬───┬───┬───┐     │
│  │ ■ │ ■ │ ■ │ □ │ ■ │     │
│  ├───┼───┼───┼───┼───┤     │
│  │ □ │ ■ │ □ │ ■ │ □ │     │
│  ├───┼───┼───┼───┼───┤     │
│  │ ■ │ □ │ ■ │ □ │ ■ │     │
│  ├───┼───┼───┼───┼───┤     │
│  │ □ │ ■ │ □ │ ■ │ □ │     │
│  ├───┼───┼───┼───┼───┤     │
│  │ ■ │ □ │ ■ │ □ │ ■ │     │
│  └───┴───┴───┴───┴───┘     │
│    Invite : X7K9-M2P4       │
└─────────────────────────────┘
```

### 🎛️ Contrôle Parental Complet

L'interface d'administration permet aux parents et administrateurs de :

- Activer/désactiver le **Mode Restrict**
- Gérer les **invitations** (créer, supprimer, suivre)
- Activer les **Follows Silencieux**
- Désactiver complètement la **fédération** (mode île)
- Contrôler qui peut s'inscrire (invitation uniquement)

---

## 👨‍👩‍👧‍👦 Pourquoi Choisir Misskey Restrict ?

| 🌐 Réseaux Publics | 🛡️ Misskey Restrict |
|---|---|
| Tout le monde peut voir vos posts | Seuls vos amis mutuels voient vos contenus |
| Notifications constantes de followers | Follows silencieux, zéro notification |
| Inscription ouverte à tous | Inscription sur invitation uniquement |
| Données indexées par Google | Zéro indexation, zéro fuite |
| Fédération mondiale | Mode île possible (aucune connexion externe) |

---

## 🚀 Installation Rapide

### Avec Docker Compose

```bash
git clone https://github.com/Bastiblast/misskey-restrict.git
cd misskey-restrict
cp .config/docker_example.yml .config/default.yml
# Éditez .config/default.yml avec vos paramètres
docker compose up -d
```

### Avec Kubernetes

```bash
kubectl apply -k k8s/base/
kubectl get pods -n misskey
```

### Configuration Essentielle

Dans `.config/default.yml`, activez les features de sécurité :

```yaml
# Mode réseau privé strict
enableRestrictMode: true

# Follows sans notification
silentFollows: true

# Inscription sur invitation uniquement
disableRegistration: true

# Mode île (aucune fédération)
federation: 'none'
```

---

## 🏗 Architecture

```
┌─────────────────────────────────────┐
│         Vos Appareils               │
│   (Téléphone, Tablette, PC)         │
└─────────────┬───────────────────────┘
              │ HTTPS
┌─────────────▼───────────────────────┐
│      Misskey Restrict               │
│  ┌────────────┐  ┌────────────┐    │
│  │  Frontend  │  │  Backend   │    │
│  │  (Vue.js)  │  │  (NestJS)  │    │
│  └────────────┘  └────────────┘    │
│         │              │            │
│  ┌──────┴──────┐  ┌────┴────┐      │
│  │  PostgreSQL │  │  Redis  │      │
│  │   (Données) │  │ (Cache) │      │
│  └─────────────┘  └─────────┘      │
└─────────────────────────────────────┘
```

---

## 🛠 Commandes de Développement

```bash
# Build complet
pnpm build

# Build backend (rolldown → packages/backend/built/boot/)
pnpm --filter backend build

# Build frontend (vite)
pnpm --filter frontend build

# Démarrer en mode développement
pnpm dev

# Tests
pnpm --filter backend jest
pnpm --filter backend jest:e2e

# Migration base de données
pnpm migrate
```

---

## 📜 Licence

[AGPL-3.0](LICENSE) — Logiciel libre, pour toujours.

---

<div align="center">

**Fabriqué avec ❤️ pour protéger nos proches.**

</div>
