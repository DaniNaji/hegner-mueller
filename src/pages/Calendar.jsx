import React, { useState, useMemo } from 'react';
import { Calendar as BigCalendar, dateFnsLocalizer } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { de } from 'date-fns/locale';
import { Plus, ChevronLeft, ChevronRight, Calendar as CalendarIcon, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCalendar } from '@/context/CalendarContext';
import EventModal from '@/components/EventModal';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const locales = {
  de: de
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { locale: de }),
  getDay,
  locales
});

const EVENT_TYPE_LABELS = {
  appointment: 'Termin',
  deadline: 'Deadline',
  meeting: 'Meeting',
  event: 'Event',
  other: 'Sonstiges'
};

export default function Calendar() {
  const { events, loading, createEvent, updateEvent, deleteEvent } = useCalendar();
  const [view, setView] = useState('month');
  const [date, setDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedEventDetail, setSelectedEventDetail] = useState(null);

  // Konvertiere Events für react-big-calendar
  const calendarEvents = useMemo(() => {
    return events.map(evt => ({
      ...evt,
      start: new Date(evt.startDate),
      end: new Date(evt.endDate),
      title: evt.title,
      resource: evt // Originaldaten speichern
    }));
  }, [events]);

  // Event-Styling
  const eventStyleGetter = (event) => {
    return {
      style: {
        backgroundColor: event.resource.color || '#3B82F6',
        borderRadius: '4px',
        opacity: 0.9,
        color: 'white',
        border: '0px',
        display: 'block',
        fontSize: '12px',
        padding: '2px 4px'
      }
    };
  };

  // Event erstellen/bearbeiten Handler
  const handleSaveEvent = async (eventData, eventId) => {
    if (eventId) {
      await updateEvent(eventId, eventData);
    } else {
      await createEvent(eventData);
    }
    setShowModal(false);
    setSelectedEvent(null);
    setSelectedDate(null);
  };

  // Event löschen Handler
  const handleDeleteEvent = async (eventId) => {
    if (window.confirm('Möchten Sie dieses Event wirklich löschen?')) {
      await deleteEvent(eventId);
      setSelectedEventDetail(null);
    }
  };

  // Slot auswählen (leere Zelle geklickt)
  const handleSelectSlot = ({ start }) => {
    setSelectedDate(start);
    setSelectedEvent(null);
    setShowModal(true);
  };

  // Event auswählen (Event geklickt)
  const handleSelectEvent = (event) => {
    setSelectedEventDetail(event.resource);
  };

  // Navigation
  const handleNavigate = (newDate) => {
    setDate(newDate);
  };

  const handleToday = () => {
    setDate(new Date());
  };

  const handleNext = () => {
    const nextDate = new Date(date);
    if (view === 'month') {
      nextDate.setMonth(nextDate.getMonth() + 1);
    } else if (view === 'week') {
      nextDate.setDate(nextDate.getDate() + 7);
    } else if (view === 'day') {
      nextDate.setDate(nextDate.getDate() + 1);
    }
    setDate(nextDate);
  };

  const handlePrev = () => {
    const prevDate = new Date(date);
    if (view === 'month') {
      prevDate.setMonth(prevDate.getMonth() - 1);
    } else if (view === 'week') {
      prevDate.setDate(prevDate.getDate() - 7);
    } else if (view === 'day') {
      prevDate.setDate(prevDate.getDate() - 1);
    }
    setDate(prevDate);
  };

  // Event Detail Modal öffnen
  const openEditModal = (evt) => {
    setSelectedEvent(evt);
    setSelectedDate(null);
    setSelectedEventDetail(null);
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Kalender</h1>
          <p className="text-gray-600 mt-1">Termine, Meetings und Deadlines</p>
        </div>
        <Button
          onClick={() => {
            setSelectedEvent(null);
            setSelectedDate(new Date());
            setShowModal(true);
          }}
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Neues Event
        </Button>
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Navigation */}
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrev}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handleToday}
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              Heute
            </button>
            <button
              onClick={handleNext}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <span className="ml-4 text-lg font-semibold text-gray-900">
              {format(date, 'MMMM yyyy', { locale: de })}
            </span>
          </div>

          {/* View Switcher */}
          <div className="flex gap-2">
            <button
              onClick={() => setView('month')}
              className={`px-4 py-2 text-sm font-medium rounded-lg ${
                view === 'month'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              Monat
            </button>
            <button
              onClick={() => setView('week')}
              className={`px-4 py-2 text-sm font-medium rounded-lg ${
                view === 'week'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              Woche
            </button>
            <button
              onClick={() => setView('day')}
              className={`px-4 py-2 text-sm font-medium rounded-lg ${
                view === 'day'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              Tag
            </button>
            <button
              onClick={() => setView('agenda')}
              className={`px-4 py-2 text-sm font-medium rounded-lg ${
                view === 'agenda'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              Agenda
            </button>
          </div>
        </div>
      </div>

      {/* Calendar */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6" style={{ minHeight: '600px' }}>
        {loading ? (
          <div className="flex items-center justify-center h-96">
            <div className="text-gray-500">Lädt Kalender...</div>
          </div>
        ) : (
          <BigCalendar
            localizer={localizer}
            events={calendarEvents}
            startAccessor="start"
            endAccessor="end"
            style={{ height: '600px' }}
            view={view}
            onView={setView}
            date={date}
            onNavigate={handleNavigate}
            onSelectSlot={handleSelectSlot}
            onSelectEvent={handleSelectEvent}
            selectable
            eventPropGetter={eventStyleGetter}
            messages={{
              next: 'Weiter',
              previous: 'Zurück',
              today: 'Heute',
              month: 'Monat',
              week: 'Woche',
              day: 'Tag',
              agenda: 'Agenda',
              date: 'Datum',
              time: 'Zeit',
              event: 'Event',
              noEventsInRange: 'Keine Events in diesem Zeitraum',
              showMore: (total) => `+ ${total} weitere`
            }}
            culture="de"
          />
        )}
      </div>

      {/* Event Detail Sidebar/Modal */}
      {selectedEventDetail && (
        <div className="fixed inset-y-0 right-0 w-96 bg-white shadow-xl border-l border-gray-200 p-6 overflow-y-auto z-40">
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900">{selectedEventDetail.title}</h3>
                <Badge className="mt-2" style={{ backgroundColor: selectedEventDetail.color }}>
                  {EVENT_TYPE_LABELS[selectedEventDetail.eventType] || selectedEventDetail.eventType}
                </Badge>
              </div>
              <button
                onClick={() => setSelectedEventDetail(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <Plus className="w-5 h-5 rotate-45" />
              </button>
            </div>

            {selectedEventDetail.description && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">Beschreibung</p>
                <p className="text-sm text-gray-600">{selectedEventDetail.description}</p>
              </div>
            )}

            <div>
              <p className="text-sm font-medium text-gray-700 mb-1">
                <CalendarIcon className="w-4 h-4 inline mr-1" />
                Zeitraum
              </p>
              <p className="text-sm text-gray-600">
                {format(new Date(selectedEventDetail.startDate), 'PPP, HH:mm', { locale: de })}
                {' - '}
                {format(new Date(selectedEventDetail.endDate), 'PPP, HH:mm', { locale: de })}
              </p>
              {selectedEventDetail.allDay && (
                <span className="text-xs text-gray-500">(Ganztägig)</span>
              )}
            </div>

            {selectedEventDetail.location && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">Standort</p>
                <p className="text-sm text-gray-600">{selectedEventDetail.location}</p>
              </div>
            )}

            <div>
              <p className="text-sm font-medium text-gray-700 mb-1">Abteilung</p>
              <p className="text-sm text-gray-600">{selectedEventDetail.department}</p>
            </div>

            {selectedEventDetail.reminderMinutes && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">Erinnerung</p>
                <p className="text-sm text-gray-600">{selectedEventDetail.reminderMinutes} Minuten vorher</p>
              </div>
            )}

            <div className="flex gap-2 pt-4">
              <Button
                onClick={() => openEditModal(selectedEventDetail)}
                className="flex-1"
              >
                Bearbeiten
              </Button>
              <Button
                onClick={() => handleDeleteEvent(selectedEventDetail.id)}
                variant="destructive"
                className="flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Event Modal */}
      <EventModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setSelectedEvent(null);
          setSelectedDate(null);
        }}
        onSave={handleSaveEvent}
        event={selectedEvent}
        selectedDate={selectedDate}
      />
    </div>
  );
}

