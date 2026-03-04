import type { Todo } from "@/lib/todos";
import TodoListItem from "./TodoListItem";
import TodoListItemEmpty from "./TodoListItemEmpty";

type TodoListProps = {
  todos: Todo[];
};

export default function TodoList({ todos }: TodoListProps) {
  return (
    <ul className="mt-4 flex max-h-[284px] flex-col gap-4 overflow-auto">
      {todos.length === 0 ? (
        <TodoListItemEmpty />
      ) : (
        todos.map((todo) => <TodoListItem key={todo.id} todo={todo} />)
      )}
    </ul>
  );
}
