import {
    getAllTodoItems,
    getTodoItemById,
    addTodoItem,
    updateTodoItem,
    deleteTodoItem
} from './databases/todoitemsdb.js'
import { login } from './services/authService.js'

export const resolvers = {
    Query: {
        getAllTodoItems: () => getAllTodoItems(),
        getTodoItemById: (_, args) => getTodoItemById(args.id),
        getAllTodos: () => getAllTodoItems(),
        getTodoById: (_, args) => getTodoItemById(args.id)
    },
    Mutation: {
        addTodoItem: (_, args) => addTodoItem(args.input),
        updateTodoItem: (_, args) => updateTodoItem(args.id, args.input),
        deleteTodoItem: (_, args) => deleteTodoItem(args.id),
        createTodo: (_, args) => addTodoItem(args.input),
        updateTodo: (_, args) => updateTodoItem(args.id, args.input),
        deleteTodo: (_, args) => deleteTodoItem(args.id),
        login: (_, { username, password }) => login(username, password)
    }
}
