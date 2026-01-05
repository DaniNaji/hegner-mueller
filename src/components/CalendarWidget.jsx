import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, MapPin, ChevronRight } from 'lucide-react';
import { format, isToday, isFuture, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCalendar } from '@/context/CalendarContext';

const EVENT_TYPE_LABELS = {
  appointment: 'Termin',
  deadline: 'Deadline',
  meeting: 'Meeting',
  event: 'Event',
  other: 'Sonstiges'
};

const EVENT_TYPE_ICONS = {
  appointment: Calendar,
  deadline: Clock,
  meeting: MapPin,
  event: Calendar,
  other: Calendar
};

export default function CalendarWidget() {
  const navigate = useNavigate();
  const { events, loading } = useCalendar();

  // Nächste 5 anstehende Events
  const upcomingEvents = useMemo(() => {
    const now = new Date();
    return events
      .filter(evt => {
        const eventDate = new Date(evt.startDate);
        return isFuture(eventDate) || isToday(eventDate);
      })
      .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))
      .slice(0, 5);
  }, [events]);

  const getEventDate = (event) => {
    const date = parseISO(event.startDate);
    if (isToday(date)) {
      return 'Heute';
    }
    return format(date, 'EEE, d. MMM', { locale: de });
  };

  const getEventTime = (event) => {
    if (event.allDay) {
      return 'Ganztägig';
    }
    const start = parseISO(event.startDate);
    const end = parseISO(event.endDate);
    return `${format(start, 'HH:mm')} - ${format(end, 'HH:mm')}`;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-4 h-4 text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-900">Anstehende Events</h3>
          </div>
          <button
            onClick={() => navigate('/calendar')}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
          >
            Alle anzeigen
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Events List */}
      <div className="p-4">
        {loading ? (
          <div className="text-center py-8 text-gray-500 text-sm">
            Lädt Events...
          </div>
        ) : upcomingEvents.length === 0 ? (
          <div className="text-center py-8">
            <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-2" />
            <p className="text-sm text-gray-500">Keine anstehenden Events</p>
            <Button
              onClick={() => navigate('/calendar')}
              variant="outline"
              size="sm"
              className="mt-3"
            >
              Event erstellen
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {upcomingEvents.map((event) => {
              const Icon = EVENT_TYPE_ICONS[event.eventType] || Calendar;
              const isEventToday = isToday(parseISO(event.startDate));
              
              return (
                <div
                  key={event.id}
                  onClick={() => navigate('/calendar')}
                  className={`p-3 rounded-lg border cursor-pointer transition-all hover:shadow-sm ${
                    isEventToday
                      ? 'border-blue-200 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {/* Icon & Color Indicator */}
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: `${event.color}20` }}
                    >
                      <Icon className="w-5 h-5" style={{ color: event.color }} />
                    </div>

                    {/* Event Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h4 className="font-medium text-gray-900 text-sm truncate">
                          {event.title}
                        </h4>
                        {isEventToday && (
                          <Badge className="bg-blue-100 text-blue-800 text-xs flex-shrink-0">
                            Heute
                          </Badge>
                        )}
                      </div>

                      <div className="space-y-1">
                        <p className="text-xs text-gray-600">
                          <Clock className="w-3 h-3 inline mr-1" />
                          {getEventDate(event)} • {getEventTime(event)}
                        </p>

                        {event.location && (
                          <p className="text-xs text-gray-500 truncate">
                            <MapPin className="w-3 h-3 inline mr-1" />
                            {event.location}
                          </p>
                        )}

                        <div className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className="text-xs"
                            style={{ borderColor: event.color, color: event.color }}
                          >
                            {EVENT_TYPE_LABELS[event.eventType] || event.eventType}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      {upcomingEvents.length > 0 && (
        <div className="px-4 pb-4">
          <Button
            onClick={() => navigate('/calendar')}
            variant="outline"
            className="w-full"
          >
            Alle Events anzeigen
          </Button>
        </div>
      )}
    </div>
  );
}

