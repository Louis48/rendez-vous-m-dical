import { profileService } from '../services/profileService.js'
import { authService } from '../services/authService.js'

export class Profile {
  constructor(containerId, user, profile) {
    this.container = document.getElementById(containerId)
    this.user = user
    this.profile = profile
    this.render()
  }

  render() {
    const photoUrl = this.profile.photo_url || 'https://via.placeholder.com/150'
    
    this.container.innerHTML = `
      <div class="profile-card">
        <div class="profile-header">
          <div class="profile-avatar">
            <img src="${photoUrl}" alt="Photo de profil" id="profile-photo">
            <div class="avatar-overlay">
              <input type="file" id="change-photo" accept="image/*" style="display: none">
              <label for="change-photo" class="change-photo-btn">📷</label>
            </div>
          </div>
          <div class="profile-info">
            <h2>${this.profile.prenom} ${this.profile.nom}</h2>
            <span class="role-badge role-${this.profile.role}">${this.getRoleLabel(this.profile.role)}</span>
          </div>
        </div>

        <div class="profile-details">
          <div class="detail-item">
            <span class="detail-label">📧 Email:</span>
            <span class="detail-value">${this.user.email}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">📞 Téléphone:</span>
            <span class="detail-value">${this.profile.telephone || 'Non renseigné'}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">👤 Genre:</span>
            <span class="detail-value">${this.getGenreLabel(this.profile.genre)}</span>
          </div>
        </div>

        <button id="edit-profile-btn" class="btn btn-primary">Modifier le profil</button>
      </div>

      <div id="edit-profile-modal" class="modal">
        <div class="modal-content">
          <div class="modal-header">
            <h2>Modifier le profil</h2>
            <span class="close-modal">&times;</span>
          </div>
          <form id="edit-profile-form">
            <div class="form-group">
              <label>Nom</label>
              <input type="text" name="nom" value="${this.profile.nom}" required>
            </div>
            <div class="form-group">
              <label>Prénom</label>
              <input type="text" name="prenom" value="${this.profile.prenom}" required>
            </div>
            <div class="form-group">
              <label>Téléphone</label>
              <input type="tel" name="telephone" value="${this.profile.telephone || ''}" required>
            </div>
            <div class="form-group">
              <label>Genre</label>
              <select name="genre" required>
                <option value="homme" ${this.profile.genre === 'homme' ? 'selected' : ''}>Homme</option>
                <option value="femme" ${this.profile.genre === 'femme' ? 'selected' : ''}>Femme</option>
                <option value="autre" ${this.profile.genre === 'autre' ? 'selected' : ''}>Autre</option>
              </select>
            </div>
            <div class="modal-actions">
              <button type="button" class="btn btn-secondary" id="cancel-edit">Annuler</button>
              <button type="submit" class="btn btn-primary">Enregistrer</button>
            </div>
          </form>
        </div>
      </div>
    `

    this.attachEventListeners()
  }

  attachEventListeners() {
    const modal = document.getElementById('edit-profile-modal')
    const editBtn = document.getElementById('edit-profile-btn')
    const closeBtn = document.querySelector('.close-modal')
    const cancelBtn = document.getElementById('cancel-edit')
    const changePhotoInput = document.getElementById('change-photo')

    // Ouvrir modal
    editBtn.addEventListener('click', () => {
      modal.style.display = 'flex'
    })

    // Fermer modal
    const closeModal = () => {
      modal.style.display = 'none'
    }
    closeBtn.addEventListener('click', closeModal)
    cancelBtn.addEventListener('click', closeModal)
    window.addEventListener('click', (e) => {
      if (e.target === modal) closeModal()
    })

    // Changer photo
    changePhotoInput.addEventListener('change', async (e) => {
      const file = e.target.files[0]
      if (file) {
        const photoUrl = await authService.uploadPhoto(this.user.id, file)
        if (photoUrl) {
          await profileService.updateProfile(this.user.id, { photo_url: photoUrl })
          document.getElementById('profile-photo').src = photoUrl
        }
      }
    })

    // Sauvegarder modifications
    document.getElementById('edit-profile-form').addEventListener('submit', async (e) => {
      e.preventDefault()
      const formData = new FormData(e.target)
      
      const updates = {
        nom: formData.get('nom'),
        prenom: formData.get('prenom'),
        telephone: formData.get('telephone'),
        genre: formData.get('genre')
      }

      const { data, error } = await profileService.updateProfile(this.user.id, updates)
      
      if (error) {
        alert('Erreur lors de la mise à jour: ' + error)
      } else {
        this.profile = data
        closeModal()
        this.render()
      }
    })
  }

  getRoleLabel(role) {
    const labels = {
      patient: 'Patient',
      medecin: 'Médecin',
      admin: 'Administrateur'
    }
    return labels[role] || role
  }

  getGenreLabel(genre) {
    const labels = {
      homme: 'Homme',
      femme: 'Femme',
      autre: 'Autre'
    }
    return labels[genre] || 'Non spécifié'
  }
}