import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useData } from '@/context/DataContext';
import { 
  CreditCard, Home, Briefcase, Users2, Headphones, Landmark,
  ArrowLeft, Search, Plus, FileText, Clock, Upload, FolderOpen
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const departmentConfig = {
  'Privatkredit': {
    icon: CreditCard,
    title: 'Privatkredit',
    subtitle: 'Alle Guides für die Privatkreditabteilung',
    searchPlaceholder: 'Privatkredit-Guides suchen...',
    highlightGuide: {
      title: 'Schweizerbank (SIGMA)',
      description: 'Spezielle Guides für SIGMA-Produkte',
      icon: Landmark
    }
  },
  'Immobilienfinanzierung': {
    icon: Home,
    title: 'Immobilienfinanzierung',
    subtitle: 'Alle Guides für Baufinanzierung & Hypotheken',
    searchPlaceholder: 'Immobilien-Guides suchen...'
  },
  'Unternehmenskredit': {
    icon: Briefcase,
    title: 'Unternehmenskredit',
    subtitle: 'Alle Guides für Gewerbefinanzierung',
    searchPlaceholder: 'Unternehmenskredit-Guides suchen...'
  },
  'P2P': {
    icon: Users2,
    title: 'P2P',
    subtitle: 'Alle Guides für Peer-to-Peer Finanzierungen',
    searchPlaceholder: 'P2P-Guides suchen...'
  },
  'Assistenz': {
    icon: Headphones,
    title: 'Assistenz',
    subtitle: 'Alle Guides für Assistenzaufgaben',
    searchPlaceholder: 'Assistenz-Guides suchen...'
  }
};

const getPriorityColor = (priority) => {
  switch (priority) {
    case 'Hoch': return 'bg-red-100 text-red-800';
    case 'Mittel': return 'bg-yellow-100 text-yellow-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getStatusColor = (status) => {
  switch (status) {
    case 'Veröffentlicht': return 'bg-green-100 text-green-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

export default function DepartmentPage({ department, subDepartment }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { getGuidesByDepartment, searchQuery, setSearchQuery } = useData();
  const [showUploadModal, setShowUploadModal] = useState(false);

  const config = departmentConfig[department];
  if (!config) return null;

  const Icon = config.icon;
  const guides = getGuidesByDepartment(department);
  const filteredGuides = guides.filter(guide => {
    if (subDepartment === 'SIGMA') {
      return guide.tags?.some(tag => tag.toLowerCase().includes('sigma'));
    }
    return !searchQuery || 
      guide.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      guide.description.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const departmentColor = {
    'Privatkredit': 'bg-purple-100 text-purple-600',
    'Immobilienfinanzierung': 'bg-green-100 text-green-600',
    'Unternehmenskredit': 'bg-blue-100 text-blue-600',
    'P2P': 'bg-orange-100 text-orange-600',
    'Assistenz': 'bg-pink-100 text-pink-600'
  }[department] || 'bg-gray-100 text-gray-600';

  if (subDepartment === 'SIGMA') {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/privatkredit')}
            className="text-gray-600 hover:text-gray-900 flex items-center gap-2"
          >
            <ArrowLeft className="w-5 h-5" />
            Zurück zu Privatkredit
          </button>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 ${departmentColor} rounded-lg flex items-center justify-center`}>
              <Landmark className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Schweizerbank (SIGMA)</h1>
              <p className="text-gray-600 mt-1">Spezielle Guides für SIGMA-Produkte</p>
            </div>
          </div>
          <Button onClick={() => navigate('/guide-editor')} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Neuer Guide
          </Button>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="SIGMA-Guides suchen..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
        </div>

        {filteredGuides.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
            <FolderOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-medium text-gray-900 mb-2">Keine SIGMA-Guides gefunden</p>
            <p className="text-gray-600">Fügen Sie Guides mit dem Tag "SIGMA" hinzu</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredGuides.map((guide) => (
              <div key={guide.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 flex flex-col">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-blue-600" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{guide.title}</h3>
                <p className="text-sm text-gray-600 mb-4">{guide.description}</p>
                <div className="flex items-center gap-4 mb-4">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-500">{guide.steps} Schritte</span>
                  <FileText className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-500">{guide.files} Dateien</span>
                </div>
                <Button onClick={() => navigate(`/guide/${guide.id}`)} className="mt-auto">
                  Guide ansehen
                </Button>
              </div>
            ))}
          </div>
        )}

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <FolderOpen className="w-5 h-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-900">SIGMA-Dokumente</h2>
          </div>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-2">Dateien hierher ziehen</p>
            <p className="text-sm text-gray-500 mb-4">oder klicken zum Auswählen</p>
            <Button variant="outline">Dateien auswählen</Button>
          </div>
          <div className="mt-4 text-center text-gray-500">
            <FolderOpen className="w-8 h-8 mx-auto mb-2" />
            <p className="text-sm">Noch keine Dokumente</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 ${departmentColor} rounded-lg flex items-center justify-center`}>
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{config.title}</h1>
            <p className="text-gray-600 mt-1">{config.subtitle}</p>
          </div>
        </div>
        <Button onClick={() => navigate('/guide-editor')} className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Neuer Guide
        </Button>
      </div>

      {/* Highlight Card for Privatkredit */}
      {department === 'Privatkredit' && config.highlightGuide && (
        <div className="bg-white rounded-lg shadow-sm border-2 border-purple-200 p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Landmark className="w-6 h-6 text-purple-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900">{config.highlightGuide.title}</h3>
              <p className="text-gray-600">{config.highlightGuide.description}</p>
            </div>
            <Button
              variant="outline"
              onClick={() => navigate('/privatkredit/sigma')}
            >
              Ansehen
            </Button>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder={config.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>
      </div>

      {/* Guides */}
      {filteredGuides.length > 0 ? (
        <div className="space-y-4">
          {filteredGuides.map((guide) => (
            <div key={guide.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 flex flex-col">
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{guide.title}</h3>
              <p className="text-sm text-gray-600 mb-4">{guide.description}</p>
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge className={getPriorityColor(guide.priority)}>
                  {guide.priority === 'Hoch' ? 'Hohe Priorität' : 'Mittlere Priorität'}
                </Badge>
                <Badge className={getStatusColor(guide.status)}>
                  {guide.status}
                </Badge>
              </div>
              <div className="flex items-center gap-4 mb-4">
                <Clock className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-500">{guide.steps} Schritte</span>
                <FileText className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-500">{guide.files} Dateien</span>
              </div>
              <Button onClick={() => navigate(`/guide/${guide.id}`)} className="mt-auto">
                Guide ansehen
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <FolderOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-lg font-medium text-gray-900 mb-2">Keine Guides gefunden</p>
        </div>
      )}

      {/* Department Documents */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <FolderOpen className="w-5 h-5 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-900">Abteilungsdokumente</h2>
        </div>
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
          <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-2">Dateien hierher ziehen</p>
          <p className="text-sm text-gray-500 mb-4">oder klicken zum Auswählen</p>
          <Button variant="outline">Dateien auswählen</Button>
        </div>
        <div className="mt-4 text-center text-gray-500">
          <FolderOpen className="w-8 h-8 mx-auto mb-2" />
          <p className="text-sm">Noch keine Dokumente</p>
        </div>
      </div>
    </div>
  );
}

