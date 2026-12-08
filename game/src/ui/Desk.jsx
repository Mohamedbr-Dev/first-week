import { useState } from 'react'
import { copy } from '../content/copy.js'
import { CodePanel } from './CodePanel.jsx'
import { SNIPPET } from './day.js'
import { Messages } from './Messages.jsx'
import { messagesOf } from './messages.js'
import { ReviewPanel } from './ReviewPanel.jsx'
import { TicketPanel } from './TicketPanel.jsx'
import { Tickets } from './Tickets.jsx'


export function Desk({ game }) {
  const { world, missions, busy } = game
  const firstOpen = missions.find((m) => world.missions[m.id].status === 'open') ?? missions[0]
  const [selectedId, setSelectedId] = useState(firstOpen.id)
  const [pane, setPane] = useState('ticket')
  const [tabs, setTabs] = useState({}) // missionId -> open file
  const [snippets, setSnippets] = useState({}) // missionId -> text
  const [results, setResults] = useState({}) // missionId -> { source, run }
  const [marks, setMarks] = useState({}) // missionId -> marked line numbers

  const mission = missions.find((m) => m.id === selectedId)
  const state = world.missions[selectedId]
  const isReview = mission.kind === 'pr'
  const tab = tabs[selectedId] ?? Object.keys(state.files)[0]
  const snippet = snippets[selectedId] ?? mission.story.startSnippet ?? ''

  const select = (id) => {
    setSelectedId(id)
    setPane('ticket')
  }
  const show = (source, run) => {
    if (!run) return
    setResults((all) => ({ ...all, [selectedId]: { source, run } }))
    setPane('code') // on a narrow screen the results live in another pane
  }
  const explain = (fn) => game.dispatch({ type: 'EXPLAIN', missionId: selectedId, fn })
  const run = async () => {
    if (state.status !== 'open') return // Ctrl+Enter in a closed mission
    const source = tab === SNIPPET ? 'snippet' : 'checks'
    show(source, await game.run(selectedId, source === 'snippet' ? snippet : undefined))
  }
  const deploy = async () => show('deploy', await game.deploy(selectedId))

  const selectedMarks = marks[selectedId] ?? []
  const toggleMark = (line) =>
    setMarks((all) => ({
      ...all,
      [selectedId]: selectedMarks.includes(line) ? selectedMarks.filter((l) => l !== line) : [...selectedMarks, line],
    }))

  return (
    <main className="desk" data-pane={pane}>
      <nav className="panes" role="tablist" aria-label={copy.title}>
        {Object.entries(copy.tabs).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={pane === id} className="panes__tab" onClick={() => setPane(id)}>
            {label}
          </button>
        ))}
      </nav>

      <section className="column column--messages" aria-label={copy.messages}>
        <Tickets world={world} missions={missions} selectedId={selectedId} onSelect={select} />
        <Messages messages={messagesOf(world, missions)} />
      </section>

      <section className="column column--code" aria-label={copy.tabs.code}>
        {isReview ? (
          <ReviewPanel
            mission={mission}
            source={state.files[mission.prFile]}
            marks={selectedMarks}
            onToggle={toggleMark}
            disabled={state.status !== 'open'}
            busy={busy}
            explained={state.explained ?? []}
            onExplain={explain}
          />
        ) : (
          <CodePanel
            missionKey={`${game.dayKey}:${selectedId}`}
            files={state.files}
            snippet={snippet}
            tab={tab}
            onTab={(file) => setTabs((all) => ({ ...all, [selectedId]: file }))}
            onEdit={(file, source) =>
              file === SNIPPET
                ? setSnippets((all) => ({ ...all, [selectedId]: source }))
                : game.dispatch({ type: 'EDIT', missionId: selectedId, file, source })
            }
            onRun={run}
            closed={state.status !== 'open'}
            busy={busy}
            result={results[selectedId]}
            explained={state.explained ?? []}
            onExplain={explain}
          />
        )}
      </section>

      <section className="column column--ticket" aria-label={copy.tabs.ticket}>
        <TicketPanel
          mission={mission}
          state={state}
          busy={busy}
          runLabel={tab === SNIPPET ? copy.runSnippet : copy.run}
          markCount={selectedMarks.length}
          onRun={run}
          onDeploy={deploy}
          onAsk={() => game.dispatch({ type: 'ASK', missionId: selectedId })}
          onRollback={() => game.dispatch({ type: 'ROLLBACK', missionId: selectedId })}
          onRequest={(question) => game.dispatch({ type: 'REQUEST', missionId: selectedId, question })}
          onReview={(verdict) =>
            game.review(
              mission,
              selectedMarks.map((line) => ({ file: mission.prFile, line })),
              verdict,
            )
          }
          next={missions.find((m) => m.id !== selectedId && world.missions[m.id].status === 'open')}
          onNext={select}
        />
      </section>
    </main>
  )
}
