import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Button, Container, Paper } from '@mui/material'
import { CarFront, Clock3, HardDrive, History, Play, Route, Square } from 'lucide-react'
import { duration } from '../time'

type Drive = { start: number, end: number }
type Log = { start: number | null, drives: Drive[] }
const storageKey = 'doze-track.v1'

function loadLog(): Log {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    if (Array.isArray(data?.drives) && (data.start === null || Number.isFinite(data.start))) {
      return data
    }
  } catch {
    // Storage can be unavailable in private browsing.
  }
  return { start: null, drives: [] }
}

export default function Drive() {
  const [log, setLog] = useState(loadLog)
  const [now, setNow] = useState(Date.now)
  const [saved, setSaved] = useState(true)
  const { start, drives } = log
  const active = start !== null

  useEffect(() => {
    if (!active) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [active])

  function toggleDrive() {
    const end = Date.now()
    const next = start === null
      ? { start: end, drives }
      : { start: null, drives: [{ start, end }, ...drives] }
    setNow(end)
    setLog(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setSaved(true)
    } catch {
      setSaved(false)
    }
  }

  return <>
    <header>
      <Container maxWidth="lg" className="bar">
        <span className="logo"><CarFront size={26} /></span>
        <strong>Doze <span>Track</span></strong>
        <small><HardDrive size={16} /> {saved ? 'Local storage' : 'Memory only'}</small>
      </Container>
    </header>
    <Container component="main" maxWidth="lg">
      <section className="hero">
        <div className="status"><i className={active ? 'live' : ''} />{active ? 'Drive in progress' : 'Ready to drive'}</div>
        <h1>Drive timer</h1>
        <div className="timer">{duration(start === null ? 0 : now - start)}</div>
        <Button variant="contained" disableElevation onClick={toggleDrive}
          startIcon={active ? <Square fill="currentColor" /> : <Play fill="currentColor" />}>
          {active ? 'End drive' : 'Start drive'}
        </Button>
      </section>
      <p role="status">{saved ? 'Timer only. Doze Track does not detect drowsiness.' : 'Could not save changes. Keep this tab open to retain them.'}</p>
      <div className="heading"><History /><h2>Drive history</h2><b>{drives.length}</b></div>
      <Paper elevation={0} className="history">
        {!drives.length && <div className="empty">
          <Route size={32} />
          <strong>No completed drives yet</strong>
          End a drive to see its date, start time and duration here.
        </div>}
        {drives.map(drive => <div className="drive" key={drive.start}>
          <CarFront />
          {new Date(drive.start).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
          <Clock3 size={18} /> {duration(drive.end - drive.start)}
        </div>)}
      </Paper><Link to="/survey">← แบบสอบถามการนอนหลับ</Link>
    </Container>
  </>
}
