import { Choice, Input } from '../components/Fields'
import { useSurveyContext } from '../customHooks/useSurvey'
import { disturbances, epworth } from '../data/questions'
import { epworthScore } from '../scores'

const frequency = [
  'ไม่เคยเลย',
  'น้อยกว่า 1 ครั้งต่อสัปดาห์',
  '1–2 ครั้งต่อสัปดาห์',
  '3 ครั้ง หรือมากกว่า 3 ครั้งต่อสัปดาห์',
]
const chances = [
  '0 · ไม่มีโอกาส',
  '1 · เล็กน้อย (นาน ๆ ครั้ง)',
  '2 · ปานกลาง',
  '3 · สูง (เป็นประจำ)',
]

export default function SleepScales() {
  const { answers: a, step } = useSurveyContext()
  if (step === 8)
    return (
      <>
        <span>แบบทดสอบระดับความง่วงนอนในชีวิตประจำวัน ฉบับภาษาไทย</span>
        <h2 tabIndex={-1}>Epworth Sleepiness Scale</h2>
        <p>
          ท่านมีโอกาสง่วงหรือเผลอหลับในสถานการณ์ต่อไปนี้มากน้อยเพียงใด
          ให้พิจารณาจากชีวิตประจำวันในช่วงที่ผ่านมา หากไม่ได้ทำกิจกรรมนั้น
          ให้ประมาณโอกาสที่ท่านจะเผลอหลับ
        </p>
        <aside>
          {chances.map((option) => (
            <div key={option}>{option}</div>
          ))}
        </aside>
        {epworth.map((q, i) => (
          <Choice key={q} name={'ess' + i} label={i + 1 + '. ' + q} matrix options={chances} />
        ))}
        <aside aria-live="polite">
          คะแนนรวม <b>{epworthScore(a)}</b> / 24 · ตอบแล้ว{' '}
          {epworth.filter((_, i) => a['ess' + i]).length}/8 ข้อ
        </aside>
      </>
    )
  return (
    <>
      <span>แบบประเมินคุณภาพการนอนหลับ (PSQI) ฉบับภาษาไทย</span>
      {step === 9 ? (
        <>
          <h2 tabIndex={-1}>การนอนของท่านในช่วง 1 เดือนที่ผ่านมา</h2>
          <p>ตอบตามการนอนส่วนใหญ่ของท่านในระยะ 1 เดือนที่ผ่านมา (กรุณาตอบทุกข้อ)</p>
          <div className="pair">
            <Input name="bed" type="time" label="1. ท่านเข้านอนเวลาประมาณ" />
            <Input name="wake" type="time" label="3. ปกติท่านลุกจากที่นอนตอนเช้าเวลาประมาณ" />
          </div>
          <hr />
          <div className="pair">
            <Input
              name="latency"
              label="2. ใช้เวลานานเท่าไร ตั้งแต่เข้านอนจนหลับไป"
              unit="นาที"
              max={1440}
            />
            <Input
              name="hours"
              label="4. ปกติท่านนอนหลับได้คืนละ"
              hint="อาจต่างจากเวลาที่อยู่บนเตียง"
              unit="ชั่วโมง"
              decimal
              max={24}
            />
          </div>
          <hr />
          <Choice
            name="quality"
            label="5. ท่านคิดว่าคุณภาพการนอนโดยรวมของท่านเป็นอย่างไร"
            options={['ดีมาก', 'ดี', 'ไม่ค่อยดี', 'ไม่ดีเลย']}
          />
          <hr />
          <Choice
            name="pills"
            label="6. ท่านใช้ยานอนหลับบ่อยเพียงใด ไม่ว่าแพทย์สั่งหรือซื้อเอง"
            grid
            options={frequency}
          />
          <hr />
          <Choice
            name="awake"
            label="7. ท่านรู้สึกง่วงบ่อยเพียงใด ในขณะที่ทำกิจกรรมประจำวัน เช่น รับประทานอาหาร ทำกับข้าว ทำงานบ้าน ซักเสื้อผ้า"
            grid
            options={frequency}
          />
          <hr />
          <Choice
            name="energy"
            label="8. ท่านรู้สึกเป็นปัญหาบ้างไหม ในการที่จะทำงานให้สำเร็จลุล่วงไป"
            grid
            options={[
              'ไม่เป็นปัญหาเลย',
              'เป็นปัญหาบ้างเล็กน้อย',
              'เป็นปัญหามากพอสมควร',
              'เป็นปัญหามาก',
            ]}
          />
        </>
      ) : (
        <>
          <h2 tabIndex={-1}>9. ปัญหาเกี่ยวกับการนอน</h2>
          <p>
            ในช่วง 1 เดือนที่ผ่านมา ท่านมีปัญหาเกี่ยวกับการนอนเนื่องจากสาเหตุเหล่านี้บ่อยเพียงใด
            (เลือก 1 คำตอบต่อข้อ)
          </p>
          {disturbances.map((q, i) => (
            <Choice
              key={q}
              name={'sleep' + i}
              label={'9.' + (i + 1) + ' ' + q}
              matrix
              options={[
                'ไม่มีปัญหาเลย',
                'น้อยกว่า 1 ครั้ง/สัปดาห์',
                '1–2 ครั้ง/สัปดาห์',
                '3 ครั้งขึ้นไป/สัปดาห์',
              ]}
            />
          ))}
          {Number(a.sleep9) > 0 && <Input name="reason" label="ระบุสาเหตุอื่น" type="text" />}
        </>
      )}
    </>
  )
}
