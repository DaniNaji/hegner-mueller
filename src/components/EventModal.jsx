import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, MapPin, Tag, Bell, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';

const EVENT_TYPES = [
  { value: 'appointment', label: 'Termin', color: '#3B82F6' },
  { value: 'deadline', label: 'Deadline', color: '#EF4444' },
  { value: 'meeting', label: 'Meeting', color: '#10B981' },
  { value: 'event', label: 'Event', color: '#8B5CF6' },
  { value: 'other', label: 'Sonstiges', color: '#6B7280' }
];

const DEPARTMENTS = [
  'Allgemein',
  'Privatkredit',
  'Immobilienfinanzierung',
  'Unternehmenskredit',
  'P2P',
  'Assistenz'
];

const REMINDER_OPTIONS = [
  { value: null, label: 'Keine Erinnerung' },
  { value: 15, label: '15 Minuten vorher' },
  { value: 30, label: '30 Minuten vorher' },
  { value: 60, label: '1 Stunde vorher' }
];

const COLORS = [
  '#3B82F6', // Blue
  '#EF4444', // Red
  '#10B981', // Green
  '#8B5CF6', // Purple
  '#F59E0B', // Amber
  '#EC4899', // Pink
  '#6B7280', // Gray
  '#14B8A6'  // Teal
];

