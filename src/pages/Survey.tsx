import { FormProvider, useForm } from 'react-hook-form'
import { useLocation, useNavigationType } from 'react-router-dom'
import { Choice, Input, Scale } from '../components/Fields'
import { SurveyContext, useSurveyContext, useSurvey } from '../customHooks/useSurvey'
import { conditions, day, night, symptoms } from '../data/questions'
import FormLayout from '../layouts/FormLayout'
import type { Answers } from '../scores'
import SleepScales from './SleepScales'
import Result from './Result'
import PersonalInfo from './PersonalInfo'

export default function Survey() {
  const { state } = useLocation()
  const navigation = useNavigationType()
  const survey = useSurvey(navigation === 'PUSH' && state?.personalInfo)
  return (
    <SurveyContext.Provider value={survey}>
      {survey.step === 1 ? <PersonalInfo /> : <Assessment key={survey.step} />}
    </SurveyContext.Provider>
  )
}

function Assessment() {
  const { step, answers, update } = useSurveyContext()
  const form = useForm<Answers>({ defaultValues: answers, shouldUnregister: true })

  return (
    <FormProvider {...form}>
      <FormLayout onSubmit={form.handleSubmit((values) => update(values, step + 1))}>
        {step === 2 ? (
          <QuestionnaireChoice />
        ) : step <= 7 ? (
          <Background />
        ) : step <= 10 ? (
          <SleepScales />
        ) : (
          <Result />
        )}
      </FormLayout>
    </FormProvider>
  )
}

function QuestionnaireChoice() {
  const { answers, update } = useSurveyContext()
  return (
    <>
      <h2 tabIndex={-1}>สวัสดีคุณ{answers.first}</h2>
      <p>กรุณาเลือกแบบสอบถามที่ตรงกับช่วงการรักษาของท่าน</p>
      {['ก่อน', 'หลัง'].map((label, i) => (
        <button
          type="button"
          key={label}
          className="mode"
          onClick={() => update({ mode: i ? 'after' : 'before' }, 3)}
        >
          <b>{label}</b>
          <div>
            <strong>แบบสอบถาม{label}การใช้เครื่องอัดอากาศแรงดันบวก</strong>
            <span>
              ข้อมูลพื้นฐาน · {i ? 'การใช้เครื่อง อาการ ผลข้างเคียง' : 'อาการก่อนใช้เครื่อง'} ·
              Epworth · PSQI
            </span>
          </div>
          <span>→</span>
        </button>
      ))}
    </>
  )
}

