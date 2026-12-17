import { Theme } from '@astryxdesign/core/theme'
import { ToastViewport } from '@astryxdesign/core/Toast'
import { neutralTheme } from '@astryxdesign/theme-neutral/built'
import Conversation from './Conversation'

export default function App() {
  return (
    <Theme theme={neutralTheme} mode="light">
      <ToastViewport>
        <Conversation />
      </ToastViewport>
    </Theme>
  )
}
