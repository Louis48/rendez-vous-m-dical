import { appointmentService } from '../services/appointmentService.js'
import { profileService } from '../services/profileService.js'

export class Appointments {
  constructor(containerId, user, profile) {
    this.container = document.getElementById(containerId)
    this.user = user
    this.profile = profile
    this.appointments = []
    this.medecins = []
    this.init()
  }

  async init() {
    if (this.profile.role === 'patient') {
      await this.loadMedecins()
    }
    await this.loadAppointments()
    this.render()
  }

  async loadMedecins() {
    const { data } = await profileService.getMedecins()
    this.medecins = data || []
  }

  async loadAppointments() {
    const { data } = await appointmentService.getAppointments(this.user.id, this.profile.role)
    this.appointments = data || []
  }

  render() {
    this.container.innerHTML = `
      <div class="appointments-section">
        <div class="section-header">
          <h2>📅 Mes Rendez-vous</h2>
          ${this.profile.role === 'patient' ? '<button id="new-appointment-btn" class="btn btn-primary">Nouveau rendez-vous</button>' : ''}
        </div>

        <div class="appointments-list">
          ${this.appointments.length === 0 ? 
            '<p class="empty-state">Aucun rendez-vous pour le moment</p>' : 
            this.appointments.map(apt => this.renderAppointment(apt)).join('')
          }
        </div>
      </div>

      ${this.profile.role === 'patient' ? this.renderNewAppointmentModal() : ''}
    `

    this.attachEventListeners()
  }

  renderAppointment(apt) {
    const date = new Date(apt.date_rdv)
    const dateStr = date.toLocaleDateString('fr-FR', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
    const timeStr = date.toLocaleTimeString('fr-FR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    })

    const isPatient = this.profile.role === 'patient'
    const otherPerson = isPatient ? apt.medecin : apt.patient
    const statusClass = this.getStatusClass(apt.statut)
    const statusLabel = this.getStatusLabel(apt.statut)

    return `
      <div class="appointment-card ${statusClass}">
        <div class="appointment-header">
          <div class="appointment-person">
            <img src="${otherPerson?.photo_url || 'https://via.placeholder.com/50'}" alt="${otherPerson?.nom}">
            <div>
              <h3>${isPatient ? 'Dr.' : ''} ${otherPerson?.prenom} ${otherPerson?.nom}</h3>
              <p>${otherPerson?.telephone}</p>
            </div>
          </div>
          <span class="status-badge status-${apt.statut}">${statusLabel}</span>
        </div>

        <div class="appointment-details">
          <div class="detail-row">
            <span class="icon">📅</span>
            <span>${dateStr}</span>
          </div>
          <div class="detail-row">
            <span class="icon">🕐</span>
            <span>${timeStr}</span>
          </div>
          <div class="detail-row">
            <span class="icon">📝</span>
            <span>${apt.motif}</span>
          </div>
          ${apt.notes ? `
            <div class="detail-row">
              <span class="icon">💬</span>
              <span>${apt.notes}</span>
            </div>
          ` : ''}
        </div>

        <div class="appointment-actions">
          ${this.renderActions(apt)}
        </div>
      </div>
    `
  }

  renderActions(apt) {
    const isPatient = this.profile.role === 'patient'
    
    if (isPatient && apt.statut === 'en_attente') {
      return `<button class="btn btn-danger btn-sm" data-action="cancel" data-id="${apt.id}">Annuler</button>`
    } else if (!isPatient && apt.statut === 'en_attente') {
      return `
        <button class="btn btn-success btn-sm" data-action="confirm" data-id="${apt.id}">Confirmer</button>
        <button class="btn btn-danger btn-sm" data-action="cancel" data-id="${apt.id}">Refuser</button>
      `
    } else if (!isPatient && apt.statut === 'confirme') {
      return `<button class="btn btn-primary btn-sm" data-action="complete" data-id="${apt.id}">Terminer</button>`
    }
    
    return ''
  }

  renderNewAppointmentModal() {
    return `
      <div id="new-appointment-modal" class="modal">
        <div class="modal-content">
          <div class="modal-header">
            <h2>Nouveau rendez-vous</h2>
            <span class="close-modal">&times;</span>
          </div>
          <form id="new-appointment-form">
            <div class="form-group">
              <label>Médecin *</label>
              <select name="medecin_id" required>
                <option value="">Sélectionnez un médecin</option>
                ${this.medecins.map(m => `
                  <option value="${m.id}">Dr. ${m.prenom} ${m.nom}</option>
                `).join('')}
              </select>
            </div>
            
            <div class="form-group">
              <label>Date *</label>
              <input type="date" name="date" required min="${new Date().toISOString().split('T')[0]}">
            </div>
            
            <div class="form-group">
              <label>Heure *</label>
              <input type="time" name="time" required>
            </div>
            
            <div class="form-group">
              <label>Motif de consultation *</label>
              <textarea name="motif" required rows="3" placeholder="Décrivez brièvement le motif de votre consultation..."></textarea>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn btn-secondary" id="cancel-appointment">Annuler</button>
              <button type="submit" class="btn btn-primary">Prendre rendez-vous</button>
            </div>
          </form>
        </div>
      </div>
    `
  }

  attachEventListeners() {
    // Modal nouveau RDV
    const modal = document.getElementById('new-appointment-modal')
    const newBtn = document.getElementById('new-appointment-btn')
    
    if (newBtn) {
      newBtn.addEventListener('click', () => {
        modal.style.display = 'flex'
      })

      const closeBtn = modal.querySelector('.close-modal')
      const cancelBtn = document.getElementById('cancel-appointment')
      
      const closeModal = () => {
        modal.style.display = 'none'
      }
      
      closeBtn.addEventListener('click', closeModal)
      cancelBtn.addEventListener('click', closeModal)
      window.addEventListener('click', (e) => {
        if (e.target === modal) closeModal()
      })

      // Soumettre nouveau RDV
      document.getElementById('new-appointment-form').addEventListener('submit', async (e) => {
        e.preventDefault()
        const formData = new FormData(e.target)
        
        const dateTime = `${formData.get('date')}T${formData.get('time')}:00`
        
        const appointmentData = {
          patient_id: this.user.id,
          medecin_id: formData.get('medecin_id'),
          date_rdv: dateTime,
          motif: formData.get('motif'),
          statut: 'en_attente'
        }

        const { data, error } = await appointmentService.createAppointment(appointmentData)
        
        if (error) {
          alert('Erreur: ' + error)
        } else {
          closeModal()
          await this.loadAppointments()
          this.render()
        }
      })
    }

    // Actions sur les RDV
    document.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const action = e.target.dataset.action
        const id = e.target.dataset.id
        
        let newStatus
        if (action === 'confirm') newStatus = 'confirme'
        else if (action === 'cancel') newStatus = 'annule'
        else if (action === 'complete') newStatus = 'termine'

        if (confirm('Êtes-vous sûr de vouloir effectuer cette action ?')) {
          const { error } = await appointmentService.updateAppointmentStatus(id, newStatus)
          
          if (error) {
            alert('Erreur: ' + error)
          } else {
            await this.loadAppointments()
            this.render()
          }
        }
      })
    })
  }

  getStatusClass(status) {
    return `appointment-${status}`
  }

  getStatusLabel(status) {
    const labels = {
      en_attente: 'En attente',
      confirme: 'Confirmé',
      annule: 'Annulé',
      termine: 'Terminé'
    }
    return labels[status] || status
  }
}