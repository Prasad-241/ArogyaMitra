import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Dumbbell, UtensilsCrossed, TrendingUp, Gift, Heart, Zap, Calendar, Target } from 'lucide-react'
import useAuthStore from '../store/authStore'
import useAppStore from '../store/appStore'
import { usersAPI, workoutsAPI, progressAPI } from '../api/services'

function StatCard({ label, value, sub, color, icon: Icon }) {
  return (
    <div className="card">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className={`text-2xl font-bold mt-1 ${color || 'text-gray-900'}`}>{value ?? '–'}</p>
          {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color ? 'bg-primary-50' : 'bg-gray-50'}`}>
          <Icon size={20} className={color || 'text-gray-500'} />
        </div>
      </div>
    </div>
  )
}

function QuickAction({ to, icon: Icon, label, color }) {
  return (
    <Link to={to} className={`card flex flex-col items-center gap-2 py-5 hover:shadow-md transition-shadow cursor-pointer text-center`}>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <span className="text-sm font-medium text-gray-700">{label}</span>
    </Link>
  )
}

export default function Dashboard() {
  const { user } = useAuthStore()
  const { dashboardStats, setDashboardStats, activeWorkoutPlan, setActiveWorkoutPlan } = useAppStore()

  useEffect(() => {
    usersAPI.getDashboardStats().then(r => setDashboardStats(r.data)).catch(() => {})
    workoutsAPI.getActive().then(r => setActiveWorkoutPlan(r.data)).catch(() => {})
  }, [])

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-primary-600 to-green-500 rounded-2xl p-6 text-white">
        <p className="text-primary-100 text-sm">{greeting()},</p>
        <h1 className="text-2xl font-bold mt-1">{user?.full_name || user?.username} 👋</h1>
        <p className="text-primary-100 text-sm mt-2">
          {user?.fitness_goal
            ? `You're on track with your ${user.fitness_goal.replace('_', ' ')} goal!`
            : 'Complete your profile to get personalized recommendations.'}
        </p>
        {!user?.fitness_goal && (
          <Link to="/profile" className="inline-block mt-3 bg-white text-primary-700 text-sm font-medium px-4 py-2 rounded-lg hover:bg-primary-50 transition-colors">
            Complete Profile →
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Workouts Done" value={dashboardStats?.workouts_completed || 0} sub="All time" color="text-primary-600" icon={Dumbbell} />
        <StatCard label="Streak" value={`${dashboardStats?.streak_days || 0}d`} sub="Keep it up!" color="text-accent-500" icon={Zap} />
        <StatCard label="Charity Points" value={dashboardStats?.charity_points || 0} sub="10 pts per workout" color="text-purple-600" icon={Gift} />
        <StatCard label="Total Donated" value={`₹${dashboardStats?.total_donations?.toFixed(2) || '0.00'}`} sub="From fitness goals" icon={Heart} />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-base font-semibold text-gray-900 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <QuickAction to="/workout" icon={Dumbbell} label="Workouts" color="bg-primary-600" />
          <QuickAction to="/nutrition" icon={UtensilsCrossed} label="Nutrition" color="bg-orange-500" />
          <QuickAction to="/health" icon={Heart} label="Health Check" color="bg-red-500" />
          <QuickAction to="/progress" icon={TrendingUp} label="Progress" color="bg-blue-500" />
        </div>
      </div>

      {/* Active workout plan preview */}
      {activeWorkoutPlan && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Active Workout Plan</h2>
            <Link to="/workout" className="text-sm text-primary-600 font-medium">View All →</Link>
          </div>
          <p className="text-sm font-medium text-gray-800">{activeWorkoutPlan.title}</p>
          <p className="text-xs text-gray-500 mt-1">
            {activeWorkoutPlan.workout_type} • {activeWorkoutPlan.duration_minutes} min/day • {activeWorkoutPlan.fitness_level}
          </p>
          <div className="grid grid-cols-7 gap-1 mt-4">
            {activeWorkoutPlan.days_plan?.days?.map((day, i) => (
              <div key={i} className="text-center">
                <div className="w-full aspect-square rounded-lg bg-primary-50 text-primary-700 flex items-center justify-center text-xs font-medium">
                  {i + 1}
                </div>
                <p className="text-xs text-gray-400 mt-1 truncate">D{i+1}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tip */}
      <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex gap-3">
        <Target size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-amber-800">Daily Tip</p>
          <p className="text-sm text-amber-700 mt-0.5">
            Consistency beats intensity. Completing your workout 3-5 days per week, even at lower intensity, produces better long-term results than sporadic intense sessions.
          </p>
        </div>
      </div>
    </div>
  )
}
