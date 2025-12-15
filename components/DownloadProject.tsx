import React, { useState } from 'react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

// Contenido de los archivos de configuración para el proyecto descargable
const packageJson = {
  "name": "unitalent-connect",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.66",
    "@types/react-dom": "^18.2.22",
    "@vitejs/plugin-react": "^4.2.1",
    "autoprefixer": "^10.4.19",
    "postcss": "^8.4.38",
    "tailwindcss": "^3.4.3",
    "typescript": "^5.2.2",
    "vite": "^5.2.0"
  }
};

const tsConfig = {
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
};

const tsConfigNode = {
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
};

const viteConfig = `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
})`;

const tailwindConfig = `/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}`;

const postcssConfig = `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}`;

const indexCss = `@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  font-family: 'Inter', sans-serif;
}
`;

const indexHtml = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>UniTalent Connect</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  </head>
  <body class="bg-gray-50 text-gray-900">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`;

const readmeMd = `# UniTalent Connect

Este es el código fuente de UniTalent Connect, generado automáticamente.

## Pasos para ejecutar localmente

1. Asegúrate de tener Node.js instalado.
2. Abre una terminal en esta carpeta.
3. Instala las dependencias:
   \`\`\`bash
   npm install
   \`\`\`
4. Corre el proyecto:
   \`\`\`bash
   npm run dev
   \`\`\`

## Pasos para subir a GitHub

1. Crea un nuevo repositorio en [GitHub](https://github.com/new).
2. No inicialices el repositorio con README, .gitignore o licencia (déjalo vacío).
3. En la terminal de esta carpeta, ejecuta:

\`\`\`bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/NOMBRE_DEL_REPO.git
git push -u origin main
\`\`\`

> **Nota:** Reemplaza \`https://github.com/TU_USUARIO/NOMBRE_DEL_REPO.git\` con la URL de tu repositorio real.
`;

// Código fuente de los componentes (hardcoded para asegurar integridad en la descarga)
const typesTs = `export type User = {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  university?: string;
  career?: string;
  semester?: number;
};

export type Vacancy = {
  id: string;
  company: string;
  logo: string;
  position: string;
  type: 'Prácticas Profesionales' | 'Servicio Social' | 'Ambos';
  area: string;
  location: string;
  modality: 'Presencial' | 'Remoto' | 'Híbrido';
  duration: string;
  requirements: string[];
  description: string;
  benefits: string[];
  posted: string;
  status: 'active' | 'inactive';
  applicants: number;
};

export type Application = {
  id: string;
  vacancyId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentCareer: string;
  status: 'pending' | 'reviewing' | 'accepted' | 'rejected';
  appliedDate: string;
};`;

const mainTsx = `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)`;

// Nota: Estos strings deben coincidir con tu código actual. 
// En un entorno real leeríamos fs, pero aquí los reconstruimos para la descarga.
const loginPageTsx = `import React, { useState } from 'react';

interface LoginPageProps {
  onLogin: (email: string, password: string, role: 'student' | 'admin') => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'student' | 'admin'>('student');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(email, password, role);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-800 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">UniTalent</h1>
            <p className="text-gray-500">Conectando talento universitario con oportunidades reales.</p>
          </div>

          <div className="flex bg-gray-100 p-1 rounded-lg mb-6">
            <button
              className={\`flex-1 py-2 text-sm font-medium rounded-md transition-all \${
                role === 'student' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }\`}
              onClick={() => setRole('student')}
            >
              Soy Estudiante
            </button>
            <button
              className={\`flex-1 py-2 text-sm font-medium rounded-md transition-all \${
                role === 'admin' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }\`}
              onClick={() => setRole('admin')}
            >
              Soy Administrador
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Correo Electrónico</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                placeholder="ejemplo@universidad.edu"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                placeholder="••••••••"
                required
              />
            </div>
            <button
              type="submit"
              className={\`w-full py-3 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 \${
                role === 'student' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-indigo-600 hover:bg-indigo-700'
              }\`}
            >
              Iniciar Sesión como {role === 'student' ? 'Estudiante' : 'Admin'}
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-gray-400">
            <p>Demo: Usa cualquier correo y contraseña.</p>
          </div>
        </div>
      </div>
    </div>
  );
};`;

