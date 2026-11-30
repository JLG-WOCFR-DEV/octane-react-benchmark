import './global.css';
import 'virtual:stylex.css';
import { createRoot } from 'octane';
import { Providers } from './App';
createRoot(document.getElementById('app')!).render(Providers, {});
