# Firebase Deployment Notes

This backend is an Express API that uses MySQL. Firebase Hosting alone serves static files, so deploy the API using Firebase Functions or another Node-capable target, then point the frontend to that API URL.

## Before Deployment

1. Create a production MySQL database.
2. Set production environment variables:

```text
DB_HOST=
DB_PORT=3306
DB_USER=
DB_PASSWORD=
DB_NAME=xm_bakeries
JWT_SECRET=
PORT=5000
```

3. Run the schema on the production database:

```bash
npm run db:create
```

## Firebase Functions Direction

If the project is moved into Firebase Functions, export the Express app from a Functions entry file:

```js
const functions = require('firebase-functions');
const app = require('./src/app');

exports.api = functions.https.onRequest(app);
```

Then configure Firebase Hosting rewrites to send API traffic to the function:

```json
{
  "hosting": {
    "rewrites": [
      {
        "source": "/api/**",
        "function": "api"
      },
      {
        "source": "/api-docs/**",
        "function": "api"
      }
    ]
  }
}
```

Install and configure Firebase tooling only when you are ready to deploy:

```bash
npm install firebase-functions
npm install --save-dev firebase-tools
npx firebase login
npx firebase init functions hosting
npx firebase deploy
```
