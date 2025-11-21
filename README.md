# BookMyMeetingRoom

Application React pour gérer des salles de réunion et leurs réservations.  
Frontend en Vite + React + Material UI, backend simulé avec **json-server**, tests avec **Jest** .

###
# Stack technique
###

- **React** (via Vite)
- **React Router**
- **Material UI (MUI)** + MUI Date/Time Pickers
- **dayjs** pour la gestion des dates
- **json-server** pour simuler une API REST (`data/db.json`)
- **Jest** + **@testing-library/react** pour les tests
- **ESLint** + **Prettier** pour la qualité du code

###
# Pré-requis
###

- [Node.js](https://nodejs.org/) **v18+** (idéalement v20+)
- [npm](https://www.npmjs.com/) (fourni avec Node)

Vérifier les versions :

```bash
node -v
npm -v

###
# Installation
###
-Cloner le dépôt puis installer les dépendances :

git clone https://github.com/CecileLouisy/bookmymeetingroom.git
cd bookmymeetingroom

npm install

---

Backend mock : json-server

L’API est simulée avec json-server à partir du fichier data/db.json.

###
# Pour démarrer le serveur :
###

npm run server


Par défaut, le serveur tourne sur : http://localhost:3001

Endpoints classiques utilisés par l’app :

GET http://localhost:3001/salles

GET http://localhost:3001/reservations

éventuellement GET/POST/PUT/DELETE sur ces mêmes collections

Important : pour que l’application fonctionne correctement en mode dev, le serveur json-server doit être lancé en parallèle

###
# Démarrer le frontend Vite :
###

npm run dev

Ouvrir le navigateur sur l’URL affichée par Vite, par exemple :

http://localhost:5173

###
# Tests
###

Les tests sont écrits avec Jest 
Lancer Jest en mode watch 

npm test