const studentDashboardTsx = `import React, { useState } from 'react';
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
              className={\`py-4 px-1 border-b-2 font-medium text-sm \${
                activeTab === 'browse'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }\`}
            >
              Explorar Vacantes
            </button>
            <button
              onClick={() => setActiveTab('applications')}
              className={\`py-4 px-1 border-b-2 font-medium text-sm \${
                activeTab === 'applications'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }\`}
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
                      <span className={\`px-2 py-1 text-xs rounded-full font-medium \${
                        vacancy.type === 'Prácticas Profesionales' ? 'bg-purple-100 text-purple-700' :
                        vacancy.type === 'Servicio Social' ? 'bg-green-100 text-green-700' :
                        'bg-blue-100 text-blue-700'
                      }\`}>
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
                        <div className={\`px-4 py-2 rounded-full text-sm font-semibold capitalize
                            \${app.status === 'accepted' ? 'bg-green-100 text-green-700' : 
                              app.status === 'rejected' ? 'bg-red-100 text-red-700' :
                              app.status === 'reviewing' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-gray-100 text-gray-700'
                            }
                        \`}>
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
};`;

const adminDashboardTsx = `import React, { useState } from 'react';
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
            className={\`px-6 py-2 rounded-md text-sm font-medium transition-all \${
              activeTab === 'vacancies' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500 hover:text-gray-700'
            }\`}
          >
            Gestionar Vacantes
          </button>
          <button
            onClick={() => setActiveTab('applications')}
            className={\`px-6 py-2 rounded-md text-sm font-medium transition-all \${
              activeTab === 'applications' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-500 hover:text-gray-700'
            }\`}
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
                          <span className={\`px-2 inline-flex text-xs leading-5 font-semibold rounded-full \${
                            vacancy.type === 'Prácticas Profesionales' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'
                          }\`}>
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
                                <span className={\`text-xs px-2 py-0.5 rounded-full \${getStatusColor(app.status)} uppercase font-bold tracking-wide\`}>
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
                                className={\`px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg text-sm font-medium transition-colors \${app.status === 'rejected' ? 'ring-2 ring-red-500' : ''}\`}
                            >
                                Rechazar
                            </button>
                            <button 
                                onClick={() => onUpdateApplicationStatus(app.id, 'accepted')}
                                className={\`px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg text-sm font-medium transition-colors \${app.status === 'accepted' ? 'ring-2 ring-green-500' : ''}\`}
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
};`;

