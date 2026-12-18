import { mount } from 'svelte';
import '@fontsource/syne/600.css';
import '@fontsource/syne/700.css';
import '@fontsource/syne/800.css';
import '@fontsource-variable/figtree';
import './app.css';
import App from './App.svelte';

export default mount(App, { target: document.getElementById('app')! });
