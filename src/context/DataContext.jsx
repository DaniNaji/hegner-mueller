import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

// Mock-Daten für Guides
const MOCK_GUIDES = [
  {
    id: '1',
    title: 'Allgemeine Assistenzaufgaben',
    description: 'Übersicht der täglichen Assistenzaufgaben und Prozesse',
    category: 'Allgemein',
    priority: 'Mittel',
    status: 'Veröffentlicht',
    tags: ['assistenz', 'allgemein', 'büro'],
    steps: 5,
    files: 0,
    department: 'Assistenz'
  },
  {
    id: '2',
    title: 'Kontaktierung der Gläubiger',
    description: 'Anleitung zur professionellen Kontaktaufnahme mit Gläubigern im Rahmen von Schuldenregulierungen',
    category: 'Allgemein',
    priority: 'Hoch',
    status: 'Veröffentlicht',
    tags: ['Gläubiger', 'Schulden', 'Verhandlung'],
    steps: 7,
    files: 0,
    department: 'Allgemein'
  },
  {
    id: '3',
    title: 'SCHUFA-Fehler erkennen und korrigieren',
    description: 'Systematische Prüfung der vom Kunden angegebenen Daten auf Unstimmigkeiten mit der SCHUFA-Auskunft',
    category: 'Bonitätsprüfung',
    priority: 'Hoch',
    status: 'Veröffentlicht',
    tags: ['SCHUFA', 'Fehlerkorrektur', 'Datenabgleich'],
    steps: 8,
    files: 0,
    department: 'Allgemein'
  },
  {
    id: '4',
    title: 'Bonitätsprüfung durchführen',
    description: 'Vollständige Anleitung zur Bonitätsprüfung eines Kreditnehmers. Dieser Guide erklärt alle notwendigen Schritte',
    category: 'Bonitätsprüfung',
    priority: 'Hoch',
    status: 'Veröffentlicht',
    tags: ['SCHUFA', 'Einkommensprüfung', 'Kreditwürdigkeit'],
    steps: 6,
    files: 0,
    department: 'Allgemein'
  },
  {
    id: '5',
    title: 'Baufinanzierung Antrag bearbeiten',
    description: 'Schritt-für-Schritt-Anleitung zur Bearbeitung eines Baufinanzierungsantrags. Von der Erstberatung bis zur Auszahlung',
    category: 'Baufinanzierung',
    priority: 'Hoch',
    status: 'Veröffentlicht',
    tags: ['Immobilie', 'Hypothek', 'Finanzierung', 'Grundbuch'],
    steps: 6,
    files: 0,
    department: 'Immobilienfinanzierung',
    stepDetails: [
      {
        id: '1',
        title: 'Erstberatungsgespräch führen',
        description: 'Führen Sie ein ausführliches Beratungsgespräch mit dem Kunden. Ermitteln Sie Finanzierungsbedarf und -möglichkeiten.',
        detailedInstructions: [
          'Öffnen Sie das System XY',
          'Navigieren Sie zu Menü > Prüfung',
          'Geben Sie die Kundennummer ein'
        ]
      },
      {
        id: '2',
        title: 'Immobilienbewertung anfordern',
        description: 'Fordern Sie eine professionelle Immobilienbewertung beim zuständigen Gutachter an.'
      },
      {
        id: '3',
        title: 'Finanzierungsangebot erstellen',
        description: 'Erstellen Sie ein maßgeschneidertes Finanzierungsangebot basierend auf den Kundenbedürfnissen.'
      },
      {
        id: '4',
        title: 'Kreditantrag einreichen',
        description: 'Reichen Sie den vollständigen Kreditantrag bei der ausgewählten Bank ein.'
      },
      {
        id: '5',
        title: 'Grundschuldbestellung veranlassen',
        description: 'Koordinieren Sie die Grundschuldbestellung mit dem Notar.'
      },
      {
        id: '6',
        title: 'Auszahlung veranlassen',
        description: 'Nach positiver Prüfung veranlassen Sie die Auszahlung der Darlehenssumme.'
      }
    ]
  },
  {
    id: '6',
    title: 'Privatkredit Schnellprüfung',
    description: 'Express-Prüfung für Privatkredite bis 25.000€. Diese vereinfachte Prüfung ermöglicht eine schnelle Bearbeitung',
    category: 'Privatkredit',
    priority: 'Mittel',
    status: 'Veröffentlicht',
    tags: ['Schnellkredit', 'Konsumentenkredit', 'Express'],
    steps: 4,
    files: 0,
    department: 'Privatkredit'
  },
  {
    id: '7',
    title: 'Unternehmenskredit Antrag',
    description: 'Umfassende Anleitung für Unternehmenskredite. Enthält besondere Anforderungen für Gewerbetreibende und Selbstständige',
    category: 'Unternehmenskredit',
    priority: 'Mittel',
    status: 'Veröffentlicht',
    tags: ['B2B', 'Gewerblich', 'Selbstständige', 'BWA'],
    steps: 5,
    files: 0,
    department: 'Unternehmenskredit',
    stepDetails: [
      {
        id: '1',
        title: 'Gewerbenachweis prüfen',
        description: 'Prüfen Sie Gewerbeanmeldung, Handelsregisterauszug und ggf. weitere Genehmigungen.'
      },
      {
        id: '2',
        title: 'BWA anfordern',
        description: 'Fordern Sie die aktuelle Betriebswirtschaftliche Auswertung (BWA) an.'
      },
      {
        id: '3',
        title: 'Jahresabschlüsse analysieren',
        description: 'Analysieren Sie die Jahresabschlüsse der letzten 2-3 Jahre.'
      },
      {
        id: '4',
        title: 'Sicherheiten bewerten',
        description: 'Bewerten Sie angebotene Sicherheiten wie Bürgschaften oder Sachwerte.'
      },
      {
        id: '5',
        title: 'Kreditvorschlag erstellen',
        description: 'Erstellen Sie einen detaillierten Kreditvorschlag für die interne Genehmigung.'
      }
    ]
  }
];

