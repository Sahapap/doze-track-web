import { useController, type UseControllerProps } from 'react-hook-form'
import { useSurveyContext } from '../customHooks/useSurvey'
import { hoursInBed, type Answers } from '../scores'

type Field = { name: string; label: string }
type InputProps = Field & {
  type?: 'number' | 'time' | 'text'
  unit?: string
  max?: number
  min?: number
  hint?: string
  decimal?: boolean
}

function useAnswer(name: string, rules: UseControllerProps<Answers>['rules']) {
  const { answers, update } = useSurveyContext()
  const {
    field,
    fieldState: { error },
  } = useController<Answers>({
    name,
    rules,
    defaultValue: answers[name] ?? '',
  })

  function change(value: string) {
    field.onChange(value)
    update({ [name]: value })
  }

  return {
    value: field.value,
    change,
    ref: field.ref,
    attributes: {
      name,
      onBlur: field.onBlur,
      'aria-invalid': !!error,
      'aria-describedby': error ? name + '-error' : undefined,
    },
    message: error && (
      <span id={name + '-error'} className="fieldError" role="alert">
        {error.message}
      </span>
    ),
  }
}

export function Input({
  name,
  label,
  type = 'number',
  unit,
  max,
  min = 0,
  hint,
  decimal,
}: InputProps) {
  const numeric = type === 'number'
  const { value, change, ref, attributes, message } = useAnswer(name, {
    required: type === 'time' ? 'กรุณาระบุเวลา' : 'กรุณากรอกข้อมูล',
    deps: name === 'bed' ? ['wake', 'hours'] : name === 'wake' ? ['hours'] : undefined,
    validate: (input, values) => {
      if (!input.trim()) return 'กรุณากรอกข้อมูล'
      if (numeric) {
        const number = Number(input)
        if (number < min) return 'กรุณากรอกค่าอย่างน้อย ' + min
        if (max !== undefined && number > max) return 'กรุณากรอกค่าไม่เกิน ' + max
        if (!decimal && !Number.isInteger(number)) return 'กรุณากรอกจำนวนเต็ม'
      }
      if (name === 'wake' && input === values.bed) return 'เวลาตื่นต้องต่างจากเวลาเข้านอน'
      if (
        name === 'hours' &&
        values.bed &&
        values.wake &&
        values.bed !== values.wake &&
        Number(input) > hoursInBed(values.bed, values.wake)
      ) {
        return 'ชั่วโมงที่หลับต้องไม่เกินเวลาที่อยู่บนเตียง'
      }
      return true
    },
  })
  return (
    <label className="field">
      <strong className="required">{label}</strong>
      {hint && <span>{hint}</span>}
      <span className="control">
        <input
          {...attributes}
          ref={ref}
          type={type}
          required
          min={numeric ? min : undefined}
          max={max}
          step={decimal ? 'any' : undefined}
          value={value}
          onChange={(e) => change(e.target.value)}
        />
        {unit}
      </span>
      {message}
    </label>
  )
}

type ChoiceProps = Field & {
  options: string[]
  grid?: boolean
  matrix?: boolean
  multiple?: boolean
}
export function Choice({ name, label, options, grid, matrix, multiple }: ChoiceProps) {
  const { value, change, ref, attributes, message } = useAnswer(name, {
    required: multiple ? 'กรุณาเลือกอย่างน้อย 1 ข้อ' : 'กรุณาเลือกคำตอบ',
  })
  const selected = value.split(',').filter(Boolean)
  function choose(option: string) {
    if (!multiple) return change(option)
    const next = selected.includes(option)
      ? selected.filter((v) => v !== option)
      : option === '0'
        ? ['0']
        : [...selected.filter((v) => v !== '0'), option]
    change(next.join(','))
  }
  return (
    <div role="group" aria-label={label} className={matrix ? 'matrix' : 'field'}>
      <strong className="required">{label}</strong>
      {multiple && <span>เลือกได้มากกว่า 1 ข้อ</span>}
      <div className={grid ? 'options grid' : 'options'}>
        {options.map((option, i) => (
          <label key={option}>
            <input
              {...attributes}
              ref={i === 0 ? ref : undefined}
              type={multiple ? 'checkbox' : 'radio'}
              value={i}
              checked={selected.includes(String(i))}
              aria-required={!multiple || !selected.length}
              onChange={() => choose(String(i))}
            />
            {option}
          </label>
        ))}
      </div>
      {message}
    </div>
  )
}

export function Scale({
  name,
  label,
  partner = false,
  snore = false,
}: Field & { partner?: boolean; snore?: boolean }) {
  const { answers } = useSurveyContext()
  const skip = partner && answers.skip === 'yes'
  const { value, change, ref, attributes, message } = useAnswer(name, {
    validate: (input, values) => !!input || (partner && values.skip === 'yes') || 'กรุณาเลือกคะแนน',
  })
  return (
    <div className="field">
      <strong className="required">{label}</strong>
      <div className="scaleValue">
        <b>{value || '–'}</b> / 10 · แตะหรือเลื่อนแถบเพื่อเลือก
      </div>
      <input
        {...attributes}
        ref={ref}
        type="range"
        min="0"
        max="10"
        aria-label={label}
        disabled={skip}
        className={value ? '' : 'untouched'}
        value={value || 5}
        onClick={(e) => change(e.currentTarget.value)}
        onChange={(e) => change(e.target.value)}
      />
      <div className="spread">
        {Array.from({ length: 11 }, (_, i) => (
          <button type="button" key={i} disabled={skip} onClick={() => change(String(i))}>
            {i}
          </button>
        ))}
      </div>
      <div className="spread">
        <span>0 = ไม่มี{snore ? 'เสียงกรน' : 'อาการ'}</span>
        <span>10 = {snore ? 'เสียงกรน' : 'อาการ'}รุนแรงมากที่สุด</span>
      </div>
      {partner && <PartnerSkip clearScore={() => change('')} />}
      {message}
    </div>
  )
}

function PartnerSkip({ clearScore }: { clearScore: () => void }) {
  const { value, change, ref, attributes } = useAnswer('skip', {})
  return (
    <div className="options">
      <label>
        <input
          {...attributes}
          ref={ref}
          type="checkbox"
          checked={value === 'yes'}
          onChange={(e) => {
            change(e.target.checked ? 'yes' : '')
            clearScore()
          }}
        />
        ไม่มีคู่นอน / คู่นอนไม่ได้ประเมิน
      </label>
    </div>
  )
}
