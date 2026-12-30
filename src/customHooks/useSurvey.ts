import { createContext, useContext, useEffect, useState } from 'react'
import type { Answers } from '../scores'

const key = 'doze-track.survey.v1'
function initial() {
  const today = new Date()
  const date = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10)
  return { step: 1, answers: { date } as Answers }
}

function load() {
  try {
    const draft = JSON.parse(sessionStorage.getItem(key) || 'null')
    if (draft?.answers && Number.isInteger(draft.step) && draft.step >= 1 && draft.step <= 11)
      return draft as ReturnType<typeof initial>
  } catch {
    // Browsers may block tab storage.
  }
  return initial()
}

export function useSurvey(startAtPersonalInfo = false) {
  const [survey, setSurvey] = useState(() => {
    const draft = load()
    return startAtPersonalInfo ? { ...draft, step: 1 } : draft
  })
  const [saved, setSaved] = useState(true)
  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(survey))
      setSaved(true)
    } catch {
      setSaved(false)
    }
  }, [survey])

  function update(changes: Answers, step = survey.step) {
    setSurvey((prev) => ({ step, answers: { ...prev.answers, ...changes } }))
  }
  return { ...survey, update, saved, reset: () => setSurvey(initial()) }
}

export const SurveyContext = createContext<ReturnType<typeof useSurvey> | null>(null)
export const useSurveyContext = () => useContext(SurveyContext)!
