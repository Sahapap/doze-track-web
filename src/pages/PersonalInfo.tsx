import { useForm, type RegisterOptions } from 'react-hook-form'
import { useSurveyContext } from '../customHooks/useSurvey'
import FormLayout from '../layouts/FormLayout'

type PersonalDetails = Record<'first' | 'last' | 'phone' | 'date' | 'participant', string>

export default function PersonalInfo() {
  const { answers, update } = useSurveyContext()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PersonalDetails>({
    defaultValues: {
      first: answers.first ?? '',
      last: answers.last ?? '',
      phone: answers.phone ?? '',
      date: answers.date,
      participant: answers.participant ?? '',
    },
  })

  function field(name: keyof PersonalDetails, label: string, type = 'text', hint?: string) {
    const required = name !== 'participant'
    const message = (name === 'date' ? 'กรุณาเลือก' : 'กรุณากรอก') + label
    const rules: RegisterOptions<PersonalDetails> = {
      required: required && message,
      setValueAs: (value: string) => value.trim(),
      onChange: (event) => update({ [name]: event.target.value }),
    }
    if (name === 'phone') {
      rules.pattern = {
        value: /^0[0-9]{8,9}$/,
        message: 'กรอกเบอร์โทรศัพท์ 9 หรือ 10 หลัก เริ่มด้วย 0',
      }
    }
    const error = errors[name]
    return (
      <div className="field">
        <label htmlFor={name}>
          <strong className={required ? 'required' : ''}>{label}</strong>
        </label>
        {hint && <span>{hint}</span>}
        <div className="control">
          <input
            {...register(name, rules)}
            id={name}
            type={type}
            required={required}
            placeholder={name === 'phone' ? 'เช่น 0812345678' : undefined}
            aria-invalid={!!error}
            aria-describedby={error ? name + '-error' : undefined}
          />
        </div>
        {error && (
          <div id={name + '-error'} className="fieldError" role="alert">
            {error.message}
          </div>
        )}
      </div>
    )
  }

  return (
    <FormLayout onSubmit={handleSubmit((values) => update(values, 2))}>
      <h2 tabIndex={-1}>ข้อมูลส่วนตัว</h2>
      <p>กรุณากรอกข้อมูลเพื่อใช้ระบุแบบสอบถามของท่าน</p>
      <div className="pair">
        {field('first', 'ชื่อ')}
        {field('last', 'นามสกุล')}
      </div>
      <hr />
      <div className="pair">
        {field('phone', 'เบอร์โทรศัพท์', 'tel')}
        {field('date', 'วันที่ทำแบบสอบถาม', 'date')}
      </div>
      <hr />
      {field('participant', 'Participant No.', 'text', 'สำหรับเจ้าหน้าที่ (ถ้ามี)')}
      <p className="note">
        คำตอบจะเก็บไว้เฉพาะในแท็บนี้เพื่อให้กลับมาทำต่อได้ เมื่อทำเสร็จท่านสามารถดาวน์โหลดผลได้
        ระบบยังไม่ได้ส่งข้อมูลให้เจ้าหน้าที่
      </p>
    </FormLayout>
  )
}
