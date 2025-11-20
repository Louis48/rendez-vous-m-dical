import { authService } from '../services/authService.js'

export class Auth {
  constructor(containerId) {
    this.container = document.getElementById(containerId)
    this.render()
  }

  render() {
    this.container.innerHTML = `
      <div class="auth-wrapper">
        <div class="auth-card">
          <div class="auth-header">
            <h1>🏥 Rendez-vous Médical</h1>
            <p>Gestion simplifiée de vos rendez-vous médicaux</p>
          </div>
          
          <div class="auth-tabs">
            <button class="tab-btn active" data-tab="signin">Connexion</button>
            <button class="tab-btn" data-tab="signup">Inscription</button>
          </div>

          <div id="signin-form" class="auth-form active">
            <h2>Connexion</h2>
            <form id="signin">
              <div class="form-group">
                <label>Email</label>
                <input type="email" name="email" required>
              </div>
              <div class="form-group">
                <label>Mot de passe</label>
                <input type="password" name="password" required>
              </div>
              <button type="submit" class="btn btn-primary btn-full">Se connecter</button>
            </form>
          </div>

          <div id="signup-form" class="auth-form">
            <h2>Inscription</h2>
            <form id="signup">
              <div class="form-group">
                <label>Rôle *</label>
                <select name="role" required>
                  <option value="">Sélectionnez un rôle</option>
                  <option value="patient">Patient</option>
                  <option value="medecin">Médecin</option>
                </select>
              </div>
              
              <div class="form-row">
                <div class="form-group">
                  <label>Nom *</label>
                  <input type="text" name="nom" required>
                </div>
                <div class="form-group">
                  <label>Prénom *</label>
                  <input type="text" name="prenom" required>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label>Téléphone *</label>
                  <input type="tel" name="telephone" required>
                </div>
                <div class="form-group">
                  <label>Genre *</label>
                  <select name="genre" required>
                    <option value="">Sélectionnez</option>
                    <option value="homme">Homme</option>
                    <option value="femme">Femme</option>
                    <option value="autre">Autre</option>
                  </select>
                </div>
              </div>

              <div class="form-group">
                <label>Email *</label>
                <input type="email" name="email" required>
              </div>

              <div class="form-group">
                <label>Mot de passe *</label>
                <input type="password" name="password" required minlength="6">
              </div>

              <div class="form-group">
                <label>Photo de profil</label>
                <div class="file-input-wrapper">
                  <input type="file" name="photo" accept="image/*" id="photo-input">
                  <label for="photo-input" class="file-label">
                    <span id="file-name">Choisir une photo...</span>
                  </label>
                </div>
                <div id="photo-preview"></div>
              </div>

              <button type="submit" class="btn btn-primary btn-full">S'inscrire</button>
            </form>
          </div>

          <div id="auth-message" class="message"></div>
        </div>
      </div>
    `

    this.attachEventListeners()
  }

  attachEventListeners() {
    // Tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'))
        document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'))
        
        e.target.classList.add('active')
        const tab = e.target.dataset.tab
        document.getElementById(`${tab}-form`).classList.add('active')
        this.clearMessage()
      })
    })

    // Photo preview
    const photoInput = document.getElementById('photo-input')
    if (photoInput) {
      photoInput.addEventListener('change', (e) => {
        const file = e.target.files[0]
        const fileName = document.getElementById('file-name')
        const preview = document.getElementById('photo-preview')
        
        if (file) {
          fileName.textContent = file.name
          const reader = new FileReader()
          reader.onload = (e) => {
            preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`
          }
          reader.readAsDataURL(file)
        }
      })
    }

    // Sign in
    document.getElementById('signin').addEventListener('submit', async (e) => {
      e.preventDefault()
      const formData = new FormData(e.target)
      const email = formData.get('email')
      const password = formData.get('password')

      this.showMessage('Connexion en cours...', 'info')

      const { data, error } = await authService.signIn(email, password)
      
      if (error) {
        this.showMessage(error, 'error')
      } else {
        this.showMessage('Connexion réussie !', 'success')
        window.location.reload()
      }
    })

    // Sign up
    document.getElementById('signup').addEventListener('submit', async (e) => {
      e.preventDefault()
      const formData = new FormData(e.target)
      
      const userData = {
        role: formData.get('role'),
        nom: formData.get('nom'),
        prenom: formData.get('prenom'),
        telephone: formData.get('telephone'),
        genre: formData.get('genre'),
        email: formData.get('email'),
        password: formData.get('password'),
        photo: formData.get('photo')
      }

      this.showMessage('Inscription en cours...', 'info')

      const { data, error } = await authService.signUp(userData)
      
      if (error) {
        this.showMessage(error, 'error')
      } else {
        this.showMessage('Inscription réussie ! Vérifiez votre email pour confirmer votre compte.', 'success')
        setTimeout(() => {
          document.querySelector('[data-tab="signin"]').click()
        }, 2000)
      }
    })
  }

  showMessage(message, type) {
    const messageDiv = document.getElementById('auth-message')
    messageDiv.textContent = message
    messageDiv.className = `message message-${type}`
    messageDiv.style.display = 'block'
  }

  clearMessage() {
    const messageDiv = document.getElementById('auth-message')
    messageDiv.style.display = 'none'
  }
}