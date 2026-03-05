'use client'

import { useState } from 'react'
import { useForm, useFieldArray, SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { DemoWrapper } from '@/components/ui'

// ─── Schemas ────────────────────────────────────────────────────────────────

const registrationSchema = z.object({
  username: z.string().min(3, 'Min 3 characters').max(20, 'Max 20 characters'),
  email:    z.string().email('Invalid email'),
  password: z.string().min(8, 'Min 8 characters')
    .regex(/[A-Z]/, 'Need at least one uppercase letter')
    .regex(/[0-9]/, 'Need at least one number'),
  confirmPassword: z.string(),
  age: z.coerce.number().min(18, 'Must be 18+').max(120, 'Invalid age'),
  website: z.string().url('Invalid URL').optional().or(z.literal('')),
  role: z.enum(['dev', 'designer', 'pm', 'other']),
  acceptTerms: z.literal(true, { errorMap: () => ({ message: 'You must accept the terms' }) }),
}).refine(d => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

type RegistrationForm = z.infer<typeof registrationSchema>

const teamSchema = z.object({
  teamName: z.string().min(2, 'Min 2 characters'),
  members: z.array(z.object({
    name:  z.string().min(1, 'Name required'),
    email: z.string().email('Invalid email'),
    role:  z.string().min(1, 'Role required'),
  })).min(1, 'At least one member required'),
})

type TeamForm = z.infer<typeof teamSchema>

// Step 1 / Step 2 schemas for wizard
const step1Schema = z.object({
  firstName: z.string().min(1, 'Required'),
  lastName:  z.string().min(1, 'Required'),
  email:     z.string().email('Invalid email'),
})
const step2Schema = z.object({
  company:  z.string().min(1, 'Required'),
  position: z.string().min(1, 'Required'),
  yearsExp: z.coerce.number().min(0).max(50),
})

type Step1Data = z.infer<typeof step1Schema>
type Step2Data = z.infer<typeof step2Schema>

// ─── Components ─────────────────────────────────────────────────────────────

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="mt-1 text-xs text-red-400">{message}</p>
}

function Label({ children }: { children: React.ReactNode }) {
  return <label className="block text-sm font-medium text-gray-300 mb-1">{children}</label>
}

// ─── Demo 1: Registration Form ───────────────────────────────────────────────

function RegistrationDemo() {
  const [submitted, setSubmitted] = useState<RegistrationForm | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting, isDirty, isValid, dirtyFields },
  } = useForm<RegistrationForm>({
    resolver: zodResolver(registrationSchema),
    mode: 'onChange',
    defaultValues: { role: 'dev', acceptTerms: undefined },
  })

  const password = watch('password', '')

  const onSubmit: SubmitHandler<RegistrationForm> = async (data) => {
    await new Promise(r => setTimeout(r, 800)) // simulate API call
    setSubmitted(data)
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-400">
        Full registration form with Zod schema validation, cross-field validation
        (password match), and real-time error feedback.
      </p>

      {submitted ? (
        <div className="bg-green-900/30 border border-green-700/50 rounded-lg p-4">
          <p className="text-green-400 font-semibold mb-2">✅ Registration successful!</p>
          <pre className="text-xs text-green-300 overflow-auto">
            {JSON.stringify({ ...submitted, password: '***', confirmPassword: '***' }, null, 2)}
          </pre>
          <button onClick={() => { setSubmitted(null); reset() }}
            className="mt-3 text-xs text-green-400 underline">
            Reset
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {/* Username */}
            <div>
              <Label>Username {dirtyFields.username && <span className="text-green-400">✓</span>}</Label>
              <input {...register('username')}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm
                           focus:outline-none focus:border-blue-500 text-gray-100"
                placeholder="cool_dev" />
              <FieldError message={errors.username?.message} />
            </div>

            {/* Age */}
            <div>
              <Label>Age</Label>
              <input {...register('age')} type="number"
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm
                           focus:outline-none focus:border-blue-500 text-gray-100"
                placeholder="25" />
              <FieldError message={errors.age?.message} />
            </div>
          </div>

          {/* Email */}
          <div>
            <Label>Email</Label>
            <input {...register('email')} type="email"
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm
                         focus:outline-none focus:border-blue-500 text-gray-100"
              placeholder="you@example.com" />
            <FieldError message={errors.email?.message} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Password */}
            <div>
              <Label>Password</Label>
              <input {...register('password')} type="password"
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm
                           focus:outline-none focus:border-blue-500 text-gray-100"
                placeholder="••••••••" />
              <FieldError message={errors.password?.message} />
              {/* Password strength indicator */}
              {password && (
                <div className="mt-1 flex gap-1">
                  {[/[a-z]/, /[A-Z]/, /[0-9]/, /.{8,}/].map((r, i) => (
                    <div key={i}
                      className={`h-1 flex-1 rounded-full ${r.test(password) ? 'bg-green-500' : 'bg-gray-700'}`} />
                  ))}
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <Label>Confirm Password</Label>
              <input {...register('confirmPassword')} type="password"
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm
                           focus:outline-none focus:border-blue-500 text-gray-100"
                placeholder="••••••••" />
              <FieldError message={errors.confirmPassword?.message} />
            </div>
          </div>

          {/* Website */}
          <div>
            <Label>Website (optional)</Label>
            <input {...register('website')}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm
                         focus:outline-none focus:border-blue-500 text-gray-100"
              placeholder="https://yoursite.com" />
            <FieldError message={errors.website?.message} />
          </div>

          {/* Role */}
          <div>
            <Label>Role</Label>
            <select {...register('role')}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm
                         focus:outline-none focus:border-blue-500 text-gray-100">
              <option value="dev">Developer</option>
              <option value="designer">Designer</option>
              <option value="pm">Product Manager</option>
              <option value="other">Other</option>
            </select>
          </div>

          {/* Accept Terms */}
          <div className="flex items-start gap-2">
            <input {...register('acceptTerms')} type="checkbox" id="terms"
              className="mt-0.5 accent-blue-500" />
            <label htmlFor="terms" className="text-sm text-gray-400">
              I accept the <span className="text-blue-400 underline cursor-pointer">terms and conditions</span>
            </label>
          </div>
          <FieldError message={errors.acceptTerms?.message} />

          <div className="flex items-center gap-4">
            <button type="submit" disabled={isSubmitting || !isValid}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500
                         text-white font-medium py-2 px-6 rounded-lg transition-colors text-sm">
              {isSubmitting ? 'Submitting...' : 'Register'}
            </button>
            <span className="text-xs text-gray-500">
              isDirty: <span className={isDirty ? 'text-yellow-400' : 'text-gray-600'}>{String(isDirty)}</span>
              &nbsp;| isValid: <span className={isValid ? 'text-green-400' : 'text-red-400'}>{String(isValid)}</span>
            </span>
          </div>
        </form>
      )}
    </div>
  )
}

