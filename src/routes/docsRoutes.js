const express = require('express');
const swaggerUi = require('swagger-ui-express');

const openApiDocument = require('../docs/openapi');

const router = express.Router();

router.get('/openapi.json', (req, res) => {
  res
    .type('json')
    .send(`${JSON.stringify(openApiDocument, null, 2)}\n`);
});

router.use(
  '/',
  swaggerUi.serve,
  swaggerUi.setup(openApiDocument, {
    explorer: true,
    customSiteTitle: 'XM Bakeries API Documentation',
    swaggerOptions: {
      persistAuthorization: true
    }
  })
);

module.exports = router;
