import { useState, useEffect } from 'react'
import { Heart, Loader2, Activity, Moon, Droplets, Brain } from 'lucide-react'
import { healthAPI } from '../api/services'
import useAppStore from '../store/appStore'
import toast from 'react-hot-toast'

export default function HealthPage() {
  const { latestAssessment, setLatestAssessment } = useAppStore()
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    resting_heart_rate: '',
    blood_pressure_systolic: '',
    blood_pressure_diastolic: '',
    stress_level: 5,
    sleep_hours: 7,
    water_intake_liters: 2,
    medical_conditions: '',
    current_medications: '',
    injury_notes: '',
  })

  useEffect(() => {
    healthAPI.getLatest().then(r => setLatestAssessment(r.data)).catch(() => {})
  }, [])

  const submit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const payload = {}
      Object.entries(form).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) payload[k] = v
      })
      const { data } = await healthAPI.assess(payload)
      setLatestAssessment(data)
      toast.success('Health assessment complete! 🏥')
    } catch {
      toast.error('Assessment failed.')
    } finally {
      setSubmitting(false)
    }
  }

  const bmiColor = (cat) => {
    if (!cat) return 'text-gray-700'
    if (cat === 'Normal') return 'text-primary-600'
    if (cat === 'Underweight') return 'text-blue-600'
    return 'text-red-600'
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
        <Heart size={22} className="text-red-500" /> Health Assessment
      </h1>

      {/* Latest results */}
      {latestAssessment && (
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">Your Latest Assessment</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
            {latestAssessment.bmi && (
              <div className="text-center p-3 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-500">BMI</p>
                <p className={`text-2xl font-bold mt-1 ${bmiColor(latestAssessment.bmi_category)}`}>{latestAssessment.bmi}</p>
                <p className="text-xs text-gray-500">{latestAssessment.bmi_category}</p>
              </div>
            )}
            {latestAssessment.resting_heart_rate && (
              <div className="text-center p-3 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-500">Heart Rate</p>
                <p className="text-2xl font-bold mt-1 text-red-500">{latestAssessment.resting_heart_rate}</p>
                <p className="text-xs text-gray-500">bpm</p>
              </div>
            )}
            {latestAssessment.sleep_hours && (
              <div className="text-center p-3 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-500">Sleep</p>
                <p className="text-2xl font-bold mt-1 text-blue-500">{latestAssessment.sleep_hours}h</p>
                <p className="text-xs text-gray-500">per night</p>
              </div>
            )}
            {latestAssessment.stress_level && (
              <div className="text-center p-3 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-500">Stress</p>
                <p className="text-2xl font-bold mt-1 text-orange-500">{latestAssessment.stress_level}/10</p>
                <p className="text-xs text-gray-500">level</p>
              </div>
            )}
          </div>

          {latestAssessment.ai_recommendations && (
            <div className="bg-primary-50 rounded-xl p-4">
              <p className="text-sm font-semibold text-primary-800 mb-2">🤖 AI Health Recommendations</p>
              <p className="text-sm text-primary-700 whitespace-pre-line">{latestAssessment.ai_recommendations}</p>
            </div>
          )}
        </div>
      )}

      {/* Assessment form */}
      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-4">New Assessment</h2>
        <form onSubmit={submit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-gray-500 mb-1 flex items-center gap-1"><Activity size={12} /> Heart Rate (bpm)</label>
              <input type="number" value={form.resting_heart_rate} onChange={e => setForm({...form, resting_heart_rate: e.target.value})} className="input-field" placeholder="72" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">BP Systolic</label>
              <input type="number" value={form.blood_pressure_systolic} onChange={e => setForm({...form, blood_pressure_systolic: e.target.value})} className="input-field" placeholder="120" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">BP Diastolic</label>
              <input type="number" value={form.blood_pressure_diastolic} onChange={e => setForm({...form, blood_pressure_diastolic: e.target.value})} className="input-field" placeholder="80" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-gray-500 mb-1 flex items-center gap-1"><Brain size={12} /> Stress Level: {form.stress_level}/10</label>
              <input type="range" min={1} max={10} value={form.stress_level} onChange={e => setForm({...form, stress_level: Number(e.target.value)})} className="w-full accent-primary-600" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 flex items-center gap-1"><Moon size={12} /> Sleep Hours: {form.sleep_hours}h</label>
              <input type="range" min={3} max={12} step={0.5} value={form.sleep_hours} onChange={e => setForm({...form, sleep_hours: Number(e.target.value)})} className="w-full accent-blue-500" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 flex items-center gap-1"><Droplets size={12} /> Water: {form.water_intake_liters}L</label>
              <input type="range" min={0.5} max={5} step={0.5} value={form.water_intake_liters} onChange={e => setForm({...form, water_intake_liters: Number(e.target.value)})} className="w-full accent-cyan-500" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Medical Conditions</label>
              <textarea value={form.medical_conditions} onChange={e => setForm({...form, medical_conditions: e.target.value})} className="input-field resize-none" rows={2} placeholder="e.g. Diabetes, Hypertension..." />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Injury Notes</label>
              <textarea value={form.injury_notes} onChange={e => setForm({...form, injury_notes: e.target.value})} className="input-field resize-none" rows={2} placeholder="e.g. Knee pain, shoulder sprain..." />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary flex items-center gap-2">
            {submitting ? <><Loader2 size={16} className="animate-spin" /> Analyzing...</> : <><Heart size={16} /> Get AI Health Insights</>}
          </button>
        </form>
      </div>
    </div>
  )
}
