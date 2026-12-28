import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import PublicLayout from '@/layouts/PublicLayout.vue';
import CandidateLayout from '@/layouts/CandidateLayout.vue';
import RecruiterLayout from '@/layouts/RecruiterLayout.vue';
import AdminLayout from '@/layouts/AdminLayout.vue';

import HomeView from '@/views/public/HomeView.vue';
import JobsListView from '@/views/public/JobsListView.vue';
import JobDetailView from '@/views/public/JobDetailView.vue';
import CompaniesListView from '@/views/public/CompaniesListView.vue';
import CompanyDetailView from '@/views/public/CompanyDetailView.vue';
import LoginView from '@/views/auth/LoginView.vue';
import RegisterCandidateView from '@/views/auth/RegisterCandidateView.vue';
import RegisterRecruiterView from '@/views/auth/RegisterRecruiterView.vue';
import ForgotPasswordView from '@/views/auth/ForgotPasswordView.vue';
import ResetPasswordView from '@/views/auth/ResetPasswordView.vue';
import SectionPlaceholder from '@/components/common/SectionPlaceholder.vue';

import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';
import type { UserRole } from '@/types/user';

// Typage des métadonnées de sécurité associées à chaque route
declare module 'vue-router' {
  interface RouteMeta {
    title?: string;
    requiresAuth?: boolean;
    guestOnly?: boolean;
    roles?: UserRole[];
  }
}

