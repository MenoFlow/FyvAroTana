const express = require('express');
const router = express.Router();
const pool = require('../db');

// Récupérer toutes les ventes
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM vente');
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération' });
  }
});

// Ajouter une vente
router.post('/', async (req, res) => {
  const { design, prix, quantite } = req.body;
  if (!design || prix === undefined || quantite === undefined) {
    return res.status(400).json({ error: 'Les champs design, prix et quantite sont requis' });
  }
  
  try {
    const [result] = await pool.query(
      'INSERT INTO vente (design, prix, quantite) VALUES (?, ?, ?)',
      [design, prix, quantite]
    );
    res.status(201).json({ 
      numProduit: result.insertId, 
      design, 
      prix,
      quantite
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la création de la vente' });
  }
});

// Modifier une vente
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { design, prix, quantite } = req.body;
  
  try {
    const [result] = await pool.query(
      'UPDATE vente SET design = ?, prix = ?, quantite = ? WHERE numProduit = ?',
      [design, prix, quantite, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Vente non trouvée' });
    }
    
    res.json({ message: 'Vente mise à jour', numProduit: parseInt(id), design, prix, quantite });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour' });
  }
});

// Supprimer une vente
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  
  try {
    const [result] = await pool.query(
      'DELETE FROM vente WHERE numProduit = ?',
      [id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Vente non trouvée' });
    }
    
    res.json({ message: 'Vente supprimée avec succès' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la suppression' });
  }
});

module.exports = router;
