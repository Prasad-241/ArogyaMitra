import { useState, useEffect } from 'react'
import { UtensilsCrossed, Loader2, RefreshCw, ChevronDown, ChevronUp, Droplets } from 'lucide-react'
import { nutritionAPI } from '../api/services'
import useAppStore from '../store/appStore'
import useAuthStore from '../store/authStore'
import toast from 'react-hot-toast'

const CUISINE = ['Indian', 'Mediterranean', 'Continental', 'Asian', 'Mixed']
const DIET_TYPES = ['vegetarian', 'vegan', 'non-vegetarian', 'eggetarian']
const ALLERGIES = ['peanuts', 'lactose', 'gluten', 'shellfish', 'soy', 'eggs', 'tree nuts']

function MacroBar({ label, value, total, color }) {
  const pct = total ? Math.min((value / total) * 100, 100) : 0
  return (
    <div>
      <div className="flex justify-between text-xs text-gray-500 mb-1">
        <span>{label}</span><span>{value}g</span>
      </div>
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export default function NutritionPage() {
  const { user } = useAuthStore()
  const { activeNutritionPlan, setActiveNutritionPlan } = useAppStore()
  const [generating, setGenerating] = useState(false)
  const [form, setForm] = useState({
    calorie_target: user?.daily_calorie_target || 1800,
    cuisine_preference: 'Indian',
    diet_type: 'vegetarian',
    allergies: [],
  })
  const [expandedDay, setExpandedDay] = useState(0)

  useEffect(() => {
    nutritionAPI.getActive().then(r => setActiveNutritionPlan(r.data)).catch(() => {})
  }, [])

  const toggleAllergy = (a) => {
    setForm(f => ({
      ...f,
      allergies: f.allergies.includes(a) ? f.allergies.filter(x => x !== a) : [...f.allergies, a]
    }))
  }

  const generate = async () => {
    setGenerating(true)
    try {
      const { data } = await nutritionAPI.generate(form)
      setActiveNutritionPlan(data)
      toast.success('7-day meal plan generated! 🥗')
    } catch {
      toast.error('Failed to generate plan.')
    } finally {
      setGenerating(false)
    }
  }

  const days = activeNutritionPlan?.days_plan?.days || []

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
        <UtensilsCrossed size={22} className="text-orange-500" /> Nutrition
      </h1>

      {/* Form */}
      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-4">Generate Meal Plan</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Daily Calories</label>
            <input type="number" min={1000} max={5000} step={50} value={form.calorie_target}
              onChange={e => setForm({...form, calorie_target: Number(e.target.value)})} className="input-field text-xs" />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Cuisine</label>
            <select value={form.cuisine_preference} onChange={e => setForm({...form, cuisine_preference: e.target.value})} className="input-field text-xs">
              {CUISINE.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Diet Type</label>
            <select value={form.diet_type} onChange={e => setForm({...form, diet_type: e.target.value})} className="input-field text-xs">
              {DIET_TYPES.map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
        </div>
        <div className="mb-4">
          <label className="text-xs text-gray-500 mb-2 block">Allergies / Restrictions</label>
          <div className="flex flex-wrap gap-2">
            {ALLERGIES.map(a => (
              <button key={a} onClick={() => toggleAllergy(a)}
                className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                  form.allergies.includes(a) ? 'bg-red-100 border-red-300 text-red-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}>
                {a}
              </button>
            ))}
          </div>
        </div>
        <button onClick={generate} disabled={generating} className="btn-primary flex items-center gap-2">
          {generating ? <><Loader2 size={16} className="animate-spin" /> Generating...</> : <><RefreshCw size={16} /> Generate Plan</>}
        </button>
      </div>

      {/* Plan */}
      {days.length > 0 && (
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-1">{activeNutritionPlan?.title}</h2>
          <p className="text-xs text-gray-500 mb-4">{activeNutritionPlan?.diet_type} • {activeNutritionPlan?.calorie_target} kcal/day • {activeNutritionPlan?.cuisine_preference}</p>

          <div className="space-y-3">
            {days.map((day, idx) => (
              <div key={idx} className="border border-gray-100 rounded-xl overflow-hidden">
                <button
                  onClick={() => setExpandedDay(expandedDay === idx ? -1 : idx)}
                  className="w-full flex items-center gap-3 p-4 text-left hover:bg-gray-50"
                >
                  <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {day.day}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Day {day.day}</p>
                    <p className="text-xs text-gray-500">{day.total_calories} kcal • P:{day.total_protein_g}g C:{day.total_carbs_g}g F:{day.total_fat_g}g</p>
                  </div>
                  {expandedDay === idx ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                </button>

                {expandedDay === idx && (
                  <div className="px-4 pb-4 bg-gray-50 space-y-3">
                    <div className="grid grid-cols-3 gap-2">
                      <MacroBar label="Protein" value={day.total_protein_g} total={200} color="bg-blue-500" />
                      <MacroBar label="Carbs" value={day.total_carbs_g} total={300} color="bg-orange-400" />
                      <MacroBar label="Fat" value={day.total_fat_g} total={80} color="bg-yellow-400" />
                    </div>
                    {['breakfast', 'mid_morning_snack', 'lunch', 'evening_snack', 'dinner'].map(mealKey => {
                      const meal = day[mealKey]
                      if (!meal) return null
                      return (
                        <div key={mealKey} className="bg-white rounded-lg p-3">
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-semibold text-gray-500 uppercase">{mealKey.replace(/_/g, ' ')}</p>
                            <span className="text-xs text-gray-400">{meal.calories} kcal</span>
                          </div>
                          <p className="text-sm font-medium text-gray-900 mt-1">{meal.name}</p>
                          {meal.ingredients?.length > 0 && (
                            <p className="text-xs text-gray-400 mt-1">{meal.ingredients.slice(0, 3).join(', ')}{meal.ingredients.length > 3 ? '...' : ''}</p>
                          )}
                        </div>
                      )
                    })}
                    {day.hydration_tip && (
                      <div className="flex items-center gap-2 text-xs text-blue-600 bg-blue-50 rounded-lg p-2">
                        <Droplets size={14} /> {day.hydration_tip}
                      </div>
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
          <UtensilsCrossed size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No meal plan yet. Generate one above!</p>
        </div>
      )}
    </div>
  )
}
