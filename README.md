# GraphQL Todo API

This application provides the todo queries and mutations from the REST
assignment as a GraphQL API. It uses Apollo Server 5, Express 5, and MariaDB.
The GraphQL endpoint is `http://localhost:4000/graphql`. The API uses HTTP;
WebSockets and subscriptions are not configured.

## Requirements and setup

- Node.js
- Access to the MariaDB database from the REST assignment
- A `.env` file containing the required settings

Required environment variables:

| Variable | Description |
| --- | --- |
| `DB_HOST` | MariaDB server |
| `DB_USER` | Database user |
| `DB_PASSWORD` | Database password |
| `DB_NAME` | Database name (`RestApi` for this assignment) |
| `JWT_ACCESS_SECRET` | Secret used to sign login tokens |

The assignment requires submitting the `.env` file. It contains sensitive
values: do not publish active credentials in a public repository. If the
submission repository is public, ask your instructor how to provide the
`.env` file securely.

```powershell
npm install
npm start
```

For development with automatic restarts:

```powershell
npm run dev
```

## GraphQL schema

The schema is defined in [typedefs.js](./typedefs.js). GraphQL clients can
also inspect the available types and operations using schema introspection.

### Todo fields

| Field | GraphQL type | Description |
| --- | --- | --- |
| `id` | `ID!` | UUID of the item |
| `title` | `String!` | Title |
| `description` | `String` | Optional description |
| `state` | `TodoState!` | State: `todo`, `doing`, or `done` |
| `dueDate` | `String` | Optional due date |
| `createdAt` | `String!` | Creation timestamp |
| `updatedAt` | `String!` | Last update timestamp |

`dueDate` and the timestamps are returned as strings. A date can, for example,
be provided as `"2026-12-20 12:00:00"`.

### Queries

`getAllTodoItems` returns all items, sorted by creation time with the newest
first:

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

`getTodoItemById` looks up an item by its ID. If no item is found, the result
is `null`:

```graphql
query FindTodo($id: ID!) {
  getTodoItemById(id: $id) {
    id
    title
    state
  }
}
```

Variables for this query:

```json
{
  "id": "TODO-ITEM-UUID"
}
```

The alternative query names `getAllTodos` and `getTodoById(id: ID!)` provide
the same functionality.

### Mutations

`addTodoItem` creates an item. The title is required. If no state is provided,
the item is created with the `todo` state.

```graphql
mutation {
  addTodoItem(input: {
    title: "Write GraphQL documentation"
    description: "Explain the API and database access"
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

`updateTodoItem` changes the fields provided for an item. Fields not included
in the input remain unchanged. The result is `null` if the ID does not exist.

```graphql
mutation {
  updateTodoItem(
    id: "TODO-ITEM-UUID"
    input: { state: done }
  ) {
    id
    title
    state
    updatedAt
  }
}
```

`deleteTodoItem` deletes an item. The result is `true` if an item was deleted,
and `false` otherwise.

```graphql
mutation {
  deleteTodoItem(id: "TODO-ITEM-UUID")
}
```

The equivalent mutation aliases `createTodo`, `updateTodo`, and `deleteTodo`
are also available.

### Login

`login` authenticates a username and password and returns a Bearer token when
authentication succeeds:

```graphql
mutation {
  login(username: "username", password: "password") {
    username
    access_token
    token_type
    expires_in
  }
}
```

Send the token in the `Authorization` header of HTTP requests:

```text
Authorization: Bearer <access_token>
```

## Database and project structure

The todo resolvers in [resolvers.js](./resolvers.js) call the functions in
[databases/todoitemsdb.js](./databases/todoitemsdb.js). These functions read
and update the existing MariaDB `todoitems` table, which contains the columns
`id`, `title`, `description`, `state`, `dueDate`, `createdAt`, and `updatedAt`.

Connection settings are loaded from `.env` in
[databases/mariadb.js](./databases/mariadb.js). GraphQL types and inputs are
defined in [typedefs.js](./typedefs.js); the HTTP server and Apollo integration
are in [app.js](./app.js).

## Tests

Run all tests:

```powershell
npm test
```

Run only the API tests or unit tests:

```powershell
npm run test:api
npm run test:unit
```
