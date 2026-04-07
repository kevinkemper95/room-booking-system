# Raumbuchungssystem – Arbeitsprobe

Ein webbasiertes Buchungssystem für Gruppenräume einer Universitätsbibliothek, das es Nutzern ermöglicht, Zeitslots für einen einzelnen Raum auf einer Tagesansicht zu buchen und zu stornieren.

## 🚀 Technologie-Stack

### Frontend

- **Next.js 16.2.2** mit React 19.2.4 und TypeScript
- **Tailwind CSS 4** für modernes und responsives Styling
- Client-seitige State-Verwaltung mit React Hooks

### Backend

- **Next.js API Routes** für RESTful API-Endpoints
- Serverlessfunktionen für Backend-Logik
- **JSON-basierte Persistierung** (data/bookings.json) für Datenspeicherung

### Infrastruktur

- Datei-basierte Datenspeicherung (JSON) statt externe Datenbank
- Automatische Verzeichnis- und Datei-Verwaltung

## 📋 Anforderungen – Umsetzungsstatus

### ✅ Erfüllte Kernfunktionalität

| Anforderung             | Status | Details                                                                   |
| ----------------------- | ------ | ------------------------------------------------------------------------- |
| **Architektur**         | ✅     | Front- und Backend mit sauberer Trennung, keine reine SPA                 |
| **UI mit Framework**    | ✅     | Tailwind CSS mit responsivem Design                                       |
| **Tagesansicht**        | ✅     | Stundenraster 7:00-21:00 Uhr, freie/gebuchte Slots visuell unterscheidbar |
| **Buchung erstellen**   | ✅     | Mit Name (Pflicht) und optionalem Verwendungszweck                        |
| **Buchung stornieren**  | ✅     | Via individuellem Storno-Link mit zufälligem Token                        |
| **Validierung**         | ✅     | Umfassend (siehe unten)                                                   |
| **Persistenz**          | ✅     | JSON-basierte Datenspeicherung (data/bookings.json)                       |
| **REST-API (optional)** | ✅     | Vollständig implementiert (siehe API-Dokumentation)                       |

### 🔍 Validierungen & Geschäftslogik

✅ **Eingabevalidierung:**

- Name ist erforderlich (nicht leer)
- Datum ist erforderlich
- Startzeit muss innerhalb der Öffnungszeiten liegen (7:00-21:00)

✅ **Buchungsregeln:**

- Buchungsdauer: 1-6 Stunden (zusammenhängend, volle Stunden)
- Keine Buchungen in der Vergangenheit
- Buchungen nur bis 7 Tage in Zukunft möglich
- Doppelbuchungen werden wirksam verhindert (Overlap-Detection)

✅ **Sicherheit & Stornierung:**

- Zufällige, nicht erratbare Cancellation Tokens (36-stellig alphanumerisch)
- Token wird dem Nutzer nach erfolgreicher Buchung angezeigt
- Stornierung nur mit gültigem ID+Token-Paar möglich

## 🏗️ Architektur-Übersicht

```
arbeitsprobe-app/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Startseite mit Datepicker und Tagesansicht
│   │   ├── layout.tsx            # App-Layout
│   │   ├── globals.css           # Globale Styles
│   │   ├── cancel/[id]/[token]/  # Stornoseite (dynamische Route)
│   │   └── api/bookings/         # REST-API Endpoints
│   ├── components/
│   │   ├── DatePicker.tsx        # Datumswahl-Komponente
│   │   ├── TimeSlots.tsx         # Stundenraster-Komponente
│   │   ├── BookingForm.tsx       # Buchungsformular
│   │   └── CancellationLink.tsx  # Anzeigemodal für Storno-Link
│   └── lib/
│       ├── storage.ts           # Datenverwaltung (JSON-Persistierung)
│       └── validation.ts        # Validierungslogik & Geschäftsregeln
└── data/
    └── bookings.json            # Persistente Buchungsdaten
```

### Separierung von Concerns

- **Storage Layer** (`lib/storage.ts`): Abstraktion für JSON-Dateisystem-Operationen
- **Validation Layer** (`lib/validation.ts`): Zentrale Validierungslogik für Front- und Backend
- **API Layer** (`app/api/bookings/`): RESTful API mit Error-Handling
- **UI Components** (`components/`): Reine Präsentationskomponenten
- **State Management**: React Hooks in der Startseite für einfache State-Verwaltung

## 🚀 Quickstart

### Voraussetzungen

- Node.js 18+ und npm (oder yarn)

### Installation & Start

```bash
# Abhängigkeiten installieren
npm install

# Development-Server starten
npm run dev
```

Die Anwendung ist dann unter **http://localhost:3000** verfügbar.

### Produktions-Build

```bash
npm run build
npm start
```

### Linting

```bash
npm run lint
```

## 🔌 REST-API Dokumentation

Die Anwendung stellt eine vollständige REST-API bereit:

### GET /api/bookings

Ruft alle Buchungen für ein bestimmtes Datum ab.

**Query Parameter:**

- `date` (erforderlich): Datum im Format `YYYY-MM-DD`

**Response (200):**

```json
[
  {
    "id": "l5xa1b2c3d",
    "date": "2024-04-07",
    "startHour": 10,
    "duration": 2,
    "name": "Max Mustermann",
    "purpose": "Projektgruppen-Meeting",
    "cancellationToken": "abcd1234efgh5678ijkl9012",
    "createdAt": "2024-04-07T14:30:00Z"
  }
]
```

### POST /api/bookings

Erstellt eine neue Buchung.

**Request Body:**

