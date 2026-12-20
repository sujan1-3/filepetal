import {createRoot,hydrateRoot} from 'react-dom/client'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource-variable/noto-sans-devanagari'
import './style.css'
import {App} from './App'
import './desk.css'
import './browse.css'
import './hero.css'
import './snow.css'
const root=document.getElementById('root')!
const app=<App initialPath={location.pathname}/>
if(root.hasChildNodes())hydrateRoot(root,app)
else createRoot(root).render(app)
