# Ma journée

Checklist quotidienne installable sur téléphone (PWA) : les séances du programme semi-marathon de 21 semaines s'affichent automatiquement chaque jour, avec Duolingo anglais, les révisions du soir et la routine soin.

**Ouvrir l'app :** https://nomalow.github.io/ma-journee/

## Fonctions

- **Aujourd'hui** : dossard du jour (semaine du programme, compte à rebours avant la course, étape en cours), tâches à cocher, anneau de progression, tâches perso par jour, relevé de douleur cheville après chaque course, alerte sur les jours oubliés. Glisser à gauche ou à droite pour changer de jour.
- **Programme** : les 21 semaines regroupées par étape, avec les séances cochées. Touche une séance pour ouvrir ce jour.
- **Progrès** : série de jours complets, séances faites, courbe de douleur, taux de séances par semaine, export et import des données.
- Thème clair ou sombre, fonctionne hors ligne, mise en page adaptée à tous les téléphones (320 px et plus).

## Installer sur le téléphone

- **iPhone (Safari)** : bouton Partager → « Sur l'écran d'accueil ».
- **Android (Chrome)** : menu ⋮ → « Installer l'application ».

## Données

Tout est enregistré dans le navigateur de l'appareil (`localStorage`), rien n'est envoyé ailleurs. Pour changer de téléphone : onglet Progrès → Exporter, puis Importer sur le nouvel appareil.

## Développement

Site statique sans dépendance ni build : `index.html`, `styles.css`, `app.js`, `sw.js`.
Lancer en local avec n'importe quel serveur statique, par exemple `npx serve .`.
Après une modification, changer `VERSION` dans `sw.js` pour que les téléphones récupèrent la nouvelle version.
