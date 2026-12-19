# Déployer sur GitHub puis Vercel

## A. Envoyer le projet sur GitHub
1. Décompressez `PROJECT_ECLIPSE.zip` (clic droit → Extraire tout). Vous obtenez un dossier PROJECT_ECLIPSE contenant index.html, scripts, docs, README.md.
2. Ouvrez https://github.com et connectez-vous.
3. En haut à droite, cliquez sur le « + » puis « New repository ».
4. Dans « Repository name », tapez : project-eclipse. Laissez « Public » (ou Private), ne cochez rien d’autre.
5. Cliquez sur le bouton vert « Create repository ».
6. Sur la page suivante, cliquez sur le lien « uploading an existing file ».
7. Ouvrez le dossier PROJECT_ECLIPSE sur votre ordinateur, sélectionnez TOUT son contenu (Ctrl+A : index.html, README.md, scripts, docs) et glissez-le dans la zone de GitHub. Attendez que les fichiers apparaissent, dossiers compris.
8. En bas, cliquez sur « Commit changes ». Vous voyez maintenant vos fichiers dans le dépôt.
   Vérification : index.html doit être à la racine du dépôt, pas dans un sous-dossier.

## B. Déployer sur Vercel
1. Ouvrez https://vercel.com et cliquez sur « Sign Up » → « Continue with GitHub ». Autorisez.
2. Sur le tableau de bord, cliquez sur « Add New… » → « Project ».
3. Dans la liste « Import Git Repository », repérez project-eclipse et cliquez sur « Import ». Si elle n’apparaît pas : « Adjust GitHub App Permissions » et autorisez le dépôt.
4. Sur la page de configuration, laissez « Framework Preset » sur « Other ». Ne touchez pas à Build Command ni Output Directory (vides).
5. Cliquez sur « Deploy » et attendez environ 30 secondes.
6. Quand des confettis apparaissent, cliquez sur l’image d’aperçu ou « Visit » : le monde s’ouvre sur une adresse du type project-eclipse.vercel.app.

## C. Mettre à jour
Chaque fichier modifié sur GitHub (« Add file » → « Upload files », puis « Commit changes ») redéploie automatiquement le site.