const appTsx = `import React, { useState, useEffect } from 'react';
import { LoginPage } from './components/LoginPage';
import { StudentDashboard } from './components/StudentDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { User, Vacancy, Application } from './types';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);

  useEffect(() => {
    // Cargar datos mock
    const mockVacancies: Vacancy[] = [
      {
        id: '1',
        company: 'TechCorp México',
        logo: 'https://images.unsplash.com/photo-1549924231-f129b911e442?w=200&h=200&fit=crop',
        position: 'Desarrollador Web Junior',
        type: 'Prácticas Profesionales',
        area: 'Tecnología',
        location: 'Ciudad de México',
        modality: 'Híbrido',
        duration: '6 meses',
        requirements: ['Conocimientos en React', 'JavaScript/TypeScript', 'Git', 'Inglés intermedio'],
        description: 'Buscamos estudiantes apasionados por el desarrollo web para unirse a nuestro equipo de innovación.',
        benefits: ['Beca mensual', 'Capacitación continua', 'Ambiente joven', 'Posibilidad de contratación'],
        posted: '2024-12-10',
        status: 'active',
        applicants: 12
      },
      {
        id: '2',
        company: 'Diseño Creativo SA',
        logo: 'https://images.unsplash.com/photo-1572044162444-ad60f128bdea?w=200&h=200&fit=crop',
        position: 'Diseñador Gráfico',
        type: 'Servicio Social',
        area: 'Diseño',
        location: 'Guadalajara',
        modality: 'Presencial',
        duration: '480 horas',
        requirements: ['Adobe Creative Suite', 'Creatividad', 'Trabajo en equipo'],
        description: 'Agencia de diseño busca talento creativo para proyectos de branding y marketing digital.',
        benefits: ['Carta de liberación', 'Portafolio profesional', 'Networking'],
        posted: '2024-12-08',
        status: 'active',
        applicants: 8
      },
      {
        id: '3',
        company: 'Innovación Financiera',
        logo: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=200&h=200&fit=crop',
        position: 'Analista de Datos',
        type: 'Ambos',
        area: 'Finanzas',
        location: 'Monterrey',
        modality: 'Remoto',
        duration: '6-12 meses',
        requirements: ['Excel avanzado', 'Python básico', 'Análisis estadístico', 'Power BI'],
        description: 'Institución financiera líder busca estudiantes para análisis de datos y business intelligence.',
        benefits: ['Beca competitiva', 'Trabajo remoto', 'Certificaciones', 'Mentoría profesional'],
        posted: '2024-12-12',
        status: 'active',
        applicants: 15
      },
      {
        id: '4',
        company: 'Marketing Global',
        logo: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=200&h=200&fit=crop',
        position: 'Community Manager',
        type: 'Prácticas Profesionales',
        area: 'Marketing',
        location: 'Remoto',
        modality: 'Remoto',
        duration: '6 meses',
        requirements: ['Redes sociales', 'Copywriting', 'Canva/Photoshop', 'Comunicación'],
        description: 'Agencia de marketing digital busca community manager para gestionar redes sociales de clientes.',
        benefits: ['Horario flexible', 'Trabajo 100% remoto', 'Experiencia en múltiples industrias'],
        posted: '2024-12-05',
        status: 'active',
        applicants: 20
      },
      {
        id: '5',
        company: 'EcoSolutions',
        logo: 'https://images.unsplash.com/photo-1497436072909-60f360e1d4b1?w=200&h=200&fit=crop',
        position: 'Ingeniero Ambiental',
        type: 'Servicio Social',
        area: 'Ingeniería',
        location: 'Puebla',
        modality: 'Presencial',
        duration: '480 horas',
        requirements: ['Conocimientos ambientales', 'Manejo de AutoCAD', 'Trabajo de campo'],
        description: 'ONG dedicada a proyectos de sustentabilidad busca estudiantes comprometidos con el medio ambiente.',
        benefits: ['Impacto social', 'Experiencia en campo', 'Certificaciones ambientales'],
        posted: '2024-12-01',
        status: 'active',
        applicants: 5
      },
      {
        id: '6',
        company: 'HealthTech Innovations',
        logo: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=200&h=200&fit=crop',
        position: 'Asistente de Investigación Biomédica',
        type: 'Ambos',
        area: 'Salud',
        location: 'Ciudad de México',
        modality: 'Presencial',
        duration: '6-8 meses',
        requirements: ['Biología molecular', 'Laboratorio', 'Inglés avanzado', 'Investigación'],
        description: 'Centro de investigación biomédica busca estudiantes para proyectos de innovación en salud.',
        benefits: ['Beca de investigación', 'Publicaciones científicas', 'Equipo de vanguardia'],
        posted: '2024-12-14',
        status: 'active',
        applicants: 7
      }
    ];

    setVacancies(mockVacancies);
  }, []);

  const handleLogin = (email: string, password: string, role: 'student' | 'admin') => {
    // Mock login - en producción esto se validaría con un backend
    if (role === 'student') {
      setUser({
        id: '1',
        name: 'María García',
        email: email,
        role: 'student',
        university: 'Universidad Nacional Autónoma de México',
        career: 'Ingeniería en Sistemas',
        semester: 7
      });
    } else {
      setUser({
        id: 'admin1',
        name: 'Admin Universidad',
        email: email,
        role: 'admin',
        university: 'Universidad Nacional Autónoma de México'
      });
    }
  };

  const handleLogout = () => {
    setUser(null);
  };

  const handleApply = (vacancyId: string) => {
    if (!user || user.role !== 'student') return;

    // Check if already applied
    if (applications.some(app => app.studentId === user.id && app.vacancyId === vacancyId)) {
        return; 
    }

    const newApplication: Application = {
      id: \`app-\${Date.now()}\`,
      vacancyId,
      studentId: user.id,
      studentName: user.name,
      studentEmail: user.email,
      studentCareer: user.career || '',
      status: 'pending',
      appliedDate: new Date().toISOString()
    };

    setApplications([...applications, newApplication]);
    
    // Incrementar el contador de aplicantes
    setVacancies(vacancies.map(v => 
      v.id === vacancyId ? { ...v, applicants: v.applicants + 1 } : v
    ));
  };

  const handleAddVacancy = (vacancy: Omit<Vacancy, 'id' | 'posted' | 'applicants'>) => {
    const newVacancy: Vacancy = {
      ...vacancy,
      id: \`vac-\${Date.now()}\`,
      posted: new Date().toISOString().split('T')[0],
      applicants: 0
    };
    setVacancies([newVacancy, ...vacancies]);
  };

  const handleUpdateVacancy = (id: string, updates: Partial<Vacancy>) => {
    setVacancies(vacancies.map(v => v.id === id ? { ...v, ...updates } : v));
  };

  const handleDeleteVacancy = (id: string) => {
    setVacancies(vacancies.filter(v => v.id !== id));
  };

  const handleUpdateApplicationStatus = (id: string, status: Application['status']) => {
    setApplications(applications.map(app => 
      app.id === id ? { ...app, status } : app
    ));
  };

  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  if (user.role === 'student') {
    return (
      <StudentDashboard
        user={user}
        vacancies={vacancies}
        applications={applications}
        onLogout={handleLogout}
        onApply={handleApply}
      />
    );
  }

  return (
    <AdminDashboard
      user={user}
      vacancies={vacancies}
      applications={applications}
      onLogout={handleLogout}
      onAddVacancy={handleAddVacancy}
      onUpdateVacancy={handleUpdateVacancy}
      onDeleteVacancy={handleDeleteVacancy}
      onUpdateApplicationStatus={handleUpdateApplicationStatus}
    />
  );
}`;

