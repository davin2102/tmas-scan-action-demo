'use strict';

const express = require('express');
const _ = require('lodash');

const app = express();
const port = Number(process.env.PORT) || 3000;

app.get('/', (req, res) => {
  const info = _.pick(
    {
      service: 'tmas-scan-action-demo',
      lodash: _.VERSION,
      node: process.version,
    },
    ['service', 'lodash', 'node'],
  );

  res.json(info);
});

app.listen(port, () => {
  console.log(`Demo app listening on http://localhost:${port}`);
});
