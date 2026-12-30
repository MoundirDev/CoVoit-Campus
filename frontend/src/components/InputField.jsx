import { useId, useState } from 'react'
import Icon from './Icon'

export default function InputField({ icon, label, type = 'text', ...props }) {
  const id = useId()
  const [show, setShow] = useState(false)
  const isPassword = type === 'password'

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-xs leading-4 font-medium">
        {label}
      </label>
      <span className="relative flex items-center">
        <span className="pointer-events-none absolute left-3 text-muted">
          <Icon name={icon} />
        </span>
        <input
          {...props}
          id={id}
          type={isPassword && show ? 'text' : type}
          required
          className="h-[43px] w-full min-w-0 rounded-xl border border-line bg-white pr-[42px] pl-10 text-sm transition placeholder:text-[#89919a] focus:border-primary focus:ring-3 focus:ring-primary/15"
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow(!show)}
            aria-label={show ? 'Hide password' : 'Show password'}
            className="absolute right-1.5 grid size-8 place-items-center rounded-md text-muted hover:text-ink"
          >
            <Icon name={show ? 'visibilityOff' : 'visibility'} />
          </button>
        )}
      </span>
    </div>
  )
}
