import { authService } from './services/authService.js'
import { profileService } from './services/profileService.js'
import { Auth } from './components/Auth.js'
import { Profile } from './components/Profile.js'
import { Appointments } from './components/Appointments.js'

class App {
  constructor() {
    this.init()
  }

  async init() {
    const { user } = await authService.getCurrentUser()
    
    if (!user) {
      this.showAuth()
    } else {
      await this.showDashboard(user)
    }
  }

  showAuth() {
    document.getElementById('auth-container').style.display = 'block'
    document.getElementById('main-container').style.display = 'none'
    new Auth('auth-container')
  }

  async showDashboard(user) {
    const { data: profile } = await profileService.getProfile(user.id)
    
    if (!profile) {
      alert('Erreur lors du chargement du profil')
      await authService.signOut()
      window.location.reload()
      return
    }

    document.getElementById('auth-container').style.display = 'none'
    document.getElementById('main-container').style.display = 'block'
    
    document.getElementById('user-name').textContent = `${profile.prenom} ${profile.nom}`
    
    // Logout
    document.getElementById('logout-btn').addEventListener('click', async () => {
      await authService.signOut()
      window.location.reload()
    })

    // Initialiser les composants
    new Profile('profile-section', user, profile)
    new Appointments('appointments-section', user, profile)
  }
}

// Démarrer l'application
new App()