export default function EventModal({ isOpen, onClose, onSave, event = null, selectedDate = null }) {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    eventType: 'event',
    startDate: '',
    startTime: '',
    endDate: '',
    endTime: '',
    allDay: false,
    location: '',
    department: user?.department || 'Allgemein',
    color: '#3B82F6',
    reminderMinutes: null
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Initialisiere Formular
  useEffect(() => {
    if (event) {
      // Edit Mode
      const start = new Date(event.startDate);
      const end = new Date(event.endDate);
      
      setFormData({
        title: event.title || '',
        description: event.description || '',
        eventType: event.eventType || 'event',
        startDate: start.toISOString().split('T')[0],
        startTime: event.allDay ? '' : start.toTimeString().slice(0, 5),
        endDate: end.toISOString().split('T')[0],
        endTime: event.allDay ? '' : end.toTimeString().slice(0, 5),
        allDay: event.allDay || false,
        location: event.location || '',
        department: event.department || user?.department || 'Allgemein',
        color: event.color || '#3B82F6',
        reminderMinutes: event.reminderMinutes || null
      });
    } else if (selectedDate) {
      // Create Mode mit vorgewähltem Datum
      const date = new Date(selectedDate);
      const dateStr = date.toISOString().split('T')[0];
      
      setFormData(prev => ({
        ...prev,
        startDate: dateStr,
        endDate: dateStr
      }));
    }
  }, [event, selectedDate]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error für dieses Feld
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const handleAllDayChange = (checked) => {
    setFormData(prev => ({
      ...prev,
      allDay: checked,
      startTime: checked ? '' : prev.startTime || '09:00',
      endTime: checked ? '' : prev.endTime || '10:00'
    }));
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Titel ist erforderlich';
    }

    if (!formData.startDate) {
      newErrors.startDate = 'Startdatum ist erforderlich';
    }

    if (!formData.endDate) {
      newErrors.endDate = 'Enddatum ist erforderlich';
    }

    if (!formData.allDay && !formData.startTime) {
      newErrors.startTime = 'Startzeit ist erforderlich';
    }

    if (!formData.allDay && !formData.endTime) {
      newErrors.endTime = 'Endzeit ist erforderlich';
    }

    // Validiere Datum-Reihenfolge
    if (formData.startDate && formData.endDate) {
      const start = new Date(`${formData.startDate}T${formData.startTime || '00:00'}`);
      const end = new Date(`${formData.endDate}T${formData.endTime || '23:59'}`);
      
      if (end < start) {
        newErrors.endDate = 'Enddatum muss nach Startdatum liegen';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }

    setSaving(true);

    try {
      // Baue ISO DateTime Strings
      const startDateTime = formData.allDay
        ? `${formData.startDate}T00:00:00`
        : `${formData.startDate}T${formData.startTime}:00`;
      
      const endDateTime = formData.allDay
        ? `${formData.endDate}T23:59:59`
        : `${formData.endDate}T${formData.endTime}:00`;

      const eventData = {
        title: formData.title.trim(),
        description: formData.description.trim() || null,
        eventType: formData.eventType,
        startDate: startDateTime,
        endDate: endDateTime,
        allDay: formData.allDay,
        location: formData.location.trim() || null,
        department: formData.department,
        color: formData.color,
        reminderMinutes: formData.reminderMinutes
      };

      await onSave(eventData, event?.id);
      onClose();
    } catch (err) {
      console.error('Fehler beim Speichern:', err);
      setErrors({ submit: err.message || 'Speichern fehlgeschlagen' });
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">
            {event ? 'Event bearbeiten' : 'Neues Event'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Titel */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Titel *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none ${
                errors.title ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="z.B. Team Meeting"
            />
            {errors.title && (
              <p className="text-sm text-red-600 mt-1">{errors.title}</p>
            )}
          </div>

          {/* Beschreibung */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Beschreibung
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="Optionale Beschreibung..."
            />
          </div>

          {/* Event Typ */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Tag className="w-4 h-4 inline mr-1" />
              Typ
            </label>
            <select
              value={formData.eventType}
              onChange={(e) => handleChange('eventType', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            >
              {EVENT_TYPES.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          {/* Ganztägig Checkbox */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="allDay"
              checked={formData.allDay}
              onChange={(e) => handleAllDayChange(e.target.checked)}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor="allDay" className="text-sm font-medium text-gray-700">
              Ganztägig
            </label>
          </div>

          {/* Datum und Zeit */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Start */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-1" />
                Start *
              </label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => handleChange('startDate', e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none ${
                  errors.startDate ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {!formData.allDay && (
                <input
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => handleChange('startTime', e.target.value)}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none mt-2 ${
                    errors.startTime ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
              )}
              {errors.startDate && (
                <p className="text-sm text-red-600 mt-1">{errors.startDate}</p>
              )}
              {errors.startTime && (
                <p className="text-sm text-red-600 mt-1">{errors.startTime}</p>
              )}
            </div>

            {/* Ende */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Clock className="w-4 h-4 inline mr-1" />
                Ende *
              </label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => handleChange('endDate', e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none ${
                  errors.endDate ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {!formData.allDay && (
                <input
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => handleChange('endTime', e.target.value)}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none mt-2 ${
                    errors.endTime ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
              )}
              {errors.endDate && (
                <p className="text-sm text-red-600 mt-1">{errors.endDate}</p>
              )}
              {errors.endTime && (
                <p className="text-sm text-red-600 mt-1">{errors.endTime}</p>
              )}
            </div>
          </div>

          {/* Standort */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <MapPin className="w-4 h-4 inline mr-1" />
              Standort
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => handleChange('location', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="z.B. Konferenzraum A"
            />
          </div>

          {/* Abteilung */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Building2 className="w-4 h-4 inline mr-1" />
              Abteilung *
            </label>
            <select
              value={formData.department}
              onChange={(e) => handleChange('department', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            >
              {DEPARTMENTS.map(dept => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          {/* Farbe */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Farbe
            </label>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map(color => (
                <button
                  key={color}
                  type="button"
                  onClick={() => handleChange('color', color)}
                  className={`w-8 h-8 rounded-full border-2 ${
                    formData.color === color ? 'border-gray-900' : 'border-gray-300'
                  }`}
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
          </div>

          {/* Erinnerung */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Bell className="w-4 h-4 inline mr-1" />
              Erinnerung
            </label>
            <select
              value={formData.reminderMinutes || ''}
              onChange={(e) => handleChange('reminderMinutes', e.target.value ? parseInt(e.target.value) : null)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            >
              {REMINDER_OPTIONS.map(option => (
                <option key={option.value || 'none'} value={option.value || ''}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Submit Error */}
          {errors.submit && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{errors.submit}</p>
            </div>
          )}

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={saving}
            >
              Abbrechen
            </Button>
            <Button
              type="submit"
              disabled={saving}
            >
              {saving ? 'Speichern...' : (event ? 'Speichern' : 'Erstellen')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

