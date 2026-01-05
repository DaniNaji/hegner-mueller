import React, { useState } from 'react';
import { BookOpen, Building2, Bell, Save, Archive, Edit, Trash2, FileText, Clock, CheckSquare, Square } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useData } from '@/context/DataContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function Settings() {
  const navigate = useNavigate();
  const { guides, archiveGuide, deleteGuide, publishGuide } = useData();
  const [activeTab, setActiveTab] = useState('guides');
  const [selectedGuides, setSelectedGuides] = useState([]);
  const [companyData, setCompanyData] = useState({
    name: 'Kreditvermittlung GmbH',
    phone: '+49 123 456789',
    address: 'Musterstraße 123\n12345 Musterstadt',
    industry: 'Finanzdienstleistungen',
    email: 'info@kreditvermittlung.de'
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailOnNewGuide: true,
    weeklyProgressReport: true,
    guideCompleted: false
  });

  const handleCompanyChange = (field, value) => {
    setCompanyData(prev => ({ ...prev, [field]: value }));
  };

  const handleNotificationToggle = (setting) => {
    setNotificationSettings(prev => ({
      ...prev,
      [setting]: !prev[setting]
    }));
  };

  const handleSaveCompany = () => {
    console.log('Saving company data:', companyData);
    // Hier würde später die API-Anfrage kommen
  };

  const handleSaveNotifications = () => {
    console.log('Saving notification settings:', notificationSettings);
    // Hier würde später die API-Anfrage kommen
  };

  const toggleGuideSelection = (guideId) => {
    setSelectedGuides(prev => 
      prev.includes(guideId) 
        ? prev.filter(id => id !== guideId)
        : [...prev, guideId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedGuides.length === guides.length) {
      setSelectedGuides([]);
    } else {
      setSelectedGuides(guides.map(g => g.id));
    }
  };

  const handleDeleteSelected = () => {
    if (selectedGuides.length === 0) return;
    
    const count = selectedGuides.length;
    const confirmMessage = count === 1 
      ? 'Möchten Sie diesen Guide wirklich löschen?'
      : `Möchten Sie ${count} Guides wirklich löschen?`;
    
    if (window.confirm(confirmMessage)) {
      selectedGuides.forEach(guideId => deleteGuide(guideId));
      setSelectedGuides([]);
    }
  };

  const tabs = [
    { id: 'guides', label: 'Guide-Verwaltung', icon: BookOpen },
    { id: 'firmeninfo', label: 'Firmeninfo', icon: Building2 },
    { id: 'notifications', label: 'Benachrichtigungen', icon: Bell },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Einstellungen</h1>
        <p className="text-gray-600 mt-1">Verwalten Sie Ihre Firmeneinstellungen und Guides</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors
                  ${isActive
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                <Icon className="w-5 h-5" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        {activeTab === 'guides' && (
          <div>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Alle Guides verwalten</h2>
                <p className="text-gray-600">Veröffentlichen, archivieren oder löschen Sie Guides</p>
              </div>
              {selectedGuides.length > 0 && (
                <Button
                  onClick={handleDeleteSelected}
                  variant="destructive"
                  className="flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  {selectedGuides.length} {selectedGuides.length === 1 ? 'Guide' : 'Guides'} löschen
                </Button>
              )}
            </div>

            {guides.length > 0 && (
              <div className="mb-4 flex items-center gap-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
                <button
                  onClick={toggleSelectAll}
                  className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900"
                >
                  {selectedGuides.length === guides.length ? (
                    <CheckSquare className="w-5 h-5 text-blue-600" />
                  ) : (
                    <Square className="w-5 h-5 text-gray-400" />
                  )}
                  <span>
                    {selectedGuides.length === guides.length 
                      ? 'Alle abwählen' 
                      : `Alle auswählen (${guides.length})`}
                  </span>
                </button>
              </div>
            )}

            <div className="space-y-3">
              {guides.map((guide) => (
                <div key={guide.id} className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                  <button
                    onClick={() => toggleGuideSelection(guide.id)}
                    className="flex-shrink-0"
                  >
                    {selectedGuides.includes(guide.id) ? (
                      <CheckSquare className="w-5 h-5 text-blue-600" />
                    ) : (
                      <Square className="w-5 h-5 text-gray-400" />
                    )}
                  </button>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-medium text-gray-900">{guide.title}</h3>
                      <Badge className={guide.status === 'Veröffentlicht' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                        {guide.status}
                      </Badge>
                      <Badge variant="outline" className="bg-gray-100 text-gray-700">
                        {guide.category}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{guide.steps} Schritte</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <FileText className="w-4 h-4" />
                        <span>{guide.files} Dateien</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {guide.status !== 'Archiviert' && (
                      <button
                        onClick={() => archiveGuide(guide.id)}
                        className="p-2 text-gray-400 hover:text-orange-600"
                        title="Archivieren"
                      >
                        <Archive className="w-5 h-5" />
                      </button>
                    )}
                    <button
                      onClick={() => navigate(`/guide-editor?edit=${guide.id}`)}
                      className="p-2 text-gray-400 hover:text-blue-600"
                      title="Bearbeiten"
                    >
                      <Edit className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm('Möchten Sie diesen Guide wirklich löschen?')) {
                          deleteGuide(guide.id);
                        }
                      }}
                      className="p-2 text-gray-400 hover:text-red-600"
                      title="Löschen"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-200">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {guides.filter(g => g.status === 'Veröffentlicht').length}
                </div>
                <div className="text-sm text-gray-600 mt-1">Veröffentlicht</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-600">
                  {guides.filter(g => g.status === 'Entwurf').length}
                </div>
                <div className="text-sm text-gray-600 mt-1">Entwürfe</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {guides.filter(g => g.status === 'Archiviert').length}
                </div>
                <div className="text-sm text-gray-600 mt-1">Archiviert</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'firmeninfo' && (
          <div>
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Firmeninformationen</h2>
              <p className="text-gray-600">Diese Informationen werden in der App angezeigt</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Firmenname
                  </label>
                  <input
                    type="text"
                    value={companyData.name}
                    onChange={(e) => handleCompanyChange('name', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Telefon
                  </label>
                  <input
                    type="tel"
                    value={companyData.phone}
                    onChange={(e) => handleCompanyChange('phone', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Adresse
                  </label>
                  <textarea
                    value={companyData.address}
                    onChange={(e) => handleCompanyChange('address', e.target.value)}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                  />
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Branche
                  </label>
                  <input
                    type="text"
                    value={companyData.industry}
                    onChange={(e) => handleCompanyChange('industry', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    E-Mail
                  </label>
                  <input
                    type="email"
                    value={companyData.email}
                    onChange={(e) => handleCompanyChange('email', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <Button onClick={handleSaveCompany} className="flex items-center gap-2">
                <Save className="w-4 h-4" />
                Änderungen speichern
              </Button>
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div>
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Benachrichtigungseinstellungen
              </h2>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between py-4 border-b border-gray-200">
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">E-Mail bei neuem Guide</h3>
                  <p className="text-sm text-gray-600">Mitarbeiter informieren, wenn ein neuer Guide veröffentlicht wird.</p>
                </div>
                <button
                  onClick={() => handleNotificationToggle('emailOnNewGuide')}
                  className={`
                    relative inline-flex h-6 w-11 items-center rounded-full transition-colors
                    ${notificationSettings.emailOnNewGuide ? 'bg-blue-600' : 'bg-gray-300'}
                  `}
                >
                  <span
                    className={`
                      inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                      ${notificationSettings.emailOnNewGuide ? 'translate-x-6' : 'translate-x-1'}
                    `}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between py-4 border-b border-gray-200">
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">Wöchentlicher Fortschrittsbericht</h3>
                  <p className="text-sm text-gray-600">Zusammenfassung der Mitarbeiter-Aktivitäten.</p>
                </div>
                <button
                  onClick={() => handleNotificationToggle('weeklyProgressReport')}
                  className={`
                    relative inline-flex h-6 w-11 items-center rounded-full transition-colors
                    ${notificationSettings.weeklyProgressReport ? 'bg-blue-600' : 'bg-gray-300'}
                  `}
                >
                  <span
                    className={`
                      inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                      ${notificationSettings.weeklyProgressReport ? 'translate-x-6' : 'translate-x-1'}
                    `}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between py-4">
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">Guide abgeschlossen</h3>
                  <p className="text-sm text-gray-600">Benachrichtigung, wenn ein Mitarbeiter einen Guide abschließt.</p>
                </div>
                <button
                  onClick={() => handleNotificationToggle('guideCompleted')}
                  className={`
                    relative inline-flex h-6 w-11 items-center rounded-full transition-colors
                    ${notificationSettings.guideCompleted ? 'bg-blue-600' : 'bg-gray-300'}
                  `}
                >
                  <span
                    className={`
                      inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                      ${notificationSettings.guideCompleted ? 'translate-x-6' : 'translate-x-1'}
                    `}
                  />
                </button>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <Button onClick={handleSaveNotifications} className="flex items-center gap-2">
                <Save className="w-4 h-4" />
                Einstellungen speichern
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

