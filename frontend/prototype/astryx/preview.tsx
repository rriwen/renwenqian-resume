import { renderToStaticMarkup } from 'react-dom/server'
import App from './App'

export default renderToStaticMarkup(
  <div id="root" inert style={{ background: '#fff' }}>
    {/* Mirror ChatLayout's initial scroll to the latest message without running its effects. */}
    <style>{'#root .astryx-chat-layout { overflow: hidden; justify-content: flex-end; }'}</style>
    <App />
  </div>,
)
