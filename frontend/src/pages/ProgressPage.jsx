import { useState, useEffect } from 'react'
import { TrendingUp, Plus, Loader2 } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { progressAPI } from '../api/services'
import useAppStore from '../store/appStore'
import toast from 'react-hot-toast'

export default function ProgressPage() {
  const { analytics, setAnalytics } = useAppStore()
  const [submitting, setSubmitting] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    weight_kg: '',
    body_fat_percent: '',
    muscle_mass_kg: '',
    waist_cm: '',
    workouts_completed: '',
    calories_burned_week: '',
    notes: '',
  })

  useEffect(() => {
    progressAPI.getAnalytics().then(r => setAnalytics(r.data)).catch(() => {})
  }, [])

  const submit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const payload = {}
      Object.entries(form).forEach(([k, v]) => { if (v !== '') payload[k] = v })
      await progressAPI.log(payload)
      toast.success('Progress logged! 📊')
      setShowForm(false)
      setForm({ weight_kg: '', body_fat_percent: '', muscle_mass_kg: '', waist_cm: '', workouts_completed: '', calories_burned_week: '', notes: '' })
      progressAPI.getAnalytics().then(r => setAnalytics(r.data)).catch(() => {})
    } catch {
      toast.error('Failed to log progress')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <TrendingUp size={22} className="text-blue-500" /> Progress
        </h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Log Progress
        </button>
      </div>

      {/* Stats */}
      {analytics && (
        <div className="grid grid-cols-3 gap-4">
          <div className="card text-center">
            <p className="text-2xl font-bold text-primary-600">{analytics.total_workouts}</p>
            <p className="text-xs text-gray-500 mt-1">Total Workouts</p>
          </div>
          <div className="card text-center">
            <p className="text-2xl font-bold text-purple-600">{analytics.charity_points}</p>
            <p className="text-xs text-gray-500 mt-1">Charity Points</p>
          </div>
          <div className="card text-center">
            <p className="text-2xl font-bold text-accent-500">{analytics.streak}</p>
            <p className="text-xs text-gray-500 mt-1">Day Streak</p>
          </div>
        </div>
      )}

      {/* Weight trend chart */}
      {analytics?.weight_trend?.length > 1 && (
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">Weight Trend (kg)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={analytics.weight_trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={d => d.slice(5)} />
              <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
              <Tooltip formatter={v => [`${v} kg`, 'Weight']} />
              <Line type="monotone" dataKey="weight" stroke="#22c55e" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Calories chart */}
      {analytics?.calories_trend?.length > 1 && (
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">Weekly Calories Burned</h2>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={analytics.calories_trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={d => d.slice(5)} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={v => [`${v} kcal`, 'Calories']} />
              <Line type="monotone" dataKey="calories" stroke="#f97316" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Log form */}
      {showForm && (
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">Log Today's Progress</h2>
          <form onSubmit={submit} className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { key: 'weight_kg', label: 'Weight (kg)', placeholder: '70' },
                { key: 'body_fat_percent', label: 'Body Fat %', placeholder: '20' },
                { key: 'muscle_mass_kg', label: 'Muscle Mass (kg)', placeholder: '30' },
                { key: 'waist_cm', label: 'Waist (cm)', placeholder: '80' },
                { key: 'workouts_completed', label: 'Workouts This Week', placeholder: '3' },
                { key: 'calories_burned_week', label: 'Calories Burned/Week', placeholder: '1500' },
              ].map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label className="text-xs text-gray-500 mb-1 block">{label}</label>
                  <input type="number" step="any" value={form[key]} onChange={e => setForm({...form, [key]: e.target.value})} className="input-field text-sm" placeholder={placeholder} />
                </div>
              ))}
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Notes</label>
              <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="input-field resize-none" rows={2} placeholder="How are you feeling?" />
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={submitting} className="btn-primary flex items-center gap-2">
                {submitting ? <Loader2 size={16} className="animate-spin" /> : null}
                Save Progress
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {!analytics && (
        <div className="card text-center py-12">
          <TrendingUp size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">Start logging your progress to see trends here!</p>
        </div>
      )}
    </div>
  )
}
