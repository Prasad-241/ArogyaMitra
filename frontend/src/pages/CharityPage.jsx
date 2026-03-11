import { useState, useEffect } from 'react'
import { Gift, Heart, Loader2, Trophy, Star } from 'lucide-react'
import { charityAPI } from '../api/services'
import useAuthStore from '../store/authStore'
import toast from 'react-hot-toast'

export default function CharityPage() {
  const { user, updateUser } = useAuthStore()
  const [charities, setCharities] = useState([])
  const [donations, setDonations] = useState(null)
  const [selected, setSelected] = useState('')
  const [points, setPoints] = useState(100)
  const [donating, setDonating] = useState(false)

  useEffect(() => {
    charityAPI.getCharities().then(r => setCharities(r.data.charities)).catch(() => {})
    charityAPI.getMyDonations().then(r => setDonations(r.data)).catch(() => {})
  }, [])

  const donate = async () => {
    if (!selected) return toast.error('Please select a charity')
    if (points < 100) return toast.error('Minimum 100 points')
    if ((user?.charity_points || 0) < points) return toast.error('Not enough points')

    setDonating(true)
    try {
      const { data } = await charityAPI.donate({ points, charity_name: selected })
      toast.success(data.message)
      updateUser({ charity_points: data.remaining_points, total_donations: data.total_donated })
      charityAPI.getMyDonations().then(r => setDonations(r.data)).catch(() => {})
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Donation failed')
    } finally {
      setDonating(false)
    }
  }

  const amountFromPoints = (pts) => (pts / 100).toFixed(2)

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
        <Gift size={22} className="text-purple-500" /> Charity Gamification
      </h1>

      {/* Points balance */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-500 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-purple-200 text-sm">Your Charity Points</p>
            <p className="text-4xl font-bold mt-1">{user?.charity_points || 0}</p>
            <p className="text-purple-200 text-sm mt-1">= ₹{amountFromPoints(user?.charity_points || 0)} donation value</p>
          </div>
          <Trophy size={48} className="text-purple-300" />
        </div>
        <div className="mt-4 flex gap-4 text-sm">
          <div>
            <p className="text-purple-200">Total Donated</p>
            <p className="font-semibold">₹{(user?.total_donations || 0).toFixed(2)}</p>
          </div>
          <div>
            <p className="text-purple-200">How to earn</p>
            <p className="font-semibold">+10 pts per workout</p>
          </div>
        </div>
      </div>

      {/* Milestones */}
      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Star size={16} className="text-yellow-500" /> Point Milestones</h2>
        <div className="space-y-3">
          {[
            { pts: 100, label: 'First Donation – Complete 10 workouts', done: (user?.charity_points || 0) >= 100 },
            { pts: 500, label: 'Consistency Champ – 50 workouts completed', done: (user?.charity_points || 0) >= 500 },
            { pts: 1000, label: 'Health Hero – 100 workouts completed', done: (user?.charity_points || 0) >= 1000 },
          ].map(m => (
            <div key={m.pts} className={`flex items-center gap-3 p-3 rounded-xl ${m.done ? 'bg-primary-50' : 'bg-gray-50'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${m.done ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
                {m.done ? '✓' : m.pts}
              </div>
              <p className={`text-sm ${m.done ? 'text-primary-700 font-medium' : 'text-gray-600'}`}>{m.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Donate */}
      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Heart size={16} className="text-red-500" /> Make a Donation</h2>
        <div className="space-y-4">
          <div>
            <label className="text-xs text-gray-500 mb-2 block">Select Charity</label>
            <div className="space-y-2">
              {charities.map(c => (
                <label key={c.name} className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                  selected === c.name ? 'border-primary-400 bg-primary-50' : 'border-gray-100 hover:border-gray-200'
                }`}>
                  <input type="radio" name="charity" value={c.name} checked={selected === c.name} onChange={() => setSelected(c.name)} className="mt-0.5 accent-primary-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{c.name}</p>
                    <p className="text-xs text-gray-500">{c.cause}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-500 mb-1 block">Points to donate: {points} (= ₹{amountFromPoints(points)})</label>
            <input type="range" min={100} max={Math.max(100, user?.charity_points || 100)} step={100}
              value={points} onChange={e => setPoints(Number(e.target.value))} className="w-full accent-purple-600" />
          </div>

          <button onClick={donate} disabled={donating || !selected} className="btn-primary flex items-center gap-2">
            {donating ? <Loader2 size={16} className="animate-spin" /> : <Heart size={16} />}
            Donate {points} points (₹{amountFromPoints(points)})
          </button>
        </div>
      </div>

      {/* History */}
      {donations?.donations?.length > 0 && (
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-3">Donation History</h2>
          <div className="space-y-2">
            {donations.donations.map((d, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div>
                  <p className="text-sm font-medium text-gray-900">{d.charity_name}</p>
                  <p className="text-xs text-gray-400">{d.points_used} points • {new Date(d.donated_at).toLocaleDateString()}</p>
                </div>
                <p className="text-sm font-semibold text-primary-600">₹{d.amount_usd?.toFixed(2)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
