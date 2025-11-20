import { supabase } from '../config/supabase.js'

export const appointmentService = {
  async createAppointment(appointmentData) {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .insert([appointmentData])
        .select()
        .single()

      if (error) throw error
      return { data, error: null }
    } catch (error) {
      return { data: null, error: error.message }
    }
  },

  async getAppointments(userId, role) {
    try {
      let query = supabase
        .from('appointments')
        .select(`
          *,
          patient:patient_id(nom, prenom, telephone, photo_url),
          medecin:medecin_id(nom, prenom, telephone, photo_url)
        `)
        .order('date_rdv', { ascending: true })

      if (role === 'patient') {
        query = query.eq('patient_id', userId)
      } else if (role === 'medecin') {
        query = query.eq('medecin_id', userId)
      }

      const { data, error } = await query

      if (error) throw error
      return { data, error: null }
    } catch (error) {
      return { data: null, error: error.message }
    }
  },

  async updateAppointmentStatus(appointmentId, status) {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .update({ statut: status, updated_at: new Date().toISOString() })
        .eq('id', appointmentId)
        .select()
        .single()

      if (error) throw error
      return { data, error: null }
    } catch (error) {
      return { data: null, error: error.message }
    }
  },

  async deleteAppointment(appointmentId) {
    try {
      const { error } = await supabase
        .from('appointments')
        .delete()
        .eq('id', appointmentId)

      if (error) throw error
      return { error: null }
    } catch (error) {
      return { error: error.message }
    }
  }
}