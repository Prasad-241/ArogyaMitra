import { useState } from 'react'
import { User, Save, Loader2 } from 'lucide-react'
import { usersAPI } from '../api/services'
import useAuthStore from '../store/authStore'
import toast from 'react-hot-toast'

const GOALS = ['weight_loss', 'muscle_gain', 'endurance', 'flexibility', 'general_fitness']
const LEVELS = ['beginner', 'intermediate', 'advanced']
const PREFS = ['home', 'gym', 'outdoor']

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    age: user?.age || '',
    gender: user?.gender || '',
    height_cm: user?.height_cm || '',
    weight_kg: user?.weight_kg || '',
    fitness_goal: user?.fitness_goal || 'general_fitness',
    fitness_level: user?.fitness_level || 'beginner',
    workout_preference: user?.workout_preference || 'home',
    available_minutes: user?.available_minutes || 30,
    daily_calorie_target: user?.daily_calorie_target || '',
    medical_conditions: user?.medical_conditions || '',
  })

  const save = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {}
      Object.entries(form).forEach(([k, v]) => { if (v !== '') payload[k] = v })
      const { data } = await usersAPI.updateProfile(payload)
      updateUser(data)
      toast.success('Profile updated!')
    } catch {
      toast.error('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const bmi = form.height_cm && form.weight_kg
    ? (form.weight_kg / Math.pow(form.height_cm / 100, 2)).toFixed(1)
    : null

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
        <User size={22} className="text-gray-600" /> Profile
      </h1>

      {bmi && (
        <div className="bg-primary-50 border border-primary-100 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-primary-800">Your BMI</p>
            <p className="text-xs text-primary-600">Based on height & weight</p>
          </div>
          <p className="text-3xl font-bold text-primary-700">{bmi}</p>
        </div>
      )}

      <form onSubmit={save} className="card space-y-5">
        <h2 className="font-semibold text-gray-900">Personal Information</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="text-xs text-gray-500 mb-1 block">Full Name</label>
            <input value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} className="input-field" placeholder="Your name" />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Age</label>
            <input type="number" value={form.age} onChange={e => setForm({...form, age: e.target.value})} className="input-field" placeholder="28" />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Gender</label>
            <select value={form.gender} onChange={e => setForm({...form, gender: e.target.value})} className="input-field">
              <option value="">Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Height (cm)</label>
            <input type="number" value={form.height_cm} onChange={e => setForm({...form, height_cm: e.target.value})} className="input-field" placeholder="175" />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Weight (kg)</label>
            <input type="number" step="0.1" value={form.weight_kg} onChange={e => setForm({...form, weight_kg: e.target.value})} className="input-field" placeholder="70" />
          </div>
        </div>

        <h2 className="font-semibold text-gray-900 pt-2">Fitness Preferences</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Fitness Goal</label>
            <select value={form.fitness_goal} onChange={e => setForm({...form, fitness_goal: e.target.value})} className="input-field">
              {GOALS.map(g => <option key={g} value={g}>{g.replace('_', ' ')}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Fitness Level</label>
            <select value={form.fitness_level} onChange={e => setForm({...form, fitness_level: e.target.value})} className="input-field">
              {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Workout Preference</label>
            <select value={form.workout_preference} onChange={e => setForm({...form, workout_preference: e.target.value})} className="input-field">
              {PREFS.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Available Minutes/Day</label>
            <input type="number" value={form.available_minutes} onChange={e => setForm({...form, available_minutes: e.target.value})} className="input-field" placeholder="30" />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Daily Calorie Target</label>
            <input type="number" value={form.daily_calorie_target} onChange={e => setForm({...form, daily_calorie_target: e.target.value})} className="input-field" placeholder="1800" />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Medical Conditions</label>
            <input value={form.medical_conditions} onChange={e => setForm({...form, medical_conditions: e.target.value})} className="input-field" placeholder="None" />
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          Save Profile
        </button>
      </form>
    </div>
  )
}
