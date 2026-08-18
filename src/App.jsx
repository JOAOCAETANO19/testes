import { GameProvider, useGame } from './game/GameContext.jsx'
import Hud from './components/Hud.jsx'
import Menu from './screens/Menu.jsx'
import { Intro, MapScreen, Settings, HowTo, Achievements, Story, Ending } from './screens/SimpleScreens.jsx'
import Phase1 from './phases/Phase1.jsx'
import Phase2 from './phases/Phase2.jsx'
import Phase3 from './phases/Phase3.jsx'
import Phase4 from './phases/Phase4.jsx'
import Phase5 from './phases/Phase5.jsx'

function Shell() {
  const { save, toast } = useGame()
  const cls = [
    'app',
    'hud',
    save.settings.highContrast ? 'high-contrast' : '',
    save.settings.reduceMotion ? 'reduce-motion' : '',
  ].join(' ')

  const view = {
    menu: <Menu />,
    intro: <Intro />,
    map: <MapScreen />,
    settings: <Settings />,
    howto: <HowTo />,
    achievements: <Achievements />,
    story: <Story />,
    ending: <Ending />,
    phase1: <Phase1 />,
    phase2: <Phase2 />,
    phase3: <Phase3 />,
    phase4: <Phase4 />,
    phase5: <Phase5 />,
  }[save.screen] || <Menu />

  return (
    <div className={cls}>
      <div className="grid-bg" />
      <div className="scanlines" />
      <Hud />
      <main style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>{view}</main>
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}

export default function App() {
  return (
    <GameProvider>
      <Shell />
    </GameProvider>
  )
}