// ─── Demo 2: useFieldArray (Dynamic Fields) ──────────────────────────────────

function FieldArrayDemo() {
  const [result, setResult] = useState<TeamForm | null>(null)

  const { register, control, handleSubmit, formState: { errors } } =
    useForm<TeamForm>({
      resolver: zodResolver(teamSchema),
      defaultValues: { teamName: '', members: [{ name: '', email: '', role: '' }] },
    })

  const { fields, append, remove } = useFieldArray({ control, name: 'members' })

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-400">
        <code className="text-amber-400">useFieldArray</code> lets you manage
        dynamic lists of fields — add, remove, and reorder dynamically.
      </p>

      {result ? (
        <div className="bg-green-900/30 border border-green-700/50 rounded-lg p-4">
          <p className="text-green-400 font-semibold mb-2">✅ Team created!</p>
          <pre className="text-xs text-green-300">{JSON.stringify(result, null, 2)}</pre>
          <button onClick={() => setResult(null)} className="mt-2 text-xs text-green-400 underline">Reset</button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(d => setResult(d))} className="space-y-4">
          <div>
            <Label>Team Name</Label>
            <input {...register('teamName')}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm
                         focus:outline-none focus:border-blue-500 text-gray-100" />
            <FieldError message={errors.teamName?.message} />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-300">Members</span>
              <button type="button"
                onClick={() => append({ name: '', email: '', role: '' })}
                className="text-xs bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 border
                           border-blue-700/50 px-3 py-1 rounded-lg transition-colors">
                + Add Member
              </button>
            </div>

            {fields.map((field, index) => (
              <div key={field.id} className="bg-gray-900/60 border border-gray-700/60 rounded-lg p-3 space-y-2">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-500">Member #{index + 1}</span>
                  {fields.length > 1 && (
                    <button type="button" onClick={() => remove(index)}
                      className="text-xs text-red-400 hover:text-red-300">
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <input {...register(`members.${index}.name`)} placeholder="Name"
                      className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs
                                 focus:outline-none focus:border-blue-500 text-gray-100" />
                    <FieldError message={errors.members?.[index]?.name?.message} />
                  </div>
                  <div>
                    <input {...register(`members.${index}.email`)} placeholder="Email"
                      className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs
                                 focus:outline-none focus:border-blue-500 text-gray-100" />
                    <FieldError message={errors.members?.[index]?.email?.message} />
                  </div>
                  <div>
                    <input {...register(`members.${index}.role`)} placeholder="Role"
                      className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs
                                 focus:outline-none focus:border-blue-500 text-gray-100" />
                    <FieldError message={errors.members?.[index]?.role?.message} />
                  </div>
                </div>
              </div>
            ))}
            {typeof errors.members?.message === 'string' && (
              <FieldError message={errors.members.message} />
            )}
          </div>

          <button type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg text-sm">
            Create Team
          </button>
        </form>
      )}
    </div>
  )
}