export const DownloadProject = () => {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const zip = new JSZip();

      // Archivos raíz
      zip.file("package.json", JSON.stringify(packageJson, null, 2));
      zip.file("tsconfig.json", JSON.stringify(tsConfig, null, 2));
      zip.file("tsconfig.node.json", JSON.stringify(tsConfigNode, null, 2));
      zip.file("vite.config.ts", viteConfig);
      zip.file("tailwind.config.js", tailwindConfig);
      zip.file("postcss.config.js", postcssConfig);
      zip.file("index.html", indexHtml);
      zip.file("README.md", readmeMd);
      zip.file(".gitignore", "node_modules\ndist\n.DS_Store\n.env");

      // Carpeta src
      const src = zip.folder("src");
      if (src) {
        src.file("main.tsx", mainTsx);
        src.file("App.tsx", appTsx);
        src.file("types.ts", typesTs);
        src.file("index.css", indexCss);
        src.file("vite-env.d.ts", '/// <reference types="vite/client" />');
        
        // Carpeta components
        const components = src.folder("components");
        if (components) {
          components.file("LoginPage.tsx", loginPageTsx);
          components.file("StudentDashboard.tsx", studentDashboardTsx);
          components.file("AdminDashboard.tsx", adminDashboardTsx);
        }
      }

      // Generar y descargar
      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, "unitalent-connect.zip");
    } catch (error) {
      console.error("Error creating zip:", error);
      alert("Hubo un error al generar el archivo. Por favor intenta de nuevo.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <button 
      onClick={handleDownload}
      disabled={downloading}
      className="mt-8 flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition-colors w-full"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
      </svg>
      {downloading ? "Preparando descarga..." : "Descargar código fuente para GitHub"}
    </button>
  );
};