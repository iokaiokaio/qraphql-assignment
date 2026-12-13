export const typeDefs = `
    enum TodoState {
        todo
        doing
        done
    }

    type TodoItem {
        id: ID!
        title: String!
        description: String
        state: TodoState!
        dueDate: String
        createdAt: String!
        updatedAt: String!
    }

    input TodoItemInput {
        title: String!
        description: String
        state: TodoState
        dueDate: String
    }

    input TodoItemUpdateInput {
        title: String
        description: String
        state: TodoState
        dueDate: String
    }

    type LoginResponse {
        username: String!
        access_token: String!
        token_type: String!
        expires_in: String!
    }

    type Query {
        getAllTodoItems: [TodoItem!]!
        getTodoItemById(id: ID!): TodoItem
        getAllTodos: [TodoItem!]!
        getTodoById(id: ID!): TodoItem
    }

    type Mutation {
        addTodoItem(input: TodoItemInput!): TodoItem!
        updateTodoItem(id: ID!, input: TodoItemUpdateInput!): TodoItem
        deleteTodoItem(id: ID!): Boolean!
        createTodo(input: TodoItemInput!): TodoItem!
        updateTodo(id: ID!, input: TodoItemUpdateInput!): TodoItem
        deleteTodo(id: ID!): Boolean!
        login(username: String!, password: String!): LoginResponse!
    }
`;