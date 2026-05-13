// server-export.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const venteRoutes = require('./routes/ventes');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/ventes', venteRoutes);
app.get('/', (req, res) => res.send('API Gestion de Vente FyvAroTana est en ligne !'));

module.exports = app; // ici on exporte l'app