const frequency = ['ไม่เคย', '< 1 วัน/สัปดาห์', '1–2 วัน/สัปดาห์', '≥ 3 วัน/สัปดาห์']
function Background() {
  const { step, answers: a } = useSurveyContext()
  const after = a.mode === 'after'
  const period = after ? 'หลัง' : 'ก่อน'
  return (
    <>
      <span>
        {step === 7
          ? 'แบบสอบถาม' + period + 'การใช้เครื่องอัดอากาศแรงดันบวก'
          : 'แบบสอบถามข้อมูลพื้นฐาน พฤติกรรมการนอน และการขับรถ'}
      </span>
      {step === 3 && (
        <>
          <h2 tabIndex={-1}>1. ข้อมูลพื้นฐาน</h2>
          <p>กรุณากรอกข้อมูลหรือเลือกคำตอบที่ตรงกับข้อมูลของท่านมากที่สุด</p>
          <div className="pair">
            <Input name="age" label="อายุ" unit="ปี" min={1} max={120} />
            <Choice name="sex" label="เพศ" options={['ชาย', 'หญิง']} />
          </div>
          <hr />
          <Choice name="conditions" label="1.1 โรคประจำตัว" options={conditions} grid multiple />
          {a.conditions?.split(',').includes('11') && (
            <Input name="otherCondition" label="ระบุโรคอื่น ๆ" type="text" />
          )}
          <hr />
          <Choice name="meds" label="1.2 ยาที่ใช้ประจำ" options={['ไม่มี', 'มี']} />
          {a.meds === '1' && <Input name="medicine" label="ระบุยาที่ใช้" type="text" />}
          <hr />
          <Input name="average" label="1.3 เวลานอนเฉลี่ย" unit="ชม./คืน" decimal max={24} />
          <hr />
          <Choice name="position" label="ท่านอนหลัก" options={['หงาย', 'ตะแคง', 'คว่ำ']} />
        </>
      )}
      {step === 4 && (
        <>
          <h2 tabIndex={-1}>2. ข้อมูลการขับรถ</h2>
          <div className="pair">
            <Input name="years" label="2.1 อายุงานขับรถ" unit="ปี" max={Number(a.age)} decimal />
            <Input name="daily" label="2.2 ชั่วโมงขับรถเฉลี่ย" unit="ชม./วัน" max={24} decimal />
          </div>
          <hr />
          <Input
            name="nights"
            label="2.3 โดยเฉลี่ย ท่านขับรถในช่วงเวลา 22.00 – 06.00 น."
            unit="คืน/สัปดาห์"
            max={7}
          />
          {[
            'เคยมีอาการเผลอหลับหรือหลับในขณะขับรถหรือไม่',
            'เคยมีเหตุการณ์เกือบเกิดอุบัติเหตุ เนื่องจากอาการง่วงหรือหลับในขณะขับรถหรือไม่',
            'เคยเกิดอุบัติเหตุทางรถยนต์ระหว่างปฏิบัติงานหรือไม่',
          ].map((q, i) => (
            <div key={q}>
              <hr />
              <Choice
                name={'drive' + i}
                label={'2.' + (4 + i) + ' ในช่วง 6 เดือนที่ผ่านมา ท่าน' + q}
                options={['ไม่เคย', 'เคย']}
              />
            </div>
          ))}
        </>
      )}
      {step === 5 && (
        <>
          <h2 tabIndex={-1}>3. อาการที่เกี่ยวข้อง</h2>
          <p>
            เลือกความถี่ของอาการที่ตรงกับท่านมากที่สุด โดยพิจารณาจากอาการในช่วง 1 เดือนที่ผ่านมา
          </p>
          {[night, day].map((group, j) => (
            <div key={j}>
              <h3>อาการช่วงกลาง{j ? 'วัน' : 'คืน'}</h3>
              {group.map((label, i) => (
                <Choice
                  key={label}
                  name={(j ? 'day' : 'night') + i}
                  label={label}
                  matrix
                  options={frequency}
                />
              ))}
            </div>
          ))}
        </>
      )}
      {step === 6 && (
        <>
          <h2 tabIndex={-1}>4. ความรุนแรงของเสียงกรน (VAS)</h2>
          <p>เลื่อนแถบไปยังตำแหน่งที่ตรงกับระดับความรุนแรงของเสียงกรนในช่วง 1 เดือนที่ผ่านมา</p>
          <Scale name="self" label="4.1 ประเมินโดยผู้ป่วย" snore />
          <hr />
          <Scale name="partner" label="4.2 ประเมินโดยคู่นอน" snore partner />
        </>
      )}
      {step === 7 && (
        <>
          <h2 tabIndex={-1}>อาการ{period}ใช้เครื่องอัดอากาศแรงดันบวก</h2>
          {after && (
            <>
              <p>ฉบับร่าง · การใช้เครื่องในช่วง 1 เดือนที่ผ่านมา</p>
              <div className="pair">
                <Input name="papDays" label="จำนวนคืนที่ใช้" unit="คืน/สัปดาห์" max={7} />
                <Input name="papHours" label="เวลาใช้งานเฉลี่ย" unit="ชม./คืน" max={24} decimal />
              </div>
              <hr />
              <Choice
                name="effects"
                label="ผลข้างเคียง"
                grid
                multiple
                options={[
                  'ไม่มี',
                  'ปากหรือคอแห้ง',
                  'คัดจมูก',
                  'ระคายเคืองจากหน้ากาก',
                  'ท้องอืด',
                  'อื่น ๆ',
                ]}
              />
              {a.effects?.split(',').includes('5') && (
                <Input name="otherEffects" label="ระบุผลข้างเคียง" type="text" />
              )}
              <hr />
            </>
          )}
          <p>เลื่อนแถบไปยังตำแหน่งที่ตรงกับระดับความรุนแรงของอาการของท่านมากที่สุด</p>
          <aside>
            0 = ไม่มีอาการ
            <br />
            10 = มีอาการรุนแรงที่สุด
          </aside>
          {symptoms.map((q, i) => (
            <div key={q}>
              {i > 0 && <hr />}
              <Scale name={a.mode + i} label={'1.' + (i + 1) + ' ' + q} />
            </div>
          ))}
        </>
      )}
    </>
  )
}
