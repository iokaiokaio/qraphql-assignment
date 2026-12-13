# GraphQL Todo API

Diese Anwendung stellt Todo-Abfragen und -Änderungen als GraphQL-API bereit.
Sie verwendet Apollo Server 5, Express 5 und eine MariaDB-Datenbank. Der
GraphQL-Endpunkt ist `http://localhost:4000/graphql`. Die API verwendet HTTP;
WebSockets und Subscriptions sind nicht eingerichtet.

## Voraussetzungen und Start

- Node.js
- Zugriff auf die MariaDB-Datenbank aus der REST-Aufgabe
- Eine `.env`-Datei mit den benötigten Einstellungen

Benötigte Umgebungsvariablen:

| Variable | Beschreibung |
| --- | --- |
| `DB_HOST` | MariaDB-Server |
| `DB_USER` | Datenbankbenutzer |
| `DB_PASSWORD` | Datenbankpasswort |
| `DB_NAME` | Datenbankname, in der Aufgabe `RestApi` |
| `JWT_ACCESS_SECRET` | Geheimer Schlüssel zum Signieren der Login-Tokens |

Die Aufgabenstellung verlangt, die `.env`-Datei für die Abgabe einzureichen.
Sie enthält vertrauliche Werte: Veröffentliche keine aktiven Zugangsdaten in
einem öffentlichen Repository. Kläre bei einem öffentlichen Abgabe-Repository
mit der Lehrperson, wie die `.env` sicher bereitgestellt werden soll.

```powershell
npm install
npm start
```

Für Entwicklung mit automatischem Neustart:

```powershell
npm run dev
```

## GraphQL-Schema

Das Schema ist in [typedefs.js](./typedefs.js) definiert. GraphQL-Clients
können die verfügbaren Typen und Operationen außerdem über Schema-Introspection
anzeigen.

### Todo-Daten

| Feld | GraphQL-Typ | Beschreibung |
| --- | --- | --- |
| `id` | `ID!` | UUID des Eintrags |
| `title` | `String!` | Titel |
| `description` | `String` | Optionale Beschreibung |
| `state` | `TodoState!` | Status: `todo`, `doing` oder `done` |
| `dueDate` | `String` | Optionales Fälligkeitsdatum |
| `createdAt` | `String!` | Erstellungszeitpunkt |
| `updatedAt` | `String!` | Zeitpunkt der letzten Änderung |

`dueDate` und die Zeitstempel werden als Strings übertragen. Ein Datum kann
beispielsweise als `"2026-12-20 12:00:00"` angegeben werden.

### Queries

`getAllTodoItems` liefert alle Einträge, sortiert nach Erstellungszeit
(neueste zuerst):

```graphql
query {
  getAllTodoItems {
    id
    title
    description
    state
    dueDate
    createdAt
    updatedAt
  }
}
```

`getTodoItemById` sucht einen Eintrag anhand seiner ID. Wird kein Eintrag
gefunden, ist das Ergebnis `null`:

```graphql
query FindTodo($id: ID!) {
  getTodoItemById(id: $id) {
    id
    title
    state
  }
}
```

Variablen für diese Abfrage:

```json
{
  "id": "UUID-DES-TODO-EINTRAGS"
}
```

Die alternativen Query-Namen `getAllTodos` und `getTodoById(id: ID!)` bieten
dieselben Funktionen.

### Mutations

`addTodoItem` legt einen Eintrag an. Der Titel ist erforderlich. Wenn kein
Status angegeben wird, erhält der Eintrag den Status `todo`.

```graphql
mutation {
  addTodoItem(input: {
    title: "GraphQL-Dokumentation schreiben"
    description: "API und Datenbankzugriff erklären"
    state: todo
    dueDate: "2026-12-20 12:00:00"
  }) {
    id
    title
    state
    createdAt
  }
}
```

`updateTodoItem` ändert die angegebenen Felder eines Eintrags. Nicht
übermittelte Felder bleiben unverändert. Für eine unbekannte ID ist das
Ergebnis `null`.

```graphql
mutation {
  updateTodoItem(
    id: "UUID-DES-TODO-EINTRAGS"
    input: { state: done }
  ) {
    id
    title
    state
    updatedAt
  }
}
```

`deleteTodoItem` löscht einen Eintrag. Das Ergebnis ist `true`, wenn ein
Eintrag gelöscht wurde, ansonsten `false`.

```graphql
mutation {
  deleteTodoItem(id: "UUID-DES-TODO-EINTRAGS")
}
```

Zusätzlich sind die gleichwertigen Mutations-Aliase `createTodo`,
`updateTodo` und `deleteTodo` verfügbar.

### Login

`login` authentifiziert einen Benutzernamen und ein Passwort und liefert bei
erfolgreicher Anmeldung ein Bearer-Token:

```graphql
mutation {
  login(username: "benutzername", password: "passwort") {
    username
    access_token
    token_type
    expires_in
  }
}
```

Ein Token kann bei HTTP-Anfragen im Header `Authorization` mitgeschickt werden:

```text
Authorization: Bearer <access_token>
```

## Datenbank und Projektstruktur

Die Todo-Resolver in [resolvers.js](./resolvers.js) rufen die Funktionen in
[databases/todoitemsdb.js](./databases/todoitemsdb.js) auf. Diese lesen und
ändern die vorhandene MariaDB-Tabelle `todoitems` mit den Spalten `id`,
`title`, `description`, `state`, `dueDate`, `createdAt` und `updatedAt`.

Die Verbindungseinstellungen werden in
[databases/mariadb.js](./databases/mariadb.js) aus `.env` gelesen. Die
GraphQL-Typen und Eingaben stehen in [typedefs.js](./typedefs.js); der HTTP-
Server und die Apollo-Integration befinden sich in [app.js](./app.js).

## Tests

Alle Tests:

```powershell
npm test
```

Nur die API- oder Unit-Tests:

```powershell
npm run test:api
npm run test:unit
```
