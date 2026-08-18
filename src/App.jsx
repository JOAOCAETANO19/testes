import { Provider, useNB } from './game/store.jsx'
import { Menu, Intro, City, Play, Settings, Missions, Archive, Achievements, Ending } from './ui/Screens.jsx'

function Shell() {
  const { s, toast } = useNB()
  const view = {
    menu: <Menu />,
    intro: <Intro />,
    city: <City />,
    play: <Play />,
    settings: <Settings />,
    missions: <Missions />,
    archive: <Archive />,
    achievements: <Achievements />,
    ending: <Ending />,
  }[s.screen] || <Menu />
  return (
    <div className="app">
      <div className="rain" />
      {view}
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}

export default function App() {
  return (
    <Provider>
      <Shell />
    </Provider>
  )
}
