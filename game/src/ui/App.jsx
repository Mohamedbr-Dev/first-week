import { MotionConfig } from 'framer-motion'
import { useState } from 'react'
import { copy } from '../content/copy.js'
import { exportSave } from '../world/save.js'
import { Desk } from './Desk.jsx'
import { StatusBar } from './StatusBar.jsx'
import { Summary } from './Summary.jsx'
import { useGame } from './useGame.js'

function download(world) {
  const url = URL.createObjectURL(new Blob([exportSave(world)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `first-week-${world.seed}.json`
  link.click()
  URL.revokeObjectURL(url)
}

export function App({ account, home, onSaved }) {
  const game = useGame({ onSaved })
  const [importFailed, setImportFailed] = useState(false)
  const { world, problem } = game

  const onImport = async (file) => setImportFailed(!game.restore(await file.text()))
  const onExport = () => download(world)

  return (
    <MotionConfig reducedMotion="user">
      <StatusBar
        world={world}
        busy={game.busy}
        onEndDay={() => game.dispatch({ type: 'END_DAY' })}
        onExport={onExport}
        onImport={onImport}
        account={account}
        home={home}
      />
      <div role="status" className="banners">
        {problem === 'corrupt' && <p className="banner">{copy.corruptSave}</p>}
        {problem === 'unavailable' && <p className="banner">{copy.noStorage}</p>}
        {problem === 'replaced' && (
          <p className="banner">
            {copy.replacedDay} <button className="link" onClick={game.restoreDay}>{copy.restoreDay}</button>
          </p>
        )}
        {game.otherTab && <p className="banner banner--bad">{copy.otherTab}</p>}
        {importFailed && <p className="banner banner--bad">{copy.importFailed}</p>}
      </div>
      {world.phase === 'summary' ? (
        <Summary world={world} missions={game.missions} onReplay={game.replay} onNextDay={game.nextDay} />
      ) : (
        <Desk key={game.dayKey} game={game} />
      )}
    </MotionConfig>
  )
}
