import { Button, LinearProgress } from '@mui/material'
import { useSurveyContext } from '../customHooks/useSurvey'
import { epworthScore, psqiScore } from '../scores'

function Score({
  title,
  score,
  ticks,
  label,
  description,
  good,
}: {
  title: string
  score: number
  ticks: number[]
  label: string
  description: string
  good: boolean
}) {
  const max = ticks[ticks.length - 1]
  return (
    <div className={good ? 'score' : 'score caution'}>
      <strong>{title}</strong>
      <div>
        <b>{score}</b> / {max}
      </div>
      <em>{label}</em>
      <LinearProgress variant="determinate" value={(score * 100) / max} />
      <div className="spread">
        {ticks.map((t) => (
          <span key={t} style={{ left: (100 * t) / max + '%' }}>
            {t}
          </span>
        ))}
      </div>
      <p>{description}</p>
    </div>
  )
}

export default function Result() {
  const { answers, update, reset } = useSurveyContext()
  const ess = epworthScore(answers)
  const psqi = psqiScore(answers)
  const date = new Date(answers.date + 'T00:00').toLocaleDateString('th-TH', { dateStyle: 'long' })
  const after = answers.mode === 'after'
  function download() {
    const data = Object.fromEntries(
      Object.entries(answers).filter(([key]) => {
        if (key === 'medicine') return answers.meds === '1'
        if (key === 'reason') return Number(answers.sleep9) > 0
        if (key === 'otherCondition') return answers.conditions.split(',').includes('11')
        if (key === 'otherEffects') return after && answers.effects.split(',').includes('5')
        return after ? !key.startsWith('before') : !/^(after|pap|effects)/.test(key)
      }),
    )
    const url = URL.createObjectURL(
      new Blob([JSON.stringify({ answers: data, ess, psqi }, null, 2)], {
        type: 'application/json',
      }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = 'doze-track-' + answers.date + '.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return (
    <>
      <span>แบบสอบถาม{after ? 'หลัง' : 'ก่อน'}การใช้เครื่องอัดอากาศแรงดันบวก</span>
      <h2 tabIndex={-1}>
        ผลคะแนนของคุณ{answers.first} {answers.last}
      </h2>
      <p>
        วันที่ {date} · โทร {answers.phone}
      </p>
      <div className="pair">
        <Score
          title="Epworth Sleepiness Scale"
          score={ess}
          ticks={[0, 10, 15, 19, 24]}
          good={ess < 10}
          label={
            ess < 10
              ? 'ไม่มีปัญหาง่วงนอน'
              : ess < 15
                ? 'ง่วงนอนเล็กน้อย'
                : ess < 19
                  ? 'ง่วงนอนปานกลาง'
                  : 'ง่วงนอนมาก'
          }
          description="ต่ำกว่า 10 ไม่มีปัญหาง่วงนอน · 10–14 ง่วงนอนเล็กน้อย · 15–18 ง่วงนอนปานกลาง · 19–24 ง่วงนอนมาก"
        />
        <Score
          title="Pittsburgh Sleep Quality Index (PSQI)"
          score={psqi}
          ticks={[0, 5, 21]}
          good={psqi <= 5}
          label={psqi <= 5 ? 'คุณภาพการนอนหลับดี' : 'คุณภาพการนอนหลับไม่ดี'}
          description="คะแนนรวม ≤ 5 = คุณภาพการนอนหลับดี · > 5 = คุณภาพการนอนหลับไม่ดี"
        />
      </div>
      <p className="notice">
        ผลเบื้องต้นตามเกณฑ์ในแบบสอบถาม ระบบยังไม่ได้ส่งคำตอบให้เจ้าหน้าที่
        ไฟล์ดาวน์โหลดมีข้อมูลส่วนตัวและข้อมูลสุขภาพ
      </p>
      <div className="buttons">
        <Button variant="outlined" onClick={() => update({}, 10)}>
          ← แก้ไขคำตอบ
        </Button>
        <Button onClick={download}>ดาวน์โหลดคำตอบ</Button>
        <Button
          onClick={() => {
            if (window.confirm('ล้างคำตอบทั้งหมดและเริ่มใหม่หรือไม่')) reset()
          }}
        >
          เริ่มแบบสอบถามใหม่
        </Button>
      </div>
    </>
  )
}