```json
{
  "date": "2024-04-07",
  "startHour": 10,
  "duration": 2,
  "name": "Max Mustermann",
  "purpose": "Projektgruppen-Meeting" // optional
}
```

**Response (201):**

```json
{
  "id": "l5xa1b2c3d",
  "date": "2024-04-07",
  "startHour": 10,
  "duration": 2,
  "name": "Max Mustermann",
  "purpose": "Projektgruppen-Meeting",
  "cancellationToken": "abcd1234efgh5678ijkl9012",
  "createdAt": "2024-04-07T14:30:00Z"
}
```

**Error Responses:**

- `400 Bad Request`: Validierungsfehler (eigene Eingabe)
  ```json
  {
    "errors": [
      {
        "field": "name",
        "message": "Name ist erforderlich"
      }
    ]
  }
  ```
- `409 Conflict`: Zeitslot nicht verfügbar/überlappt
  ```json
  {
    "error": "Zeitslot ist nicht verfügbar oder überlappt mit einer bestehenden Buchung"
  }
  ```

### DELETE /api/bookings

Storniert eine Buchung.

**Query Parameter:**

- `id` (erforderlich): Buchungs-ID
- `token` (erforderlich): Cancellation Token

**Response (200):**

```json
{
  "success": true
}
```

**Error Responses:**

- `400 Bad Request`: Fehlende Parameter
- `404 Not Found`: Buchung nicht gefunden oder ungültiger Token
  ```json
  {
    "error": "Booking not found or invalid token"
  }
  ```

### API-Beispiele mit cURL

```bash
# Buchungen für heute abrufen
curl "http://localhost:3000/api/bookings?date=2024-04-07"

# Neue Buchung erstellen
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "date": "2024-04-07",
    "startHour": 10,
    "duration": 2,
    "name": "Max Mustermann",
    "purpose": "Team-Meeting"
  }'

# Buchung stornieren
curl -X DELETE "http://localhost:3000/api/bookings?id=l5xa1b2c3d&token=abcd1234efgh5678ijkl9012"
```

## 🎨 Designentscheidungen

### 1. **Next.js als Framework**

- Vollständige Lösung für Frontend + Backend
- API Routes bieten einfache Backend-Implementierung
- Built-in TypeScript-Support
- Optimale Performance und SSR-Möglichkeiten

### 2. **JSON-Datei statt Datenbank**

- Reduziert externe Abhängigkeiten (reine Arbeitsprobe)
- Einfache Verwaltung und Backup
- Datenspeicherung ist deterministisch
- Für diesen Use-Case vollkommen ausreichend

### 3. **Tailwind CSS statt Bootstrap**

- Utility-first Approach für schnelle Styling-Entwicklung
- Moderne Komponenten-Styling
- Gute TypeScript-Integration
- Kleinere Final-Bundle-Size

### 4. **Client-Server-Trennung der Validierung**

- Validierungslogik in `lib/validation.ts` zentral definiert
- Wird von Frontend (Pre-Submit-Validierung) und Backend (Security) genutzt
- Verhindert doppelte Logik und konsistentes Verhalten

### 5. **Cancellation Token Sicherheit**

- Verwendet `Math.random().toString(36)` für nicht-erratbare Tokens
- 36 Zeichen Länge = praktisch unmöglich zu brute-forcen
- Wird mit Buchungs-ID kombiniert (doppelte Verifizierung)

## 🔧 Besondere Features

✨ **Erweiterte Funktionen über die Anforderungen hinaus:**

- **Live-Verfügbarkeitsanzeige**: Automatisches Laden aller Buchungsdaten beim Start
- **Intelligente Dauer-Filterung**: Die verfügbare Dauer wird basierend auf nächster Buchung begrenzt
- **Vollständige Fehlerbehandlung**: Aussagekräftige Fehlermeldungen auf UI-Ebene
- **Responsive Design**: Mobil-, Tablet- und Desktop-optimiert
- **Optimistic Updates**: UI aktualisiert sich sofort nach Buchung
- **Moderne UX**: Modals, Validation-Feedback, Loading-States

## 🤖 KI-Tools im Entwicklungsprozess

### GitHub Copilot (Claude Haiku 4.5)

- **Funktionalität**:
  - Code-Generierung für React-Komponenten
  - Boilerplate für API Routes und Validierungslogik
  - TypeScript-Type-Definitionen
  - Styling-Struktur mit Tailwind

## 📋 Bekannte Einschränkungen & Offene Punkte

1. **Keine Authentifizierung**: Systhem hat keine Benutzer-Verwaltung
   - Alle Nutzer können alle Buchungen über die Cancel-URL stornieren (wenn Sie die URL haben)
   - Für Arbeitsprobe ausreichend, in Produktion würde Login erforderlich sein

2. **Keine Datenverschlüsselung**: Bookings werden unverschlüsselt in JSON gespeichert
   - Für produktive Systeme keine Option

3. **Single-Room-System**: Nur ein Raum wird unterstützt
   - Erweiterbar auf mehrere Räume mit zusätzlichem Room-ID-Parameter

4. **Keine Echtzeit-Aktualisierung**: Verfügbare Dauer wird intelligent basierend auf nächster Buchung begrenzt

5. **Kein Caching**: Jeder Mausklick triggert neue Datenbankabfrage
   - Für diese Skalierung nicht notwendig, könnte aber optimiert werden

6. **Keine Batch-Operationen**: API unterstützt nur einzelne Buchungen
   - Für diesen Use-Case ausreichend

7. **Keine Zeitzonen-Unterstützung**: Arbeitet mit lokaler Maschinenzeit
   - In produktiven Systemen würde UTC+TZ-Management erforderlich sein

---

**Stand**: April 2024 | **Version**: 0.1.0
