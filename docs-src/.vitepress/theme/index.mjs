import DefaultTheme from 'vitepress/theme'
import Walkthrough from './Walkthrough.vue'
import WalkthroughStep from './WalkthroughStep.vue'

// Registered globally so any Markdown page can use <Walkthrough> without a script block.
export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('Walkthrough', Walkthrough)
    app.component('WalkthroughStep', WalkthroughStep)
  }
}
