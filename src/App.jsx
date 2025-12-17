import { useState, useEffect } from 'react'
import './App.css'

const API_URL = 'http://localhost:8000'

function App() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
    position: ''
  })
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    fetchEmployees()
  }, [])

  async function fetchEmployees() {
    setLoading(true)
    try {
      const response = await fetch(`${API_URL}/employees`)
      const data = await response.json()
      setEmployees(data || [])
    } catch (error) {
      console.error('Error fetching employees:', error)
    }
    setLoading(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    
    try {
      if (editingId) {
        await fetch(`${API_URL}/employees/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        })
        setEditingId(null)
      } else {
        await fetch(`${API_URL}/employees`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        })
      }
      
      setFormData({ name: '', email: '', department: '', position: '' })
      setShowForm(false)
      fetchEmployees()
    } catch (error) {
      console.error('Error saving employee:', error)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Are you sure you want to delete this employee?')) return
    
    try {
      await fetch(`${API_URL}/employees/${id}`, {
        method: 'DELETE'
      })
      fetchEmployees()
    } catch (error) {
      console.error('Error deleting employee:', error)
    }
  }

  function handleEdit(employee) {
    setFormData({
      name: employee.name,
      email: employee.email,
      department: employee.department,
      position: employee.position
    })
    setEditingId(employee.id)
    setShowForm(true)
  }

  function handleCancel() {
    setFormData({ name: '', email: '', department: '', position: '' })
    setEditingId(null)
    setShowForm(false)
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1>Employee Management</h1>
          <button 
            className="btn btn-primary"
            onClick={() => setShowForm(true)}
          >
            + Add Employee
          </button>
        </div>
      </header>

      <main className="main">
        {showForm && (
          <div className="modal-overlay" onClick={handleCancel}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <h2>{editingId ? 'Edit Employee' : 'Add New Employee'}</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    required
                    placeholder="John Doe"
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    required
                    placeholder="john@company.com"
                  />
                </div>
                <div className="form-group">
                  <label>Department</label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={e => setFormData({...formData, department: e.target.value})}
                    required
                    placeholder="Engineering"
                  />
                </div>
                <div className="form-group">
                  <label>Position</label>
                  <input
                    type="text"
                    value={formData.position}
                    onChange={e => setFormData({...formData, position: e.target.value})}
                    required
                    placeholder="Software Engineer"
                  />
                </div>
                <div className="form-actions">
                  <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingId ? 'Update' : 'Add Employee'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="employees-container">
          {loading ? (
            <div className="loading">Loading employees...</div>
          ) : employees.length === 0 ? (
            <div className="empty-state">
              <p>No employees found</p>
              <span>Add your first employee to get started</span>
            </div>
          ) : (
            <div className="employees-grid">
              {employees.map(employee => (
                <div key={employee.id} className="employee-card">
                  <div className="employee-info">
                    <div className="avatar">
                      {employee.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="details">
                      <h3>{employee.name}</h3>
                      <p className="email">{employee.email}</p>
                      <div className="tags">
                        <span className="tag department">{employee.department}</span>
                        <span className="tag position">{employee.position}</span>
                      </div>
                    </div>
                  </div>
                  <div className="employee-actions">
                    <button 
                      className="btn btn-icon edit"
                      onClick={() => handleEdit(employee)}
                      title="Edit"
                    >
                      ✎
                    </button>
                    <button 
                      className="btn btn-icon delete"
                      onClick={() => handleDelete(employee.id)}
                      title="Delete"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default App
