# FOLIO — Mon studio financier

Starter de l'application personnelle FOLIO.

## Lancer l'aperçu
- Installer Node.js 20+
- Dans ce dossier : `npm install` puis `npm run dev`

## Configurer Supabase
1. Créer un projet sur https://supabase.com.
2. Copier `.env.example` vers `.env.local`.
3. Renseigner l'URL du projet et la clé publishable/anon.
4. Exécuter `supabase/schema.sql` dans le SQL Editor.
5. Créer un bucket Storage privé nommé `folio-invoices`.

Ne jamais exposer la clé `service_role` dans le navigateur.

## État de cette livraison
- Interface FOLIO rose et responsive : incluse.
- Données visibles : exemples fictifs.
- Structure client Supabase : préparée.
- Schéma SQL et règles RLS : fournis.
- Authentification, enregistrement réel, upload PDF, OCR, rappels et synchronisation : prochaines étapes, pas encore activés.

## Architecture cible
Supabase Auth pour le compte personnel, Postgres avec Row Level Security pour les données, bucket privé pour les PDF, traitement OCR côté serveur avec écran de vérification avant enregistrement, notifications in-app puis e-mail.
