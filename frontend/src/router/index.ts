import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import HomeView from '@/views/public/HomeView.vue';

/**
 * Déclaration typée des routes de l'application.
 * À l'Étape 4, nous ajouterons ici les 4 layouts (Public, Candidat, Recruteur, Admin)
 * et les gardes de sécurité par rôle.
 */
const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
