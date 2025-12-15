import React, { useState } from 'react';
import { User, Vacancy, Application } from '../types';

interface AdminDashboardProps {
  user: User;
  vacancies: Vacancy[];
  applications: Application[];
  onLogout: () => void;
  onAddVacancy: (vacancy: Omit<Vacancy, 'id' | 'posted' | 'applicants'>) => void;
  onUpdateVacancy: (id: string, updates: Partial<Vacancy>) => void;
  onDeleteVacancy: (id: string) => void;
  onUpdateApplicationStatus: (id: string, status: Application['status']) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  vacancies,
  applications,
  onLogout,
  onAddVacancy,
  onDeleteVacancy,
  onUpdateApplicationStatus
}) => {
  const [activeTab, setActiveTab] = useState<'vacancies' | 'applications'>('vacancies');
  const [showAddModal, setShowAddModal] = useState(false);

  // New Vacancy Form State
  const [newVacancy, setNewVacancy] = useState({
    company: '',
    position: '',
    type: 'Prácticas Profesionales' as Vacancy['type'],
    area: '',
    location: '',
    modality: 'Híbrido' as Vacancy['modality'],
    duration: '',
    description: '',
    logo: 'https://picsum.photos/200',
    requirementsStr: '',
    benefitsStr: ''
  });

  const handleSubmitNewVacancy = (e: React.FormEvent) => {
    e.preventDefault();
    onAddVacancy({
      ...newVacancy,
      status: 'active',
      requirements: newVacancy.requirementsStr.split(',').map(s => s.trim()).filter(Boolean),
      benefits: newVacancy.benefitsStr.split(',').map(s => s.trim()).filter(Boolean),
    });
    setShowAddModal(false);
    setNewVacancy({
      company: '',
      position: '',
      type: 'Prácticas Profesionales',
      area: '',
      location: '',
      modality: 'Híbrido',
      duration: '',
      description: '',
      logo: 'https://picsum.photos/200',
      requirementsStr: '',
      benefitsStr: ''
    });
  };

  const getStatusColor = (status: string) => {
      switch(status) {
          case 'accepted': return 'bg-green-100 text-green-800';
          case 'rejected': return 'bg-red-100 text-red-800';
          case 'reviewing': return 'bg-yellow-100 text-yellow-800';
          default: return 'bg-gray-100 text-gray-800';
      }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="bg-indigo-900 text-white shadow-lg sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="font-bold text-xl tracking-tight">Portal Admin</span>
            <span className="bg-indigo-700 text-xs px-2 py-1 rounded text-indigo-200">Universidad</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-indigo-200">{user.email}</span>
            <button 
              onClick={onLogout}
              className="px-3 py-1.5 text-sm bg-indigo-800 hover:bg-indigo-700 rounded transition-colors"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Tab Navigation */}
        <div className="flex mb-8 bg-white rounded-lg p-1 shadow-sm w-fit">
          <button
            onClick={() => setActiveTab('vacancies')}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === 'vacancies' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Gestionar Vacantes
          </button>
          <button
            onClick={() => setActiveTab('applications')}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === 'applications' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Revisar Solicitudes ({applications.filter(a => a.status === 'pending').length} nuevas)
          </button>
        </div>

        {activeTab === 'vacancies' ? (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Vacantes Activas</h2>
              <button 
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm"
              >
                <span className="text-lg">+</span> Nueva Vacante
              </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Empresa / Puesto</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ubicación</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Candidatos</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {vacancies.map((vacancy) => (
                      <tr key={vacancy.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              <img className="h-10 w-10 rounded-full object-cover" src={vacancy.logo} alt="" />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{vacancy.position}</div>
                              <div className="text-sm text-gray-500">{vacancy.company}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            vacancy.type === 'Prácticas Profesionales' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'
                          }`}>
                            {vacancy.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {vacancy.location} <span className="text-gray-400">({vacancy.modality})</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div className="flex items-center gap-2">
                             <span className="font-semibold text-gray-900">{vacancy.applicants}</span>
                             <span className="text-xs">aplicantes</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button onClick={() => onDeleteVacancy(vacancy.id)} className="text-red-600 hover:text-red-900">Eliminar</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Solicitudes Recibidas</h2>
            <div className="space-y-4">
              {applications.length === 0 && <p className="text-gray-500 italic">No hay solicitudes aún.</p>}
              {applications.map((app) => {
                  const vacancy = vacancies.find(v => v.id === app.vacancyId);
                  return (
                    <div key={app.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col lg:flex-row justify-between lg:items-center gap-6">
                        <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                                <h3 className="text-lg font-bold text-gray-900">{app.studentName}</h3>
                                <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(app.status)} uppercase font-bold tracking-wide`}>
                                    {app.status === 'pending' ? 'Pendiente' : app.status}
                                </span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-1 text-sm text-gray-600">
                                <p><span className="font-medium text-gray-500">Carrera:</span> {app.studentCareer}</p>
                                <p><span className="font-medium text-gray-500">Email:</span> {app.studentEmail}</p>
                                <p><span className="font-medium text-gray-500">Vacante:</span> {vacancy?.position} en {vacancy?.company}</p>
                                <p><span className="font-medium text-gray-500">Fecha:</span> {new Date(app.appliedDate).toLocaleDateString()}</p>
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                            {app.status === 'pending' && (
                                <>
                                    <button 
                                        onClick={() => onUpdateApplicationStatus(app.id, 'reviewing')}
                                        className="px-4 py-2 bg-yellow-100 text-yellow-700 hover:bg-yellow-200 rounded-lg text-sm font-medium transition-colors"
                                    >
                                        En Revisión
                                    </button>
                                    <div className="w-px h-8 bg-gray-300 mx-2"></div>
                                </>
                            )}
                            
                            <button 
                                onClick={() => onUpdateApplicationStatus(app.id, 'rejected')}
                                className={`px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg text-sm font-medium transition-colors ${app.status === 'rejected' ? 'ring-2 ring-red-500' : ''}`}
                            >
                                Rechazar
                            </button>
                            <button 
                                onClick={() => onUpdateApplicationStatus(app.id, 'accepted')}
                                className={`px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg text-sm font-medium transition-colors ${app.status === 'accepted' ? 'ring-2 ring-green-500' : ''}`}
                            >
                                Aceptar
                            </button>
                        </div>
                    </div>
                  );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Add Vacancy Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white">
              <h3 className="text-xl font-bold text-gray-800">Publicar Nueva Vacante</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
            </div>
            <form onSubmit={handleSubmitNewVacancy} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Empresa</label>
                  <input required type="text" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" 
                    value={newVacancy.company} onChange={e => setNewVacancy({...newVacancy, company: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Puesto</label>
                  <input required type="text" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={newVacancy.position} onChange={e => setNewVacancy({...newVacancy, position: e.target.value})} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                  <select className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={newVacancy.type} 
                    onChange={e => setNewVacancy({...newVacancy, type: e.target.value as Vacancy['type']})}>
                    <option value="Prácticas Profesionales">Prácticas Profesionales</option>
                    <option value="Servicio Social">Servicio Social</option>
                    <option value="Ambos">Ambos</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Modalidad</label>
                  <select className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={newVacancy.modality} 
                    onChange={e => setNewVacancy({...newVacancy, modality: e.target.value as Vacancy['modality']})}>
                    <option value="Presencial">Presencial</option>
                    <option value="Remoto">Remoto</option>
                    <option value="Híbrido">Híbrido</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Área</label>
                    <input required type="text" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      value={newVacancy.area} onChange={e => setNewVacancy({...newVacancy, area: e.target.value})} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ubicación</label>
                    <input required type="text" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      value={newVacancy.location} onChange={e => setNewVacancy({...newVacancy, location: e.target.value})} />
                </div>
              </div>

              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Duración</label>
                  <input required type="text" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="ej. 6 meses, 480 horas"
                    value={newVacancy.duration} onChange={e => setNewVacancy({...newVacancy, duration: e.target.value})} />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <textarea required rows={3} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={newVacancy.description} onChange={e => setNewVacancy({...newVacancy, description: e.target.value})} />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Requisitos (separados por coma)</label>
                <input required type="text" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="Inglés, Excel, React..."
                  value={newVacancy.requirementsStr} onChange={e => setNewVacancy({...newVacancy, requirementsStr: e.target.value})} />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Beneficios (separados por coma)</label>
                <input required type="text" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="Beca, Home office..."
                  value={newVacancy.benefitsStr} onChange={e => setNewVacancy({...newVacancy, benefitsStr: e.target.value})} />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancelar</button>
                <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Publicar Vacante</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};