import { mount } from 'svelte';
import 'open-props/style';
import 'open-props/normalize/light';
import 'katex/dist/katex.min.css';
import './styles/global.css';
import './styles/layout.css';
import App from './App.svelte';

const app = mount(App, { target: document.getElementById('app')! });

export default app;
