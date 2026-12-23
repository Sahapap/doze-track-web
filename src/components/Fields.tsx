import { useForm } from '../customHooks/useSurvey'

type Field = { name: string, label: string }
type InputProps = Field & {
  type?: string, unit?: string, max?: number, min?: number, hint?: string, optional?: boolean, decimal?: boolean
}

export function Input({ name, label, type = 'number', unit, max, min = 0, hint, optional, decimal }: InputProps) {
  const { answers, update } = useForm()
  return <label className="field">
    <strong className={optional ? '' : 'required'}>{label}</strong>
    {hint && <span>{hint}</span>}
    <span className="control">
      <input name={name} type={type} required={!optional} min={type === 'number' ? min : undefined}
        max={max} step={decimal ? 'any' : undefined} value={answers[name] ?? ''}
        placeholder={type === 'tel' ? 'เช่น 0812345678' : undefined}
        pattern={type === 'tel' ? '0[0-9]{8,9}' : type === 'text' ? '.*\\S.*' : undefined}
        title={type === 'tel' ? 'กรอกเบอร์โทรศัพท์ 9 หรือ 10 หลัก เริ่มด้วย 0' : undefined}
        onChange={e => update({ [name]: e.target.value })} />{unit}
    </span>
  </label>
}

type ChoiceProps = Field & { options: string[], grid?: boolean, matrix?: boolean, multiple?: boolean }
export function Choice({ name, label, options, grid, matrix, multiple }: ChoiceProps) {
  const { answers, update } = useForm()
  const selected = answers[name]?.split(',').filter(Boolean) ?? []
  function choose(value: string) {
    if (!multiple) return update({ [name]: value })
    const next = selected.includes(value) ? selected.filter(v => v !== value)
      : value === '0' ? ['0'] : [...selected.filter(v => v !== '0'), value]
    update({ [name]: next.join(',') })
  }
  return <div role="group" aria-label={label} className={matrix ? 'matrix' : 'field'}>
    <strong className="required">{label}</strong>
    {multiple && <span>เลือกได้มากกว่า 1 ข้อ</span>}
    <div className={grid ? 'options grid' : 'options'}>
      {options.map((option, i) => <label key={option}>
        <input type={multiple ? 'checkbox' : 'radio'} name={name} value={i}
          checked={selected.includes(String(i))} required={!multiple || (!selected.length && i === 0)}
          onChange={() => choose(String(i))} />
        {option}
      </label>)}
    </div>
  </div>
}

export function Scale({ name, label, partner = false, snore = false }: Field & { partner?: boolean, snore?: boolean }) {
  const { answers, update } = useForm()
  const value = answers[name]
  const skip = partner && answers.skip === 'yes'
  return <div className="field">
    <strong className="required">{label}</strong>
    <div className="scaleValue"><b>{skip ? '–' : value ?? '–'}</b> / 10 · แตะหรือเลื่อนแถบเพื่อเลือก</div>
    <input type="range" name={name} min="0" max="10" aria-label={label} disabled={skip}
      className={value === undefined ? 'untouched' : ''} value={value ?? 5}
      onClick={e => update({ [name]: e.currentTarget.value })}
      onChange={e => update({ [name]: e.target.value })} />
    <div className="spread">{Array.from({ length: 11 }, (_, i) =>
      <button type="button" key={i} disabled={skip} onClick={() => update({ [name]: String(i) })}>{i}</button>)}</div>
    <div className="spread"><span>0 = ไม่มี{snore ? 'เสียงกรน' : 'อาการ'}</span>
      <span>10 = {snore ? 'เสียงกรน' : 'อาการ'}รุนแรงมากที่สุด</span></div>
    {partner && <div className="options"><label>
      <input type="checkbox" checked={skip} onChange={e => update({ skip: e.target.checked ? 'yes' : '', partner: '' })} />
      ไม่มีคู่นอน / คู่นอนไม่ได้ประเมิน
    </label></div>}
  </div>
}