// ─── Demo 3: Multi-step Wizard ───────────────────────────────────────────────

function WizardDemo() {
  const [step, setStep] = useState(1)
  const [step1Data, setStep1Data] = useState<Step1Data | null>(null)
  const [done, setDone] = useState(false)

  const form1 = useForm<Step1Data>({ resolver: zodResolver(step1Schema), mode: 'onChange' })
  const form2 = useForm<Step2Data>({ resolver: zodResolver(step2Schema), mode: 'onChange' })

  const handleStep1: SubmitHandler<Step1Data> = (data) => {
    setStep1Data(data)
    setStep(2)
  }

  const handleStep2: SubmitHandler<Step2Data> = async (data) => {
    await new Promise(r => setTimeout(r, 600))
    console.log('Full submission:', { ...step1Data, ...data })
    setDone(true)
  }

  if (done) return (
    <div className="bg-green-900/30 border border-green-700/50 rounded-lg p-4 text-center">
      <p className="text-2xl mb-2">🎉</p>
      <p className="text-green-400 font-semibold">Profile complete!</p>
      <button onClick={() => { setDone(false); setStep(1); form1.reset(); form2.reset(); setStep1Data(null) }}
        className="mt-3 text-sm text-green-400 underline">Start over</button>
    </div>
  )

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-400">
        Multi-step forms keep each step&apos;s validation isolated. Each step is a
        separate <code className="text-amber-400">useForm</code> instance.
      </p>

      {/* Progress */}
      <div className="flex gap-2 items-center">
        {[1, 2].map(n => (
          <div key={n} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
              ${step === n ? 'bg-blue-600 text-white' : step > n ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-400'}`}>
              {step > n ? '✓' : n}
            </div>
            <span className={`text-sm ${step >= n ? 'text-gray-200' : 'text-gray-500'}`}>
              {n === 1 ? 'Personal Info' : 'Professional'}
            </span>
            {n < 2 && <div className={`w-12 h-0.5 ${step > n ? 'bg-green-600' : 'bg-gray-700'}`} />}
          </div>
        ))}
      </div>

      {step === 1 && (
        <form onSubmit={form1.handleSubmit(handleStep1)} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>First Name</Label>
              <input {...form1.register('firstName')}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm
                           focus:outline-none focus:border-blue-500 text-gray-100" />
              <FieldError message={form1.formState.errors.firstName?.message} />
            </div>
            <div>
              <Label>Last Name</Label>
              <input {...form1.register('lastName')}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm
                           focus:outline-none focus:border-blue-500 text-gray-100" />
              <FieldError message={form1.formState.errors.lastName?.message} />
            </div>
          </div>
          <div>
            <Label>Email</Label>
            <input {...form1.register('email')} type="email"
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm
                         focus:outline-none focus:border-blue-500 text-gray-100" />
            <FieldError message={form1.formState.errors.email?.message} />
          </div>
          <button type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg text-sm">
            Next →
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={form2.handleSubmit(handleStep2)} className="space-y-3">
          <div>
            <Label>Company</Label>
            <input {...form2.register('company')}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm
                         focus:outline-none focus:border-blue-500 text-gray-100" />
            <FieldError message={form2.formState.errors.company?.message} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Position</Label>
              <input {...form2.register('position')}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm
                           focus:outline-none focus:border-blue-500 text-gray-100" />
              <FieldError message={form2.formState.errors.position?.message} />
            </div>
            <div>
              <Label>Years of Experience</Label>
              <input {...form2.register('yearsExp')} type="number"
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm
                           focus:outline-none focus:border-blue-500 text-gray-100" />
              <FieldError message={form2.formState.errors.yearsExp?.message} />
            </div>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setStep(1)}
              className="bg-gray-700 hover:bg-gray-600 text-gray-200 font-medium py-2 px-6 rounded-lg text-sm">
              ← Back
            </button>
            <button type="submit" disabled={form2.formState.isSubmitting}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 text-white font-medium py-2 px-6 rounded-lg text-sm">
              {form2.formState.isSubmitting ? 'Saving...' : 'Complete'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}

// ─── Code Snippets ───────────────────────────────────────────────────────────

const snippets = {
  schema: `// 1. Define Zod schema
const loginSchema = z.object({
  email:    z.string().email('Invalid email'),
  password: z.string().min(8, 'Min 8 chars'),
})

// 2. Infer TypeScript type
type LoginForm = z.infer<typeof loginSchema>`,

  useForm: `// 3. Wire up react-hook-form with zodResolver
const {
  register,          // connects <input> to the form
  handleSubmit,      // wraps your submit handler with validation
  watch,             // subscribe to field values in real-time
  setValue,          // programmatically set field value
  reset,             // reset to default values
  formState: {
    errors,          // validation errors keyed by field
    isSubmitting,    // true while handleSubmit promise is pending
    isDirty,         // any field changed from defaultValues?
    isValid,         // all fields pass validation?
    dirtyFields,     // which fields are dirty
    touchedFields,   // which fields were touched
  },
} = useForm<LoginForm>({
  resolver: zodResolver(loginSchema),
  mode: 'onChange',  // validate on each keystroke
})`,

  jsx: `// 4. Connect to JSX
<form onSubmit={handleSubmit(onSubmit)}>
  <input {...register('email')} type="email" />
  {errors.email && <p>{errors.email.message}</p>}

  <input {...register('password')} type="password" />
  {errors.password && <p>{errors.password.message}</p>}

  <button type="submit" disabled={isSubmitting}>
    {isSubmitting ? 'Loading...' : 'Login'}
  </button>
</form>`,

  fieldArray: `// Dynamic field arrays
const { fields, append, remove, move } =
  useFieldArray({ control, name: 'items' })

// In JSX:
{fields.map((field, index) => (
  <div key={field.id}>     {/* always use field.id as key */}
    <input {...register(\`items.\${index}.name\`)} />
    <button onClick={() => remove(index)}>Remove</button>
  </div>
))}
<button onClick={() => append({ name: '' })}>Add</button>`,

  advancedZod: `// Advanced Zod patterns
z.string().url().optional().or(z.literal(''))
z.coerce.number().min(0)          // coerce string → number
z.enum(['admin', 'user'])         // union of literals
z.discriminatedUnion('type', [    // conditional shape
  z.object({ type: z.literal('card'), cardNumber: z.string() }),
  z.object({ type: z.literal('paypal'), email: z.string() }),
])

// Cross-field validation with .refine()
schema.refine(d => d.password === d.confirm, {
  message: "Passwords don't match",
  path: ['confirm'],           // attach error to specific field
})

// Transform values before validation
z.string().transform(s => s.trim().toLowerCase())`,
}

// ─── Edit code strings ────────────────────────────────────────────────────────

const registrationEditCode = `
function validate(values) {
  const errs = {}
  if (!values.username || values.username.length < 3) errs.username = 'Min 3 characters'
  if (!values.email || !/\\S+@\\S+\\.\\S+/.test(values.email)) errs.email = 'Invalid email'
  if (!values.password || values.password.length < 8)    errs.password = 'Min 8 characters'
  if (values.password !== values.confirm)                 errs.confirm  = 'Passwords must match'
  if (!values.terms)                                      errs.terms    = 'Must accept terms'
  return errs
}

function App() {
  const [values, setValues] = useState({ username: '', email: '', password: '', confirm: '', terms: false })
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(null)

  const set = (field) => (e) => setValues(v => ({ ...v, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = validate(values)
    setErrors(errs)
    if (Object.keys(errs).length === 0) setSubmitted(values)
  }

  const inp = (field) => ({
    value: values[field],
    onChange: set(field),
    style: { width: '100%', background: '#1e293b', border: \`1px solid \${errors[field] ? '#ef4444' : '#334155'}\`, borderRadius: 6, padding: '6px 10px', color: '#e2e8f0', fontSize: 13, boxSizing: 'border-box' }
  })

  if (submitted) return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, background: '#0f172a' }}>
      <div style={{ background: '#052e16', border: '1px solid #14532d', borderRadius: 8, padding: 16 }}>
        <p style={{ color: '#4ade80', fontWeight: 600, marginBottom: 8 }}>✅ Registered!</p>
        <pre style={{ fontSize: 12, color: '#86efac' }}>{JSON.stringify({ ...submitted, password: '***' }, null, 2)}</pre>
        <button onClick={() => setSubmitted(null)} style={{ marginTop: 8, fontSize: 12, color: '#4ade80', background: 'transparent', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>Reset</button>
      </div>
    </div>
  )

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, background: '#0f172a', color: '#e2e8f0' }}>
      <h3 style={{ color: '#f59e0b', marginBottom: 12 }}>Registration (useState validation)</h3>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div>
            <label style={{ fontSize: 12, color: '#94a3b8' }}>Username</label>
            <input {...inp('username')} placeholder="cool_dev" />
            {errors.username && <p style={{ fontSize: 11, color: '#f87171', marginTop: 2 }}>{errors.username}</p>}
          </div>
          <div>
            <label style={{ fontSize: 12, color: '#94a3b8' }}>Email</label>
            <input {...inp('email')} type="email" placeholder="you@example.com" />
            {errors.email && <p style={{ fontSize: 11, color: '#f87171', marginTop: 2 }}>{errors.email}</p>}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div>
            <label style={{ fontSize: 12, color: '#94a3b8' }}>Password</label>
            <input {...inp('password')} type="password" placeholder="min 8 chars" />
            {errors.password && <p style={{ fontSize: 11, color: '#f87171', marginTop: 2 }}>{errors.password}</p>}
          </div>
          <div>
            <label style={{ fontSize: 12, color: '#94a3b8' }}>Confirm Password</label>
            <input {...inp('confirm')} type="password" placeholder="repeat password" />
            {errors.confirm && <p style={{ fontSize: 11, color: '#f87171', marginTop: 2 }}>{errors.confirm}</p>}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input type="checkbox" id="terms" checked={values.terms} onChange={set('terms')} />
          <label htmlFor="terms" style={{ fontSize: 13, color: '#94a3b8' }}>Accept terms & conditions</label>
        </div>
        {errors.terms && <p style={{ fontSize: 11, color: '#f87171' }}>{errors.terms}</p>}
        <button type="submit" style={{ background: '#d97706', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 20px', cursor: 'pointer', fontWeight: 600, alignSelf: 'flex-start' }}>
          Register
        </button>
      </form>
    </div>
  )
}
render(<App />)
`

const fieldArrayEditCode = `
function App() {
  const [teamName, setTeamName] = useState('')
  const [members, setMembers] = useState([{ name: '', email: '', role: '' }])
  const [result, setResult]   = useState(null)

  const updateMember = (i, field) => (e) =>
    setMembers(prev => prev.map((m, idx) => idx === i ? { ...m, [field]: e.target.value } : m))
  const addMember    = () => setMembers(prev => [...prev, { name: '', email: '', role: '' }])
  const removeMember = (i) => setMembers(prev => prev.filter((_, idx) => idx !== i))

  const inp = { background: '#1e293b', border: '1px solid #334155', borderRadius: 4, padding: '5px 8px', color: '#e2e8f0', fontSize: 12, width: '100%', boxSizing: 'border-box' }

  if (result) return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, background: '#0f172a' }}>
      <div style={{ background: '#052e16', border: '1px solid #14532d', borderRadius: 8, padding: 16 }}>
        <p style={{ color: '#4ade80', fontWeight: 600, marginBottom: 8 }}>✅ Team created!</p>
        <pre style={{ fontSize: 11, color: '#86efac' }}>{JSON.stringify(result, null, 2)}</pre>
        <button onClick={() => setResult(null)} style={{ marginTop: 8, fontSize: 12, color: '#4ade80', background: 'transparent', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>Reset</button>
      </div>
    </div>
  )

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, background: '#0f172a', color: '#e2e8f0' }}>
      <h3 style={{ color: '#f59e0b', marginBottom: 12 }}>Dynamic Field Array</h3>
      <form onSubmit={e => { e.preventDefault(); setResult({ teamName, members }) }} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div>
          <label style={{ fontSize: 12, color: '#94a3b8' }}>Team Name</label>
          <input value={teamName} onChange={e => setTeamName(e.target.value)} style={{ ...inp, marginTop: 4, fontSize: 13, padding: '6px 10px' }} placeholder="Awesome Team" />
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>Members ({members.length})</span>
            <button type="button" onClick={addMember} style={{ fontSize: 11, background: '#1d4ed8', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 10px', cursor: 'pointer' }}>+ Add</button>
          </div>
          {members.map((m, i) => (
            <div key={i} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, padding: 10, marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 11, color: '#64748b' }}>Member #{i + 1}</span>
                {members.length > 1 && <button type="button" onClick={() => removeMember(i)} style={{ fontSize: 11, color: '#f87171', background: 'transparent', border: 'none', cursor: 'pointer' }}>Remove</button>}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                <input value={m.name}  onChange={updateMember(i, 'name')}  style={inp} placeholder="Name" />
                <input value={m.email} onChange={updateMember(i, 'email')} style={inp} placeholder="Email" />
                <input value={m.role}  onChange={updateMember(i, 'role')}  style={inp} placeholder="Role" />
              </div>
            </div>
          ))}
        </div>
        <button type="submit" style={{ background: '#d97706', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 20px', cursor: 'pointer', fontWeight: 600, alignSelf: 'flex-start' }}>Create Team</button>
      </form>
    </div>
  )
}
render(<App />)
`

const wizardEditCode = `
function App() {
  const [step,  setStep]  = useState(1)
  const [step1, setStep1] = useState({ firstName: '', lastName: '', email: '' })
  const [step2, setStep2] = useState({ company: '', position: '', years: '' })
  const [done,  setDone]  = useState(false)

  const upd1 = (f) => (e) => setStep1(v => ({ ...v, [f]: e.target.value }))
  const upd2 = (f) => (e) => setStep2(v => ({ ...v, [f]: e.target.value }))
  const inp = { background: '#1e293b', border: '1px solid #334155', borderRadius: 6, padding: '6px 10px', color: '#e2e8f0', fontSize: 13, width: '100%', boxSizing: 'border-box' }

  if (done) return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, background: '#0f172a', textAlign: 'center' }}>
      <p style={{ fontSize: 32, marginBottom: 8 }}>🎉</p>
      <p style={{ color: '#4ade80', fontWeight: 600, fontSize: 16 }}>Profile complete!</p>
      <button onClick={() => { setDone(false); setStep(1) }}
        style={{ marginTop: 12, fontSize: 13, color: '#4ade80', background: 'transparent', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>
        Start over
      </button>
    </div>
  )

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, background: '#0f172a', color: '#e2e8f0' }}>
      <h3 style={{ color: '#f59e0b', marginBottom: 12 }}>Multi-step Wizard</h3>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
        {[1, 2].map(n => (
          <Fragment key={n}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, background: step > n ? '#16a34a' : step === n ? '#d97706' : '#374151', color: '#fff' }}>
              {step > n ? '✓' : n}
            </div>
            <span style={{ fontSize: 12, color: step >= n ? '#e2e8f0' : '#64748b' }}>{n === 1 ? 'Personal Info' : 'Professional'}</span>
            {n < 2 && <div style={{ flex: 1, height: 2, background: step > n ? '#16a34a' : '#374151' }} />}
          </Fragment>
        ))}
      </div>
      {step === 1 && (
        <form onSubmit={e => { e.preventDefault(); setStep(2) }} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div><label style={{ fontSize: 12, color: '#94a3b8' }}>First Name</label><input style={{ ...inp, marginTop: 3 }} value={step1.firstName} onChange={upd1('firstName')} required /></div>
            <div><label style={{ fontSize: 12, color: '#94a3b8' }}>Last Name</label><input style={{ ...inp, marginTop: 3 }} value={step1.lastName} onChange={upd1('lastName')} required /></div>
          </div>
          <div><label style={{ fontSize: 12, color: '#94a3b8' }}>Email</label><input style={{ ...inp, marginTop: 3 }} value={step1.email} onChange={upd1('email')} type="email" required /></div>
          <button type="submit" style={{ background: '#d97706', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 20px', cursor: 'pointer', fontWeight: 600, alignSelf: 'flex-start' }}>Next →</button>
        </form>
      )}
      {step === 2 && (
        <form onSubmit={e => { e.preventDefault(); setDone(true) }} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div><label style={{ fontSize: 12, color: '#94a3b8' }}>Company</label><input style={{ ...inp, marginTop: 3 }} value={step2.company} onChange={upd2('company')} required /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div><label style={{ fontSize: 12, color: '#94a3b8' }}>Position</label><input style={{ ...inp, marginTop: 3 }} value={step2.position} onChange={upd2('position')} required /></div>
            <div><label style={{ fontSize: 12, color: '#94a3b8' }}>Years Exp.</label><input style={{ ...inp, marginTop: 3 }} value={step2.years} onChange={upd2('years')} type="number" min="0" required /></div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" onClick={() => setStep(1)} style={{ background: '#374151', color: '#e2e8f0', border: 'none', borderRadius: 8, padding: '8px 20px', cursor: 'pointer' }}>← Back</button>
            <button type="submit" style={{ background: '#d97706', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 20px', cursor: 'pointer', fontWeight: 600 }}>Complete</button>
          </div>
        </form>
      )}
    </div>
  )
}
render(<App />)
`

// ─── Main Page ───────────────────────────────────────────────────────────────

const sections = [
  {
    id: 'registration',
    title: '1. Registration Form',
    subtitle: 'useForm · zodResolver · formState · cross-field validation',
    content: <DemoWrapper title="Registration Form" editCode={registrationEditCode}><RegistrationDemo /></DemoWrapper>,
  },
  {
    id: 'field-array',
    title: '2. Dynamic Fields (useFieldArray)',
    subtitle: 'append · remove · move · swap',
    content: <DemoWrapper title="Dynamic Field Array" editCode={fieldArrayEditCode}><FieldArrayDemo /></DemoWrapper>,
  },
  {
    id: 'wizard',
    title: '3. Multi-step Wizard',
    subtitle: 'Multiple useForm instances · step isolation',
    content: <DemoWrapper title="Multi-step Wizard" editCode={wizardEditCode}><WizardDemo /></DemoWrapper>,
  },
]

const codeCards = [
  { title: 'Zod Schema', code: snippets.schema,     lang: 'TypeScript' },
  { title: 'useForm API', code: snippets.useForm,   lang: 'TypeScript' },
  { title: 'JSX Wiring', code: snippets.jsx,        lang: 'TSX' },
  { title: 'useFieldArray', code: snippets.fieldArray, lang: 'TSX' },
  { title: 'Advanced Zod', code: snippets.advancedZod, lang: 'TypeScript' },
]

export default function FormsPage() {
  const [activeSection, setActiveSection] = useState('registration')
  const [activeCode, setActiveCode] = useState(0)

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-4xl">📋</span>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs text-amber-400 font-mono bg-amber-400/10 px-2 py-0.5 rounded">MODULE 11</span>
                <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded">Intermediate → Advanced</span>
              </div>
              <h1 className="text-3xl font-bold text-white">React Hook Form + Zod</h1>
            </div>
          </div>
          <p className="text-gray-400 max-w-3xl">
            React Hook Form provides performant, flexible forms with minimal re-renders.
            Zod provides TypeScript-first schema validation. Together they&apos;re the
            gold standard for type-safe form handling in React.
          </p>
          <div className="flex gap-2 mt-3 flex-wrap">
            {['react-hook-form', 'zod', '@hookform/resolvers', 'useFieldArray', 'zodResolver'].map(t => (
              <span key={t} className="text-xs text-amber-400 bg-amber-400/10 border border-amber-700/30 px-2 py-0.5 rounded-full">{t}</span>
            ))}
          </div>
        </div>

        {/* Why RHF over controlled? */}
        <div className="mb-8 bg-blue-900/20 border border-blue-700/30 rounded-xl p-5">
          <h3 className="text-blue-400 font-semibold mb-2">Why React Hook Form?</h3>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-gray-300 font-medium mb-1">🚀 Performance</p>
              <p className="text-gray-400">Uncontrolled inputs by default — no re-render on every keystroke. Only re-renders when errors change.</p>
            </div>
            <div>
              <p className="text-gray-300 font-medium mb-1">🔷 Type Safety</p>
              <p className="text-gray-400">Full TypeScript support. Zod schema infers your form type — no duplicate type definitions.</p>
            </div>
            <div>
              <p className="text-gray-300 font-medium mb-1">⚡ DX</p>
              <p className="text-gray-400">One hook call sets up registration, validation, errors, and submit handling. Works with any UI library.</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Left: live demos */}
          <div className="col-span-12 lg:col-span-7 space-y-4">
            {/* Section tabs */}
            <div className="flex gap-2 flex-wrap">
              {sections.map(s => (
                <button key={s.id} onClick={() => setActiveSection(s.id)}
                  className={`px-3 py-1.5 rounded-lg text-sm transition-colors
                    ${activeSection === s.id
                      ? 'bg-amber-600 text-white'
                      : 'bg-gray-800 text-gray-400 hover:text-gray-200'}`}>
                  {s.title}
                </button>
              ))}
            </div>

            {sections.map(s => s.id === activeSection && (
              <div key={s.id} className="bg-gray-900/60 border border-amber-700/30 rounded-xl p-6">
                <h2 className="text-white font-bold text-lg">{s.title}</h2>
                <p className="text-xs text-amber-400 mb-4 font-mono">{s.subtitle}</p>
                {s.content}
              </div>
            ))}
          </div>

          {/* Right: code */}
          <div className="col-span-12 lg:col-span-5 space-y-4">
            <div className="flex gap-2 flex-wrap">
              {codeCards.map((c, i) => (
                <button key={i} onClick={() => setActiveCode(i)}
                  className={`px-2.5 py-1 rounded text-xs transition-colors
                    ${activeCode === i
                      ? 'bg-amber-600/90 text-white'
                      : 'bg-gray-800 text-gray-400 hover:text-gray-200'}`}>
                  {c.title}
                </button>
              ))}
            </div>
            <div className="bg-gray-900/80 border border-gray-700/60 rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 bg-gray-800/60 border-b border-gray-700/40">
                <span className="text-xs text-gray-400">{codeCards[activeCode].title}</span>
                <span className="text-xs text-amber-400 font-mono">{codeCards[activeCode].lang}</span>
              </div>
              <pre className="p-4 text-xs text-green-300 overflow-auto leading-relaxed whitespace-pre-wrap">
                {codeCards[activeCode].code}
              </pre>
            </div>

            {/* Zod reference */}
            <div className="bg-gray-900/60 border border-gray-700/40 rounded-xl p-4">
              <h4 className="text-sm font-semibold text-amber-400 mb-3">Zod Quick Reference</h4>
              <div className="space-y-1.5 text-xs font-mono">
                {[
                  ['z.string()', 'string'],
                  ['z.number()', 'number'],
                  ['z.boolean()', 'boolean'],
                  ['z.date()', 'Date'],
                  ['z.enum([…])', '\'a\'|\'b\'|…'],
                  ['z.array(schema)', 'T[]'],
                  ['z.object({…})', 'shape'],
                  ['.optional()', 'T | undefined'],
                  ['.nullable()', 'T | null'],
                  ['.default(val)', 'uses val if undefined'],
                  ['.transform(fn)', 'T → U'],
                  ['.refine(fn, msg)', 'custom validation'],
                  ['z.infer<typeof s>', 'extract TS type'],
                ].map(([method, desc]) => (
                  <div key={method} className="flex gap-2">
                    <span className="text-amber-400 w-36 shrink-0">{method}</span>
                    <span className="text-gray-400">{desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
