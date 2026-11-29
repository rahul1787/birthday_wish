import { useState } from 'react'
import { motion, useAnimation } from 'framer-motion'
import { Unlock } from 'lucide-react'
import { config } from '../config/birthdayConfig'
import Magnetic from './Magnetic'

// Accept the visitor's four-digit DDMM input and compare it with DD/MM in config.
const normalizeBirthday = value => {
  const digits = Array.from(String(value ?? '')).filter(ch => ch >= '0' && ch <= '9').join('')
  if (digits.length !== 4) return ''
  const day = Number(digits.slice(0, 2))
  const month = Number(digits.slice(2, 4))
  if (day < 1 || day > 31 || month < 1 || month > 12) return ''
  return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}`
}
const ease = [0.22, 1, 0.36, 1]
const Letters = ({ text, delay = 0 }) => Array.from(text).map((ch, i) => (
  <motion.span key={i} style={{ display: 'inline-block', whiteSpace: 'pre' }} initial={{ opacity: 0, y: 34, filter: 'blur(12px)' }}
    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: delay + i * 0.055, duration: 1, ease }}>{ch}</motion.span>
))

export default function BirthdayUnlock({ onNext }) {
  const [val, setVal] = useState('')
  const [err, setErr] = useState('')
  const shake = useAnimation()
  const submit = e => {
    e.preventDefault()
    if (normalizeBirthday(val) && normalizeBirthday(val) === normalizeBirthday(config.birthday)) { onNext(); return }
    setErr(val.trim() ? 'Not quite—check the date once and try again 💛' : 'Enter the birthday date to unlock your surprise 💛')
    shake.start({ x: [0, -14, 14, -10, 10, 0], transition: { duration: 0.5 } })
  }
  return (
    <div className="stack center">
      <h1 className="display gold-text unlock-title" aria-label="Heyy Sathh....!">
        <Letters text="Heyy Sathh....!" delay={0.4} />{' '}
        <motion.span className="heart" initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.5, type: 'spring' }}>❤️</motion.span>
      </h1>
      <motion.p className="lead" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5, duration: 1.2 }}>
        A little surprise is waiting for you...
      </motion.p>
      <motion.form className="glass card" onSubmit={submit} initial={{ opacity: 0, y: 50, rotateX: 18 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: 1.8, duration: 1, ease }}>
        <p className="hint">Enter your birthday to unlock the surprise.</p>
        <motion.input animate={shake} className="field" value={val} onChange={e => { setVal(Array.from(e.target.value).filter(ch => ch >= '0' && ch <= '9').join('').slice(0, 4)); setErr('') }}
          placeholder="DDMM" inputMode="numeric" maxLength={4} aria-label="Birthday in DDMM" autoFocus />
        <span className="underline" />
        <div className="err" role="alert">{err}</div>
        <Magnetic type="submit"><Unlock size={16} /> Unlock</Magnetic>
      </motion.form>
    </div>
  )
}
