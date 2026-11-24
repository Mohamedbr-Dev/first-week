import { copy } from '../content/copy.js'

const ICON = { locked: '🔒', open: '●', deployed: '⏳', solved: '✓', 'rolled-back': '↩', unfinished: '–' }

export function Tickets({ world, missions, selectedId, onSelect }) {
  return (
    <div className="tickets">
      <h2 className="heading">{copy.tickets}</h2>
      <ul>
        {missions.map(({ id, kind, story }) => {
          const { status, exploded } = world.missions[id]
          const locked = status === 'locked'
          return (
            <li key={id}>
              <button
                className={`ticket ticket--${kind}`}
                data-testid={`ticket-${id}`}
                data-status={status}
                aria-current={id === selectedId}
                disabled={locked}
                onClick={() => onSelect(id)}
              >
                <span className="ticket__kind">{locked ? '' : copy.kinds[kind]}</span>
                <span className="ticket__subject">{locked ? copy.status.locked : story.subject}</span>
                {!locked && (
                  <span className="ticket__status">
                    <span aria-hidden="true">{exploded && status === 'open' ? '💥' : ICON[status]}</span> {copy.status[status]}
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
