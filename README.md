# 🏥 Système de Rendez-vous Médical

Application web moderne pour la gestion des rendez-vous médicaux avec authentification sécurisée et interface intuitive.

## ✨ Fonctionnalités

### Pour les Patients
- ✅ Inscription et connexion sécurisées
- 📅 Prise de rendez-vous en ligne
- 👨‍⚕️ Sélection du médecin
- 📱 Gestion de profil avec photo
- 🔔 Suivi des rendez-vous (en attente, confirmé, terminé)
- ❌ Annulation de rendez-vous

### Pour les Médecins
- 📋 Vue d'ensemble des rendez-vous
- ✅ Confirmation/refus des demandes
- ✔️ Marquer les rendez-vous comme terminés
- 👤 Gestion de profil professionnel

### Sécurité
- 🔐 Authentification via Supabase Auth
- 🛡️ Row Level Security (RLS)
- 📸 Upload sécurisé des photos
- 🔑 Protection des données personnelles

## 🚀 Installation Rapide

### Prérequis
- Node.js 18+ installé
- Compte Supabase (gratuit)
- VS Code recommandé

### Étapes d'installation

1️⃣ **Cloner et installer**
\`\`\`bash
git clone <votre-repo>
cd rendez-vous-medical
npm install
\`\`\`

2️⃣ **Configurer Supabase**
- Créez un compte sur https://supabase.com
- Créez un nouveau projet
- Exécutez le script SQL fourni dans le guide
- Créez le bucket "avatars" dans Storage

3️⃣ **Configurer les variables d'environnement**
Créez un fichier `.env` à la racine :
\`\`\`
VITE_SUPABASE_URL=https://votre-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=votre-anon-key
\`\`\`

4️⃣ **Lancer en développement**
\`\`\`bash
npm run dev
\`\`\`
Ouvrez http://localhost:5173

## 📦 Structure du Projet

\`\`\`
rendez-vous-medical/
│
├── public/
│   └── index.html              # Page HTML principale
│
├── src/
│   ├── config/
│   │   └── supabase.js         # Configuration Supabase
│   │
│   ├── services/
│   │   ├── authService.js      # Service d'authentification
│   │   ├── profileService.js   # Service de profil
│   │   └── appointmentService.js # Service de rendez-vous
│   │
│   ├── components/
│   │   ├── Auth.js             # Composant d'authentification
│   │   ├── Dashboard.js        # Tableau de bord
│   │   ├── Profile.js          # Gestion de profil
│   │   └── Appointments.js     # Gestion des RDV
│   │
│   ├── styles/
│   │   └── main.css            # Styles globaux
│   │
│   └── app.js                  # Point d'entrée de l'application
│
├── .env                        # Variables d'environnement
├── .gitignore                  # Fichiers à ignorer
├── package.json                # Dépendances
├── vite.config.js              # Configuration Vite
└── README.md                   # Ce fichier
\`\`\`

## 🗄️ Base de Données

### Tables principales

**profiles**
- Informations utilisateur étendues
- Lien avec auth.users
- Photo de profil

**appointments**
- Rendez-vous entre patients et médecins
- Statuts : en_attente, confirmé, annulé, terminé
- Relations avec les profils

### Sécurité RLS
Toutes les tables sont protégées par Row Level Security :
- Les utilisateurs ne voient que leurs propres données
- Les médecins visibles par tous les utilisateurs authentifiés
- Actions restreintes selon le rôle

## 🌐 Déploiement

### Option 1 : Netlify (Recommandé)
\`\`\`bash
npm run build
netlify deploy --prod
\`\`\`

### Option 2 : Vercel
\`\`\`bash
npm run build
vercel
\`\`\`

### Option 3 : GitHub Pages
Utilisez GitHub Actions (voir workflow dans le guide)

⚠️ **Important** : N'oubliez pas de configurer les variables d'environnement sur votre plateforme de déploiement !

## 🔧 Scripts Disponibles

\`\`\`bash
npm run dev      # Lancer le serveur de développement
npm run build    # Construire pour la production
npm run preview  # Prévisualiser la build de production
\`\`\`

## 🐛 Résolution des Problèmes

### Erreur de connexion Supabase
✅ Vérifiez que `.env` contient les bonnes URL et clés
✅ Vérifiez que les variables commencent par `VITE_`

### Erreur 403 sur les requêtes
✅ Vérifiez les policies RLS dans Supabase
✅ Assurez-vous que l'utilisateur est authentifié

### Photos ne s'affichent pas
✅ Vérifiez que le bucket "avatars" existe
✅ Vérifiez les policies du Storage
✅ Vérifiez que le bucket est public

### Build échoue
\`\`\`bash
rm -rf node_modules package-lock.json
npm install
npm run build
\`\`\`

## 📚 Technologies Utilisées

- **Frontend** : Vanilla JavaScript (ES6+)
- **Build Tool** : Vite
- **Backend** : Supabase (PostgreSQL)
- **Authentification** : Supabase Auth
- **Storage** : Supabase Storage
- **Styling** : CSS3 avec variables personnalisées

## 🎨 Personnalisation

### Modifier les couleurs
Éditez les variables CSS dans `src/styles/main.css` :
\`\`\`css
:root {
  --primary-color: #3b82f6;
  --secondary-color: #64748b;
  /* ... autres variables */
}
\`\`\`

### Ajouter des rôles
1. Modifiez la table `profiles` dans Supabase
2. Ajoutez le rôle dans les CHECKs
3. Mettez à jour le formulaire d'inscription

## 📄 Licence

MIT License - Libre d'utilisation

## 👥 Contribution

Les contributions sont les bienvenues ! 
1. Fork le projet
2. Créez votre branche (`git checkout -b feature/nouvelle-fonctionnalite`)
3. Commit vos changements (`git commit -m 'Ajout nouvelle fonctionnalité'`)
4. Push vers la branche (`git push origin feature/nouvelle-fonctionnalite`)
5. Ouvrez une Pull Request

## 📞 Support

Pour toute question :
- 📧 Email : support@example.com
- 🐛 Issues : GitHub Issues
- 📖 Documentation : https://supabase.com/docs

## ✅ Checklist Post-Installation

- [ ] Compte Supabase créé
- [ ] Base de données configurée
- [ ] Storage bucket créé
- [ ] Variables d'environnement configurées
- [ ] Test local réussi (npm run dev)
- [ ] Inscription d'un compte test réussie
- [ ] Upload de photo fonctionnel
- [ ] Création de RDV fonctionnelle
- [ ] Build de production réussi (npm run build)
- [ ] Déploiement en ligne réussi

## 🎯 Roadmap

- [ ] Notifications par email
- [ ] Système de rappels
- [ ] Historique médical
- [ ] Vidéo consultation
- [ ] Paiement en ligne
- [ ] Application mobile
- [ ] Multi-langue

---

Développé avec ❤️ pour simplifier la prise de rendez-vous médicaux