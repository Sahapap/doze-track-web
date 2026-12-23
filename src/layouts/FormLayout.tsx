import { useEffect, type ReactNode } from 'react'
import { Button, LinearProgress } from '@mui/material'
import { Link } from 'react-router-dom'
import { useForm } from '../customHooks/useSurvey'

export default function FormLayout({ children, next, error }: { children: ReactNode, next: () => void, error: string }) {
  const { step, answers, update, saved } = useForm()
  const stages = ['ข้อมูลส่วนตัว', 'เลือกแบบสอบถาม', 'ข้อมูลพื้นฐาน', answers.mode === 'after' ? 'หลังใช้ PAP' : 'ก่อนใช้ PAP', 'Epworth', 'PSQI', 'ผลคะแนน']
  const current = [0, 1, 2, 2, 2, 2, 3, 4, 5, 5, 6][step - 1]
  useEffect(() => {
    window.scrollTo(0, 0)
    document.querySelector<HTMLElement>('.survey h2')?.focus({ preventScroll: true })
  }, [step])
  return <div className="survey">
    <div className="wrap">
      <div className="mast">
        <div><h1>แบบสอบถามการนอนหลับ</h1>
          <span>สำหรับผู้ใช้เครื่องอัดอากาศแรงดันบวก (PAP) · Version 1.0 วันที่ 10 กันยายน 2569</span>
        </div>
        <svg viewBox="0 0 120 74" width="120" aria-hidden="true">
          <circle cx="83" cy="23" r="18" fill="#ffebba" /><circle cx="92" cy="18" r="16" fill="#193b61" />
          <path d="M30 11h3v3h-3zM53 26h2v2h-2zM110 45h3v3h-3z" fill="white"/>
          {[0,10].map(y => <path key={y} transform={'translate(0 '+y+')'} d="M1 54 Q13 42 25 54 T49 54 T73 54 T97 54 Q109 42 119 54" fill="none" stroke="#84bfff" strokeWidth={y ? 1 : 3} />)}
        </svg>
      </div>
      <nav>{stages.map((stage, i) => <span key={i} aria-current={i === current ? 'step' : undefined}>
        {i < current && '✓ '}{stage}</span>)}</nav>
      <LinearProgress variant="determinate" value={(step - 1) * 10} />
      <form key={step} onSubmit={e => { e.preventDefault(); next() }}>
        <div className="panel">{children}
          {!saved && <p role="alert">ไม่สามารถเก็บคำตอบได้ โปรดอย่ารีโหลดหรือปิดแท็บ</p>}
          {error && <p role="alert">{error}</p>}
        </div>
        {step <= 10 && <div className="actions">
          {step > 1 ? <Button variant="outlined" onClick={() => update({}, step - 1)}>← ย้อนกลับ</Button> : <span />}
          {step !== 2 && <><span>ส่วนที่ {step} จาก 10</span>
            <Button type="submit" variant="contained" disableElevation>{step === 10 ? 'ดูผลคะแนน ✓' : 'ถัดไป →'}</Button></>}
        </div>}
      </form>
      <Link className="driveLink" to="/drive">Doze Track · ตัวจับเวลาขับรถ →</Link>
    </div>
  </div>
}
