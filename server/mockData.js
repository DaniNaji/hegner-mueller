export const MOCK_USER = {
  id: 'user_123',
  full_name: 'Max Mustermann',
  email: 'max@firma.de',
  role: 'admin',
  department: 'Privatkredit',
  password_hash: '$2a$12$TlkxhiGF6p3FiMeKjUs3/u.u3syRdbthZAgYNaw/t5VNjad63QLaW' // bcrypt hash for 'password123'
};

export const MOCK_GUIDES = [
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

export const MOCK_DOCUMENTS = [
  {
    id: '1',
    name: 'trainingsplan.pdf',
    size: '2.76 KB',
    department: 'Privatkredit',
    category: 'Allgemein',
    uploadDate: '2024-01-15'
  }
];
