import { disturbances, epworth } from './data/questions'

export type Answers = Record<string, string>

export function epworthScore(a: Answers) {
  return epworth.reduce((sum, _, i) => sum + Number(a['ess' + i] || 0), 0)
}

export function hoursInBed(bed: string, wake: string) {
  function minutes(time: string) {
    const [h, m] = time.split(':').map(Number)
    return h * 60 + m
  }
  return ((minutes(wake) - minutes(bed) + 1440) % 1440) / 60
}

// University of Pittsburgh, Exhibit A – PSQI scoring, seven components.
export function psqiScore(a: Answers) {
  const hours = Number(a.hours)
  const duration = Number(hours < 7) + Number(hours < 6) + Number(hours < 5)
  const efficiency = (hours * 100) / hoursInBed(a.bed, a.wake)
  const efficiencyScore =
    Number(efficiency < 85) + Number(efficiency < 75) + Number(efficiency < 65)
  const minutes = Number(a.latency)
  const latency = Number(minutes > 15) + Number(minutes > 30) + Number(minutes > 60)
  const disturbed = disturbances.reduce(
    (sum, _, i) => (i === 0 || (i === 9 && !a.reason?.trim()) ? sum : sum + Number(a['sleep' + i])),
    0,
  )
  return (
    duration +
    efficiencyScore +
    Math.ceil(disturbed / 9) +
    Math.ceil((latency + Number(a.sleep0)) / 2) +
    Math.ceil((Number(a.awake) + Number(a.energy)) / 2) +
    Number(a.quality) +
    Number(a.pills)
  )
}
