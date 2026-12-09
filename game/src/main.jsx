import '@fontsource/cairo/400.css'
import '@fontsource/cairo/600.css'
import '@fontsource/cairo/800.css'
import './ui/theme.css'
import './site/site.css'
import { createRoot } from 'react-dom/client'
import { Site } from './site/Site.jsx'

createRoot(document.getElementById('root')).render(<Site />)
