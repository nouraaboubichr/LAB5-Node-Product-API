# LAB 5 – API REST Node.js / Express

API de gestion des produits avec architecture Controller → Service → Repository,
validation Express Validator et documentation Swagger OpenAPI. Les données sont
stockées en mémoire et réinitialisées au redémarrage.

## Lancement

Prérequis : Node.js 20 ou plus récent et npm.

```bash
npm install
npm run dev
```

Le fichier .env est facultatif. Copier .env.example vers .env pour configurer le port.

- http://localhost:3000/api/products : liste des produits
- http://localhost:3000/api-docs : interface Swagger UI
- http://localhost:3000/api-docs.json : spécification OpenAPI

```bash
npm run swagger
npm test
```

## Endpoints

| Méthode | URL | Statut succès |
|---|---|---|
| GET | /api/products | 200 |
| GET | /api/products/:id | 200 |
| POST | /api/products | 201 |
| PUT | /api/products/:id | 200 |
| PATCH | /api/products/:id | 200 |
| DELETE | /api/products/:id | 204 |

Exemple POST : `{"name":"Écran Samsung","price":2500,"stock":20}`.
Exemple PATCH : `{"stock":8}`.
Les corps invalides et identifiants invalides renvoient 400 ; un produit ou une
route inexistante renvoie 404.

## Tests

Le fichier test/api.test.js démarre un serveur isolé sur un port disponible et
vérifie CRUD, validation, erreurs, non-réutilisation des identifiants et Swagger.
La collection Postman incluse peut également être importée et exécutée via Runner.
<img width="661" height="326" alt="image" src="https://github.com/user-attachments/assets/f3b0e5a8-416a-4168-a87f-13ed836cad71" />