const routes: RouteRecordRaw[] = [
  // 1. PARTIE PUBLIQUE & AUTHENTIFICATION
  {
    path: '/',
    component: PublicLayout,
    children: [
      {
        path: '',
        name: 'home',
        component: HomeView,
        meta: { title: 'Accueil' },
      },
      {
        path: 'offres',
        name: 'public-jobs',
        component: JobsListView,
        meta: { title: "Offres d'emploi" },
      },
      {
        path: 'offres/:id',
        name: 'public-job-detail',
        component: JobDetailView,
        meta: { title: "Détail de l'offre" },
      },
      {
        path: 'entreprises',
        name: 'public-companies',
        component: CompaniesListView,
        meta: { title: 'Entreprises' },
      },
      {
        path: 'entreprises/:id',
        name: 'public-company-detail',
        component: CompanyDetailView,
        meta: { title: 'Profil Entreprise' },
      },
      {
        path: 'connexion',
        name: 'login',
        component: LoginView,
        meta: { title: 'Connexion', guestOnly: true },
      },
      {
        path: 'inscription/candidat',
        name: 'register-candidate',
        component: RegisterCandidateView,
        meta: { title: 'Inscription Candidat', guestOnly: true },
      },
      {
        path: 'inscription/recruteur',
        name: 'register-recruiter',
        component: RegisterRecruiterView,
        meta: { title: 'Inscription Recruteur', guestOnly: true },
      },
      {
        path: 'mot-de-passe-oublie',
        name: 'forgot-password',
        component: ForgotPasswordView,
        meta: { title: 'Mot de passe oublié', guestOnly: true },
      },
      {
        path: 'reinitialiser-mot-de-passe',
        name: 'reset-password',
        component: ResetPasswordView,
        meta: { title: 'Nouveau mot de passe', guestOnly: true },
      },
    ],
  },

  // 2. ESPACE CANDIDAT (protégé : rôle CANDIDATE uniquement)
  {
    path: '/candidat',
    component: CandidateLayout,
    meta: { requiresAuth: true, roles: ['CANDIDATE'] },
    children: [
      { path: '', redirect: '/candidat/dashboard' },
      {
        path: 'dashboard',
        name: 'candidate-dashboard',
        component: SectionPlaceholder,
        props: {
          title: 'Tableau de bord Candidat',
          stepLabel: 'Espace Candidat · Étape 6',
          description:
            'Statistiques de vos candidatures (envoyées, en attente, acceptées, refusées) et offres recommandées.',
        },
        meta: { title: 'Dashboard Candidat' },
      },
      {
        path: 'profil',
        name: 'candidate-profile',
        component: SectionPlaceholder,
        props: {
          title: 'Mon profil professionnel',
          stepLabel: 'Espace Candidat · Étape 6',
          description:
            'Gestion de vos informations personnelles, biographie, compétences, expériences, formations et langues.',
        },
        meta: { title: 'Profil Candidat' },
      },
      {
        path: 'cv',
        name: 'candidate-cv',
        component: SectionPlaceholder,
        props: {
          title: 'Gestion de mon CV PDF',
          stepLabel: 'Espace Candidat · Étape 6',
          description: 'Importation, consultation, remplacement et téléchargement sécurisé de votre CV.',
        },
        meta: { title: 'Mon CV' },
      },
      {
        path: 'candidatures',
        name: 'candidate-applications',
        component: SectionPlaceholder,
        props: {
          title: 'Mes candidatures',
          stepLabel: 'Espace Candidat · Étape 6',
          description:
            'Suivi de toutes vos candidatures et de leur statut en temps réel.',
        },
        meta: { title: 'Mes candidatures' },
      },
      {
        path: 'favoris',
        name: 'candidate-favorites',
        component: SectionPlaceholder,
        props: {
          title: 'Mes offres favorites',
          stepLabel: 'Espace Candidat · Étape 6',
          description: 'Retrouvez ici les offres que vous avez sauvegardées.',
        },
        meta: { title: 'Mes favoris' },
      },
    ],
  },

  // 3. ESPACE RECRUTEUR (protégé : rôle RECRUITER uniquement)
  {
    path: '/recruteur',
    component: RecruiterLayout,
    meta: { requiresAuth: true, roles: ['RECRUITER'] },
    children: [
      { path: '', redirect: '/recruteur/dashboard' },
      {
        path: 'dashboard',
        name: 'recruiter-dashboard',
        component: SectionPlaceholder,
        props: {
          title: 'Tableau de bord Recruteur',
          stepLabel: 'Espace Recruteur · Étape 7',
          description:
            "Vue d'ensemble de vos offres publiées, candidatures reçues, en attente et candidats retenus.",
        },
        meta: { title: 'Dashboard Recruteur' },
      },
      {
        path: 'entreprise',
        name: 'recruiter-company',
        component: SectionPlaceholder,
        props: {
          title: 'Profil de mon entreprise',
          stepLabel: 'Espace Recruteur · Étape 7',
          description:
            'Informations publiques, logo, secteur, coordonnées et statut de vérification de votre entreprise.',
        },
        meta: { title: 'Profil Entreprise' },
      },
      {
        path: 'offres',
        name: 'recruiter-jobs',
        component: SectionPlaceholder,
        props: {
          title: 'Gestion de mes offres',
          stepLabel: 'Espace Recruteur · Étape 7',
          description:
            'Publiez, modifiez, mettez en pause ou supprimez vos offres et suivez les candidatures reçues.',
        },
        meta: { title: 'Mes offres' },
      },
      {
        path: 'offres/nouvelle',
        name: 'recruiter-job-create',
        component: SectionPlaceholder,
        props: {
          title: 'Publier une nouvelle offre',
          stepLabel: 'Espace Recruteur · Étape 7',
          description: 'Formulaire complet de création d’offre d’emploi avec rémunération en FCFA.',
        },
        meta: { title: 'Nouvelle offre' },
      },
      {
        path: 'candidatures',
        name: 'recruiter-applications',
        component: SectionPlaceholder,
        props: {
          title: 'Candidatures reçues',
          stepLabel: 'Espace Recruteur · Étape 7',
          description:
            'Consultez les profils candidats, téléchargez leurs CV, modifiez les statuts et ajoutez des notes internes.',
        },
        meta: { title: 'Candidatures reçues' },
      },
    ],
  },

  // 4. ESPACE ADMINISTRATEUR INDÉPENDANT (protégé : rôle ADMIN uniquement)
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAuth: true, roles: ['ADMIN'] },
    children: [
      { path: '', redirect: '/admin/dashboard' },
      {
        path: 'dashboard',
        name: 'admin-dashboard',
        component: SectionPlaceholder,
        props: {
          title: 'Dashboard Administrateur',
          stepLabel: 'Espace Administrateur · Étape 8',
          description:
            'Indicateurs globaux (candidats, recruteurs, entreprises, offres, candidatures), graphiques et activités récentes.',
        },
        meta: { title: 'Administration' },
      },
      {
        path: 'utilisateurs',
        name: 'admin-users',
        component: SectionPlaceholder,
        props: {
          title: 'Gestion des utilisateurs',
          stepLabel: 'Espace Administrateur · Étape 8',
          description: 'Recherche, filtrage, édition, suspension / réactivation et suppression de comptes.',
        },
        meta: { title: 'Admin · Utilisateurs' },
      },
      {
        path: 'offres',
        name: 'admin-jobs',
        component: SectionPlaceholder,
        props: {
          title: "Modération des offres d'emploi",
          stepLabel: 'Espace Administrateur · Étape 8',
          description: 'Validation ou refus des offres en attente et gestion globale des annonces.',
        },
        meta: { title: 'Admin · Offres' },
      },
      {
        path: 'entreprises',
        name: 'admin-companies',
        component: SectionPlaceholder,
        props: {
          title: 'Vérification des entreprises',
          stepLabel: 'Espace Administrateur · Étape 8',
          description: 'Attribution du statut vérifié et suspension des entreprises frauduleuses.',
        },
        meta: { title: 'Admin · Entreprises' },
      },
      {
        path: 'signalements',
        name: 'admin-reports',
        component: SectionPlaceholder,
        props: {
          title: 'Gestion des signalements',
          stepLabel: 'Espace Administrateur · Étape 8',
          description: 'Traitement des annonces et comptes signalés avec historique des décisions.',
        },
        meta: { title: 'Admin · Signalements' },
      },
      {
        path: 'rapports',
        name: 'admin-reports-stats',
        component: SectionPlaceholder,
        props: {
          title: 'Statistiques & Rapports',
          stepLabel: 'Espace Administrateur · Étape 8',
          description: 'Évolution des inscriptions, offres par secteur, activité recruteurs et export CSV.',
        },
        meta: { title: 'Admin · Rapports' },
      },
      {
        path: 'parametres',
        name: 'admin-settings',
        component: SectionPlaceholder,
        props: {
          title: 'Paramètres de la plateforme',
          stepLabel: 'Espace Administrateur · Étape 8',
          description: 'Gestion des secteurs d’activité, catégories d’emploi, compétences et configuration générale.',
        },
        meta: { title: 'Admin · Paramètres' },
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 };
  },
});

