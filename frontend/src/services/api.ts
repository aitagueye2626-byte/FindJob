import axios from 'axios';

/**
 * Instance Axios centralisée pour toutes les requêtes vers le Backend FindJob.
 * À l'Étape 4, nous ajouterons ici un intercepteur qui attachera automatiquement
 * le jeton JWT de l'utilisateur connecté.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
