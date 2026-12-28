import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import './styles/main.css';

// 1. Créer l'instance de l'application Vue 3
const app = createApp(App);

// 2. Activer Pinia (gestion d'état globale) et Vue Router (navigation)
app.use(createPinia());
app.use(router);

// 3. Monter l'application dans <div id="app"> de index.html
app.mount('#app');