/**
 * Garde de navigation globale :
 * 1. Restaure la session utilisateur si un jeton JWT est présent dans localStorage.
 * 2. Empêche un visiteur non connecté d'accéder aux routes privées.
 * 3. Empêche un rôle (ex: CANDIDATE) d'accéder aux routes d'un autre rôle (RECRUITER ou ADMIN).
 */
router.beforeEach(async (to) => {
  const authStore = useAuthStore();
  const notificationStore = useNotificationStore();

  if (!authStore.initialized) {
    await authStore.initAuth();
  }

  if (to.meta.title) {
    document.title = `${to.meta.title} — FindJob`;
  }

  // Si l'utilisateur est déjà connecté et visite /connexion ou /inscription/*
  if (to.meta.guestOnly && authStore.isAuthenticated) {
    return authStore.dashboardRoute;
  }

  // Si la route exige d'être authentifié
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    notificationStore.warning('Veuillez vous connecter pour accéder à cet espace.');
    return {
      path: '/connexion',
      query: { redirect: to.fullPath },
    };
  }

  // Si la route est restreinte à certains rôles précis
  if (to.meta.roles && authStore.user && !to.meta.roles.includes(authStore.user.role)) {
    notificationStore.error("Vous n'avez pas accès à cet espace.");
    return authStore.dashboardRoute;
  }

  return true;
});

export default router;
