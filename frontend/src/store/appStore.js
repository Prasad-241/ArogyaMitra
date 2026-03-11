import { create } from 'zustand'

const useAppStore = create((set) => ({
  // Workout
  activeWorkoutPlan: null,
  workoutSessions: [],
  setActiveWorkoutPlan: (plan) => set({ activeWorkoutPlan: plan }),
  setWorkoutSessions: (sessions) => set({ workoutSessions: sessions }),

  // Nutrition
  activeNutritionPlan: null,
  todayMeals: null,
  setActiveNutritionPlan: (plan) => set({ activeNutritionPlan: plan }),
  setTodayMeals: (meals) => set({ todayMeals: meals }),

  // Progress
  progressData: [],
  analytics: null,
  setProgressData: (data) => set({ progressData: data }),
  setAnalytics: (data) => set({ analytics: data }),

  // Health
  latestAssessment: null,
  setLatestAssessment: (data) => set({ latestAssessment: data }),

  // Dashboard
  dashboardStats: null,
  setDashboardStats: (stats) => set({ dashboardStats: stats }),

  // AROMI
  aromiMessages: [],
  addAromiMessage: (msg) => set((state) => ({
    aromiMessages: [...state.aromiMessages, msg]
  })),
  clearAromiMessages: () => set({ aromiMessages: [] }),
}))

export default useAppStore
