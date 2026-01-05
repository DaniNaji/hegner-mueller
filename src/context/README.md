# Context

Dieser Ordner enthält React Context für globales State Management.

## AuthContext

Der `AuthContext` verwaltet die Authentifizierung der Anwendung.

### Mock-Implementierung

Aktuell verwendet der Context Mock-Daten für die Entwicklung. Später kann hier einfach die echte API/DB-Verbindung eingebaut werden, ohne andere Teile der App zu ändern.

### Verwendung

```javascript
import { useAuth } from '@/context/AuthContext';

function MyComponent() {
  const { user, isAdmin, isAuthenticated, login, logout } = useAuth();
  // ...
}
```

