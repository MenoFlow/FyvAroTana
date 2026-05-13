import axios from 'axios';

// Utiliser l'IP de la machine de développement ou l'URL de production
// Pour le développement local avec Expo sur un vrai appareil, utilisez l'IP de votre machine.
const API_URL = 'http://10.73.129.20:3000/api'; // Ajusté selon l'IP dans backend/index.js

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getVentes = async () => {
  const response = await api.get('/ventes');
  return response.data;
};

export const addVente = async (data: { design: string; prix: number; quantite: number }) => {
  const response = await api.post('/ventes', data);
  return response.data;
};

export const updateVente = async (id: number, data: { design: string; prix: number; quantite: number }) => {
  const response = await api.put(`/ventes/${id}`, data);
  return response.data;
};

export const deleteVente = async (id: number) => {
  const response = await api.delete(`/ventes/${id}`);
  return response.data;
};
