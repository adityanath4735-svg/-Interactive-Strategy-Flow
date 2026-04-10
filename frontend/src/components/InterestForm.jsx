import { useMemo, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { apiPost } from '../api/client'

export function InterestForm({ selectedStep, onDone }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const selectedStepId = selectedStep?.id || ''

  const canSubmit = useMemo(() => {
    return name.trim().length > 0 && email.trim().length > 0 && selectedStepId.length > 0
  }, [name, email, selectedStepId])

  const mutation = useMutation({
    mutationFn: () => apiPost('/api/interest', { name, email, selectedStepId }),
    onSuccess: () => onDone?.(),
  })

  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault()
        if (!canSubmit || mutation.isPending) return
        mutation.mutate()
      }}
    >
      <div className="formRow">
        <label className="label">
          Name
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            autoComplete="name"
          />
        </label>
        <label className="label">
          Email
          <input
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            autoComplete="email"
            inputMode="email"
          />
        </label>
      </div>

      <div className="selectedStepPill" style={{ borderColor: selectedStep?.accent }}>
        <div className="pillLabel">Selected step</div>
        <div className="pillValue">
          {selectedStep ? `${selectedStep.title}` : 'Select a step first'}
        </div>
      </div>

      {mutation.isError ? (
        <div className="feedback error" role="alert">
          {mutation.error?.message || 'Something went wrong. Please try again.'}
        </div>
      ) : null}
      {mutation.isSuccess ? (
        <div className="feedback success" role="status">
          Submitted. We’ll reach out shortly.
        </div>
      ) : null}

      <div className="formActions">
        <button className="primaryButton" type="submit" disabled={!canSubmit || mutation.isPending}>
          {mutation.isPending ? 'Sending…' : "I'm Interested"}
        </button>
      </div>
    </form>
  )
}

