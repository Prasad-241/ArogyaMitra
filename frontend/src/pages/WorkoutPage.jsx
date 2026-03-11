import { useState, useEffect } from 'react'
import { Dumbbell, Play, CheckCircle, Loader2, Youtube, ChevronDown, ChevronUp, RefreshCw } from 'lucide-react'
import { workoutsAPI } from '../api/services'
import useAppStore from '../store/appStore'
import useAuthStore from '../store/authStore'
import toast from 'react-hot-toast'

const GOALS = ['weight_loss', 'muscle_gain', 'endurance', 'flexibility', 'general_fitness']
const LEVELS = ['beginner', 'intermediate', 'advanced']
const TYPES = ['home', 'gym', 'outdoor', 'travel']

export default function WorkoutPage() {
  const { user } = useAuthStore()
  const { activeWorkoutPlan, setActiveWorkoutPlan } = useAppStore()
  const [generating, setGenerating] = useState(false)
  const [form, setForm] = useState({
    fitness_goal: user?.fitness_goal || 'general_fitness',
    fitness_level: user?.fitness_level || 'beginner',
    workout_type: user?.workout_preference || 'home',
    duration_minutes: user?.available_minutes || 30,
    context_override: '',
  })
  const [expandedDay, setExpandedDay] = useState(0)
  const [completedDays, setCompletedDays] = useState(new Set())

  useEffect(() => {
    workoutsAPI.getActive()
      .then(r => setActiveWorkoutPlan(r.data))
      .catch(() => {})
    workoutsAPI.getSessions()
      .then(r => {
        const done = new Set(r.data.map(s => s.day_number))
        setCompletedDays(done)
      })
      .catch(() => {})
  }, [])

  const generate = async () => {
    setGenerating(true)
    try {
      const payload = { ...form }
      if (!payload.context_override) delete payload.context_override
      const { data } = await workoutsAPI.generate(payload)
      setActiveWorkoutPlan(data)
      toast.success('7-day workout plan generated! 💪')
    } catch (e) {
      toast.error('Failed to generate plan. Check your API key.')
    } finally {
      setGenerating(false)
    }
  }

  const markComplete = async (day) => {
    if (!activeWorkoutPlan) return
    try {
      await workoutsAPI.completeSession({
        plan_id: activeWorkoutPlan.id,
        day_number: day.day,
        duration_actual: day.total_duration_minutes,
      })
      setCompletedDays(prev => new Set([...prev, day.day]))
      toast.success(`Day ${day.day} completed! +10 charity points 🎉`)
    } catch {
      toast.error('Failed to mark as complete')
    }
  }

  const days = activeWorkoutPlan?.days_plan?.days || []

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Dumbbell size={22} className="text-primary-600" /> Workouts
        </h1>
      </div>

      {/* Generate form */}
      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-4">Generate New Plan</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Goal</label>
            <select value={form.fitness_goal} onChange={e => setForm({...form, fitness_goal: e.target.value})} className="input-field text-xs">
              {GOALS.map(g => <option key={g} value={g}>{g.replace('_', ' ')}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Level</label>
            <select value={form.fitness_level} onChange={e => setForm({...form, fitness_level: e.target.value})} className="input-field text-xs">
              {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Type</label>
            <select value={form.workout_type} onChange={e => setForm({...form, workout_type: e.target.value})} className="input-field text-xs">
              {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Minutes/day</label>
            <input type="number" min={10} max={120} value={form.duration_minutes} onChange={e => setForm({...form, duration_minutes: Number(e.target.value)})} className="input-field text-xs" />
          </div>
        </div>
        <div className="flex gap-3 items-center">
          <div className="flex-1">
            <label className="text-xs text-gray-500 mb-1 block">Context (optional)</label>
            <select value={form.context_override} onChange={e => setForm({...form, context_override: e.target.value})} className="input-field text-xs">
              <option value="">None</option>
              <option value="travel">Traveling</option>
              <option value="injury">Injured/Recovery</option>
              <option value="low_energy">Low Energy</option>
            </select>
          </div>
          <button onClick={generate} disabled={generating} className="btn-primary flex items-center gap-2 mt-5">
            {generating ? <><Loader2 size={16} className="animate-spin" /> Generating...</> : <><RefreshCw size={16} /> Generate Plan</>}
          </button>
        </div>
      </div>

      {/* Plan */}
      {days.length > 0 && (
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-1">{activeWorkoutPlan?.title}</h2>
          <p className="text-xs text-gray-500 mb-4">{activeWorkoutPlan?.workout_type} • {activeWorkoutPlan?.duration_minutes} min/day</p>

          <div className="space-y-3">
            {days.map((day, idx) => (
              <div key={idx} className="border border-gray-100 rounded-xl overflow-hidden">
                <button
                  onClick={() => setExpandedDay(expandedDay === idx ? -1 : idx)}
                  className="w-full flex items-center gap-3 p-4 text-left hover:bg-gray-50 transition-colors"
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                    completedDays.has(day.day) ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {completedDays.has(day.day) ? '✓' : day.day}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{day.title}</p>
                    <p className="text-xs text-gray-500">{day.focus} • {day.total_duration_minutes} min</p>
                  </div>
                  {expandedDay === idx ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                </button>

                {expandedDay === idx && (
                  <div className="px-4 pb-4 space-y-4 bg-gray-50">
                    {day.warmup?.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Warm-up</p>
                        <div className="flex flex-wrap gap-2">
                          {day.warmup.map((w, i) => <span key={i} className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full">{w}</span>)}
                        </div>
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Exercises</p>
                      <div className="space-y-2">
                        {day.exercises?.map((ex, i) => (
                          <div key={i} className="bg-white rounded-lg p-3 flex items-center gap-3">
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">{ex.name}</p>
                              <p className="text-xs text-gray-500 mt-0.5">
                                {ex.sets && `${ex.sets} sets`} {ex.reps && `× ${ex.reps}`}
                                {ex.duration_seconds && ` • ${ex.duration_seconds}s`}
                                {ex.rest_seconds && ` • ${ex.rest_seconds}s rest`}
                              </p>
                              {ex.muscle_group && <p className="text-xs text-primary-600 mt-0.5">{ex.muscle_group}</p>}
                            </div>
                            {ex.youtube_url && (
                              <a href={ex.youtube_url} target="_blank" rel="noopener noreferrer" className="flex-shrink-0">
                                <Youtube size={18} className="text-red-500 hover:text-red-600" />
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                    {day.tip && (
                      <div className="bg-primary-50 rounded-lg p-3">
                        <p className="text-xs text-primary-700">💡 {day.tip}</p>
                      </div>
                    )}
                    {!completedDays.has(day.day) && (
                      <button onClick={() => markComplete(day)} className="btn-primary w-full flex items-center justify-center gap-2">
                        <CheckCircle size={16} /> Mark Day {day.day} Complete
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {days.length === 0 && !generating && (
        <div className="card text-center py-12">
          <Dumbbell size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No workout plan yet. Generate one above!</p>
        </div>
      )}
    </div>
  )
}
