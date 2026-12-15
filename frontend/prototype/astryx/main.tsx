import { createRoot } from 'react-dom/client'
import { Theme } from '@astryxdesign/core/theme'
import { ToastViewport } from '@astryxdesign/core/Toast'
import { neutralTheme } from '@astryxdesign/theme-neutral/built'
import '@astryxdesign/theme-neutral/fonts.css'
import '@astryxdesign/core/reset.css'
import '@astryxdesign/core/astryx.css'
import '@astryxdesign/theme-neutral/theme.css'
import Conversation from './Conversation'

createRoot(document.getElementById('root')!).render(
  <Theme theme={neutralTheme} mode="light">
    <ToastViewport>
      <Conversation />
    </ToastViewport>
  </Theme>,
)