// Mock-Daten für Dokumente
const MOCK_DOCUMENTS = [
  {
    id: '1',
    name: 'trainingsplan.pdf',
    size: '2.76 KB',
    department: 'Privatkredit',
    category: 'Allgemein',
    uploadDate: '2024-01-15'
  }
];

const DataContext = createContext();

export function useData() {
  return useContext(DataContext);
}

export function DataProvider({ children }) {
  const [guides, setGuides] = useState(MOCK_GUIDES);
  const [documents, setDocuments] = useState(MOCK_DOCUMENTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Alle');
  const [selectedDepartment, setSelectedDepartment] = useState('Alle Abteilungen');

  const { token } = useAuth();

  const withAuth = (headers = {}) => {
    if (!token) return headers;
    return {
      ...headers,
      authorization: `Bearer ${token}`
    };
  };

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      if (!token) {
        setGuides(MOCK_GUIDES);
        setDocuments(MOCK_DOCUMENTS);
        return;
      }
      try {
        const [guidesRes, docsRes] = await Promise.all([
          fetch('/api/guides', { headers: withAuth() }),
          fetch('/api/documents', { headers: withAuth() })
        ]);

        if (guidesRes.ok) {
          const data = await guidesRes.json();
          if (!cancelled && Array.isArray(data?.guides)) {
            setGuides(data.guides);
          }
        }

        if (docsRes.ok) {
          const data = await docsRes.json();
          if (!cancelled && Array.isArray(data?.documents)) {
            setDocuments(data.documents);
          }
        }
      } catch (_err) {
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [token]);

  // Guide-Funktionen
  const createGuide = async (guideData) => {
    try {
      const res = await fetch('/api/guides', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          ...withAuth()
        },
        body: JSON.stringify(guideData || {})
      });

      if (res.ok) {
        const data = await res.json();
        const created = data?.guide;
        if (created) {
          setGuides(prev => [...prev, created]);
          return created;
        }
      }
    } catch (_err) {
    }

    return null;
  };

  const updateGuide = async (id, updates) => {
    try {
      const res = await fetch(`/api/guides/${id}`,
        {
          method: 'PUT',
          headers: {
            'content-type': 'application/json',
            ...withAuth()
          },
          body: JSON.stringify(updates || {})
        }
      );

      if (res.ok) {
        const data = await res.json();
        const updated = data?.guide;
        if (updated) {
          setGuides(prev => prev.map(guide => (guide.id === id ? updated : guide)));
          return;
        }
      }
    } catch (_err) {
    }
  };

  const deleteGuide = async (id) => {
    try {
      const res = await fetch(`/api/guides/${id}`, { method: 'DELETE', headers: withAuth() });
      if (res.ok) {
        setGuides(prev => prev.filter(guide => guide.id !== id));
      }
    } catch (_err) {
    }
  };

  const archiveGuide = (id) => {
    updateGuide(id, { status: 'Archiviert' });
  };

  const publishGuide = (id) => {
    updateGuide(id, { status: 'Veröffentlicht' });
  };

  // Dokument-Funktionen
  const uploadDocument = async (file, metadata) => {
    try {
      const form = new FormData();
      form.append('file', file);
      if (metadata?.name) form.append('name', metadata.name);
      if (metadata?.department) form.append('department', metadata.department);
      if (metadata?.category) form.append('category', metadata.category);
      if (metadata?.description) form.append('description', metadata.description);

      const res = await fetch('/api/documents', {
        method: 'POST',
        headers: withAuth(),
        body: form
      });

      if (res.ok) {
        const data = await res.json();
        const created = data?.document;
        if (created) {
          setDocuments(prev => [...prev, created]);
          return created;
        }
      }
    } catch (_err) {
    }

    return null;
  };

  const deleteDocument = async (id) => {
    try {
      const res = await fetch(`/api/documents/${id}`, { method: 'DELETE', headers: withAuth() });
      if (res.ok) {
        setDocuments(prev => prev.filter(doc => doc.id !== id));
      }
    } catch (_err) {
    }
  };

  const downloadDocument = async (id) => {
    const res = await fetch(`/api/documents/${id}/download`, { headers: withAuth() });
    if (!res.ok) return;
    const blob = await res.blob();
    const contentDisposition = res.headers.get('content-disposition') || '';
    const match = contentDisposition.match(/filename="?([^\"]+)"?/i);
    const filename = match?.[1] || `document-${id}`;

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  // Filter-Funktionen
  const filteredGuides = guides.filter(guide => {
    const matchesSearch = !searchQuery || 
      guide.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      guide.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      guide.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'Alle' || guide.category === selectedCategory;
    const matchesDepartment = selectedDepartment === 'Alle Abteilungen' || guide.department === selectedDepartment;
    
    return matchesSearch && matchesCategory && matchesDepartment;
  });

  const getGuidesByDepartment = (department) => {
    return guides.filter(guide => guide.department === department);
  };

  const getGuideById = (id) => {
    return guides.find(guide => guide.id === id);
  };

  const value = {
    guides,
    documents,
    filteredGuides,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedDepartment,
    setSelectedDepartment,
    createGuide,
    updateGuide,
    deleteGuide,
    archiveGuide,
    publishGuide,
    uploadDocument,
    deleteDocument,
    downloadDocument,
    getGuidesByDepartment,
    getGuideById
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}

