import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '@/context/DataContext';
import { BookOpen, Clock, FileText, Search, Plus, Edit, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import CalendarWidget from '@/components/CalendarWidget';

const getPriorityColor = (priority) => {
  switch (priority) {
    case 'Hoch': return 'bg-red-100 text-red-800';
    case 'Mittel': return 'bg-yellow-100 text-yellow-800';
    case 'Niedrig': return 'bg-gray-100 text-gray-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getStatusColor = (status) => {
  switch (status) {
    case 'Veröffentlicht': return 'bg-green-100 text-green-800';
    case 'Entwurf': return 'bg-gray-100 text-gray-800';
    case 'Archiviert': return 'bg-orange-100 text-orange-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getCategoryColor = (category) => {
  const colors = {
    'Allgemein': 'bg-gray-100 text-gray-800',
    'Bonitätsprüfung': 'bg-blue-100 text-blue-800',
    'Baufinanzierung': 'bg-green-100 text-green-800',
    'Privatkredit': 'bg-purple-100 text-purple-800',
    'Unternehmenskredit': 'bg-blue-100 text-blue-800'
  };
  return colors[category] || 'bg-gray-100 text-gray-800';
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { filteredGuides, searchQuery, setSearchQuery, createGuide } = useData();
  
  const publishedGuides = filteredGuides.filter(g => g.status === 'Veröffentlicht');
  const totalGuides = filteredGuides.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Guide Verwaltung</p>
          <p className="text-sm text-gray-500 mt-1">Verwalten Sie alle SOP-Anleitungen für Ihr Team</p>
        </div>
        <Button onClick={() => navigate('/guide-editor')} className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Neuer Guide
        </Button>
      </div>

      {/* Statistics Cards & Calendar Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Gesamt Guides</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{totalGuides}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Veröffentlicht</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{publishedGuides.length}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <CalendarWidget />
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Guide suchen (Titel, Tags, Kategorie)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>
      </div>

      {/* Guides Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredGuides.map((guide) => (
          <div key={guide.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow flex flex-col">
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <button
                onClick={() => navigate(`/guide-editor?edit=${guide.id}`)}
                className="text-gray-400 hover:text-gray-600"
              >
                <Edit className="w-5 h-5" />
              </button>
            </div>

            <h3 className="text-lg font-semibold text-gray-900 mb-2">{guide.title}</h3>
            <p className="text-sm text-gray-600 mb-4 line-clamp-2">{guide.description}</p>

            <div className="flex flex-wrap gap-2 mb-4">
              <Badge className={getCategoryColor(guide.category)}>
                {guide.category}
              </Badge>
              <Badge className={getPriorityColor(guide.priority)}>
                {guide.priority === 'Hoch' ? 'Hohe Priorität' : guide.priority === 'Mittel' ? 'Mittlere Priorität' : guide.priority}
              </Badge>
              <Badge className={getStatusColor(guide.status)}>
                {guide.status}
              </Badge>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {guide.tags.slice(0, 3).map((tag, idx) => (
                <span key={idx} className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded">
                  {tag}
                </span>
              ))}
              {guide.tags.length > 3 && (
                <span className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded">
                  +{guide.tags.length - 3}
                </span>
              )}
            </div>

            <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                <span>{guide.steps} Schritte</span>
              </div>
              <div className="flex items-center gap-1">
                <FileText className="w-4 h-4" />
                <span>{guide.files} Dateien</span>
              </div>
            </div>

            <Button
              onClick={() => navigate(`/guide/${guide.id}`)}
              className="w-full mt-auto"
              variant="default"
            >
              Guide ansehen
            </Button>
          </div>
        ))}
      </div>

      {filteredGuides.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
          <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Keine Guides gefunden</p>
        </div>
      )}
    </div>
  );
}

