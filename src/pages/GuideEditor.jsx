import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useData } from '@/context/DataContext';
import { ArrowLeft, Plus, GripVertical, Trash2, Save, X, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function GuideEditor() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const { getGuideById, createGuide, updateGuide } = useData();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Allgemein',
    department: 'Allgemein',
    priority: 'Mittel',
    status: 'Entwurf',
    tags: [],
    stepDetails: []
  });

  const [newTag, setNewTag] = useState('');
  const [expandedSteps, setExpandedSteps] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  useEffect(() => {
    if (editId) {
      const guide = getGuideById(editId);
      if (guide) {
        setFormData({
          title: guide.title || '',
          description: guide.description || '',
          category: guide.category || 'Allgemein',
          department: guide.department || 'Allgemein',
          priority: guide.priority || 'Mittel',
          status: guide.status || 'Entwurf',
          tags: guide.tags || [],
          stepDetails: guide.stepDetails || []
        });
      }
    }
  }, [editId, getGuideById]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAddTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const handleRemoveTag = (tag) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }));
  };

  const handleAddStep = () => {
    const newStep = {
      id: Date.now().toString(),
      title: '',
      description: '',
      detailedInstructions: []
    };
    setFormData(prev => ({
      ...prev,
      stepDetails: [...prev.stepDetails, newStep]
    }));
  };

  const handleUpdateStep = (stepId, field, value) => {
    setFormData(prev => ({
      ...prev,
      stepDetails: prev.stepDetails.map(step =>
        step.id === stepId ? { ...step, [field]: value } : step
      )
    }));
  };

  const handleRemoveStep = (stepId) => {
    setFormData(prev => ({
      ...prev,
      stepDetails: prev.stepDetails.filter(step => step.id !== stepId)
    }));
  };

  const handleAddInstruction = (stepId) => {
    const newInstruction = '';
    setFormData(prev => ({
      ...prev,
      stepDetails: prev.stepDetails.map(step =>
        step.id === stepId
          ? { ...step, detailedInstructions: [...(step.detailedInstructions || []), newInstruction] }
          : step
      )
    }));
  };

  const handleUpdateInstruction = (stepId, index, value) => {
    setFormData(prev => ({
      ...prev,
      stepDetails: prev.stepDetails.map(step =>
        step.id === stepId
          ? {
              ...step,
              detailedInstructions: step.detailedInstructions.map((inst, i) =>
                i === index ? value : inst
              )
            }
          : step
      )
    }));
  };

  const handleSave = async () => {
    setSaveError(null);
    setSaving(true);

    try {
      if (editId) {
        await updateGuide(editId, formData);
        navigate('/dashboard');
        return;
      }

      const created = await createGuide(formData);
      if (created) {
        navigate('/dashboard');
      } else {
        setSaveError('Speichern fehlgeschlagen');
      }
    } catch (_err) {
      setSaveError('Speichern fehlgeschlagen');
    }

    setSaving(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/dashboard')}
          className="text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Neuer Guide</h1>
          <p className="text-gray-600 mt-1">Erstellen Sie eine Schritt-für-Schritt-Anleitung für Ihr Team</p>
        </div>
      </div>

      {/* Basic Information */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Grundinformationen</h2>

        {saveError && (
          <p className="text-sm text-red-600 mb-4">{saveError}</p>
        )}
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Titel *
            </label>
            <input
              type="text"
              placeholder="z.B. Bonitätsprüfung durchführen"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Beschreibung
            </label>
            <textarea
              placeholder="Kurze Beschreibung des Arbeitsablaufs..."
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Kategorie *
              </label>
              <select
                value={formData.category}
                onChange={(e) => handleInputChange('category', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value="Allgemein">Allgemein</option>
                <option value="Bonitätsprüfung">Bonitätsprüfung</option>
                <option value="Baufinanzierung">Baufinanzierung</option>
                <option value="Privatkredit">Privatkredit</option>
                <option value="Unternehmenskredit">Unternehmenskredit</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Abteilung *
              </label>
              <select
                value={formData.department}
                onChange={(e) => handleInputChange('department', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value="Allgemein">Allgemein</option>
                <option value="Privatkredit">Privatkredit</option>
                <option value="Immobilienfinanzierung">Immobilienfinanzierung</option>
                <option value="Unternehmenskredit">Unternehmenskredit</option>
                <option value="P2P">P2P</option>
                <option value="Assistenz">Assistenz</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Priorität
              </label>
              <select
                value={formData.priority}
                onChange={(e) => handleInputChange('priority', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value="Niedrig">Niedrig</option>
                <option value="Mittel">Mittel</option>
                <option value="Hoch">Hoch</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => handleInputChange('status', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value="Entwurf">Entwurf</option>
                <option value="Veröffentlicht">Veröffentlicht</option>
                <option value="Archiviert">Archiviert</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tags (für Suche)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Tag eingeben und Enter drücken"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
              <Button onClick={handleAddTag} variant="outline">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {formData.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                >
                  {tag}
                  <button
                    onClick={() => handleRemoveTag(tag)}
                    className="hover:text-blue-900"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Work Steps */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Arbeitsschritte *</h2>
          <Button onClick={handleAddStep} variant="outline" className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Schritt hinzufügen
          </Button>
        </div>

        {formData.stepDetails.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p>Noch keine Schritte hinzugefügt. Klicken Sie auf "Schritt hinzufügen" um zu beginnen.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {formData.stepDetails.map((step, index) => (
              <div key={step.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start gap-4">
                  <div className="flex items-center gap-2 mt-2">
                    <GripVertical className="w-5 h-5 text-gray-400" />
                    <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold">
                      {index + 1}
                    </div>
                  </div>

                  <div className="flex-1 space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Schritt-Titel
                      </label>
                      <input
                        type="text"
                        value={step.title}
                        onChange={(e) => handleUpdateStep(step.id, 'title', e.target.value)}
                        placeholder="Schritt-Titel"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Kurze Beschreibung des Schritts...
                      </label>
                      <textarea
                        value={step.description}
                        onChange={(e) => handleUpdateStep(step.id, 'description', e.target.value)}
                        placeholder="Kurze Beschreibung des Schritts..."
                        rows={2}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                      />
                    </div>

                    {expandedSteps[step.id] ? (
                      <div className="space-y-2">
                        <button
                          onClick={() => setExpandedSteps(prev => ({ ...prev, [step.id]: false }))}
                          className="text-sm text-blue-600 hover:text-blue-700"
                        >
                          Ausführliche Anleitung ausblenden
                        </button>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Schritt-für-Schritt Anleitung
                          </label>
                          <div className="space-y-2">
                            {(step.detailedInstructions || []).map((instruction, instIndex) => (
                              <div key={instIndex} className="flex items-center gap-2">
                                <span className="text-gray-500">{instIndex + 1}.</span>
                                <input
                                  type="text"
                                  value={instruction}
                                  onChange={(e) => handleUpdateInstruction(step.id, instIndex, e.target.value)}
                                  placeholder="Hier die ausführliche Anleitung eingeben..."
                                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                />
                              </div>
                            ))}
                            <Button
                              onClick={() => handleAddInstruction(step.id)}
                              variant="outline"
                              size="sm"
                              className="w-full"
                            >
                              <Plus className="w-4 h-4 mr-2" />
                              Anleitung hinzufügen
                            </Button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setExpandedSteps(prev => ({ ...prev, [step.id]: true }))}
                        className="text-sm text-blue-600 hover:text-blue-700"
                      >
                        Ausführliche Anleitung hinzufügen
                      </button>
                    )}
                  </div>

                  <button
                    onClick={() => handleRemoveStep(step.id)}
                    className="text-red-600 hover:text-red-700 mt-2"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Documents & Files */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Dokumente & Dateien</h2>
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
          <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-2">Dateien hierher ziehen oder klicken zum Auswählen</p>
          <p className="text-sm text-gray-500 mb-4">PDF, Excel, Word, Bilder (max. 10 MB)</p>
          <Button variant="outline">Dateien auswählen</Button>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={() => navigate('/dashboard')}>
          Abbrechen
        </Button>
        <Button onClick={handleSave} disabled={saving} className="flex items-center gap-2">
          <Save className="w-4 h-4" />
          Guide speichern
        </Button>
      </div>
    </div>
  );
}

