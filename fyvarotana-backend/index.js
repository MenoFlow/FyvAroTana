const express = require('express');
const cors = require('cors');
require('dotenv').config();

const venteRoutes = require('./routes/ventes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/ventes', venteRoutes);

// Route de test
app.get('/', (req, res) => {
  res.send('API Gestion de Vente FyvAroTana est en ligne !');
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Serveur démarré sur http://192.168.88.209:${PORT}`);
});
