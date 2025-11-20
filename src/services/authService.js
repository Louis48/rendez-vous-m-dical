import { supabase } from '../config/supabase.js'

export const authService = {
  async signUp(userData) {
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: userData.email,
        password: userData.password,
        options: {
          data: {
            role: userData.role,
            nom: userData.nom,
            prenom: userData.prenom,
            telephone: userData.telephone,
            genre: userData.genre
          }
        }
      })

      if (authError) throw authError

      // Upload de la photo si fournie
      if (userData.photo && authData.user) {
        const photoUrl = await this.uploadPhoto(authData.user.id, userData.photo)
        
        // Mise à jour du profil avec l'URL de la photo
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ photo_url: photoUrl })
          .eq('id', authData.user.id)

        if (updateError) console.error('Erreur mise à jour photo:', updateError)
      }

      return { data: authData, error: null }
    } catch (error) {
      return { data: null, error: error.message }
    }
  },

  async signIn(email, password) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })
      if (error) throw error
      return { data, error: null }
    } catch (error) {
      return { data: null, error: error.message }
    }
  },

  async signOut() {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      return { error: null }
    } catch (error) {
      return { error: error.message }
    }
  },

  async getCurrentUser() {
    try {
      const { data: { user }, error } = await supabase.auth.getUser()
      if (error) throw error
      return { user, error: null }
    } catch (error) {
      return { user: null, error: error.message }
    }
  },

  async uploadPhoto(userId, file) {
    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${userId}/${Date.now()}.${fileExt}`
      
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: true
        })

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName)

      return publicUrl
    } catch (error) {
      console.error('Erreur upload photo:', error)
      return null
    }
  }
}