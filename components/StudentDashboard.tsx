import React, { useState } from 'react';
import { User, Vacancy, Application } from '../types';

interface StudentDashboardProps {
  user: User;
  vacancies: Vacancy[];
  applications: Application[];
  onLogout: () => void;
  onApply: (vacancyId: string) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  user,
  vacancies,
  applications,
  onLogout,
  onApply,
}) => {
  const [activeTab, setActiveTab] = useState<'browse' | 'applications'>('browse');
  const [filter, setFilter] = useState('');

  const myApplicationIds = new Set(applications.filter(app => app.studentId === user.id).map(app => app.vacancyId));
  
  const filteredVacancies = vacancies.filter(v => 
    v.status === 'active' && 
    (v.position.toLowerCase().includes(filter.toLowerCase()) || 
     v.company.toLowerCase().includes(filter.toLowerCase()) ||
     v.area.toLowerCase().includes(filter.toLowerCase()))
  );

  const myApplicationsFull = applications
    .filter(app => app.studentId === user.id)
    .map(app => {
      const vacancy = vacancies.find(v => v.id === app.vacancyId);
      return { ...app, vacancy };
    });

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-2 rounded-lg font-bold text-xl">UC</div>
            <h1 className="text-xl font-bold text-gray-800 hidden sm:block">UniTalent</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-gray-900">{user.name}</p>
              <p className="text-xs text-gray-500">{user.career} • Sem {user.semester}</p>
            </div>
            <button 
              onClick={onLogout}
              className="px-4 py-2 text-sm text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
            >
              Salir
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('browse')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'browse'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Explorar Vacantes
            </button>
            <button
              onClick={() => setActiveTab('applications')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'applications'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Mis Postulaciones
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'browse' ? (
          <>
            <div className="mb-6">
              <input
                type="text"
                placeholder="Buscar por puesto, empresa o área..."
                className="w-full md:w-96 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVacancies.map((vacancy) => (
                <div key={vacancy.id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-100 overflow-hidden flex flex-col">
                  <div className="p-6 flex-1">
                    <div className="flex justify-between items-start mb-4">
                      <img src={vacancy.logo} alt={vacancy.company} className="w-12 h-12 rounded-lg object-cover bg-gray-100" />
                      <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                        vacancy.type === 'Prácticas Profesionales' ? 'bg-purple-100 text-purple-700' :
                        vacancy.type === 'Servicio Social' ? 'bg-green-100 text-green-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {vacancy.type}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">{vacancy.position}</h3>
                    <p className="text-sm text-gray-600 font-medium mb-4">{vacancy.company}</p>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-sm text-gray-500">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                        {vacancy.location} ({vacancy.modality})
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        {vacancy.duration}
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-600 line-clamp-3 mb-4">{vacancy.description}</p>
                    
                    <div className="flex flex-wrap gap-2">
                        {vacancy.requirements.slice(0, 2).map((req, idx) => (
                            <span key={idx} className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">{req}</span>
                        ))}
                        {vacancy.requirements.length > 2 && <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">+{vacancy.requirements.length - 2}</span>}
                    </div>
                  </div>
                  
                  <div className="p-4 bg-gray-50 border-t border-gray-100">
                    {myApplicationIds.has(vacancy.id) ? (
                      <button disabled className="w-full py-2 bg-gray-200 text-gray-500 rounded-lg font-medium cursor-not-allowed">
                        Ya postulado
                      </button>
                    ) : (
                      <button 
                        onClick={() => onApply(vacancy.id)}
                        className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                      >
                        Postularme
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {filteredVacancies.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500">No se encontraron vacantes con ese criterio.</p>
              </div>
            )}
          </>
        ) : (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Historial de Postulaciones</h2>
            {myApplicationsFull.length > 0 ? (
                myApplicationsFull.map((app) => (
                <div key={app.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                    <h3 className="text-lg font-bold text-gray-900">{app.vacancy?.position || 'Posición no disponible'}</h3>
                    <p className="text-gray-600">{app.vacancy?.company}</p>
                    <p className="text-sm text-gray-400 mt-1">Aplicado el: {new Date(app.appliedDate).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className={`px-4 py-2 rounded-full text-sm font-semibold capitalize
                            ${app.status === 'accepted' ? 'bg-green-100 text-green-700' : 
                              app.status === 'rejected' ? 'bg-red-100 text-red-700' :
                              app.status === 'reviewing' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-gray-100 text-gray-700'
                            }
                        `}>
                            {app.status === 'pending' ? 'Pendiente' : 
                             app.status === 'reviewing' ? 'En Revisión' : 
                             app.status === 'accepted' ? 'Aceptado' : 'Rechazado'}
                        </div>
                    </div>
                </div>
                ))
            ) : (
                <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
                    <p className="text-gray-500">Aún no te has postulado a ninguna vacante.</p>
                    <button onClick={() => setActiveTab('browse')} className="mt-2 text-blue-600 hover:underline">
                        Explorar vacantes
                    </button>
                </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};