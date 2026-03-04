import TodoEditor from "@/components/TodoEditor";
import TodoHeader from "@/components/TodoHeader";
import TodoList from "@/components/TodoList";
import { getTodos } from "@/lib/todos";

export default async function App() {
  const todos = await getTodos();

  return (
    <div className="flex min-h-screen w-full items-center justify-center px-4 text-[#4f4f4f]">
      <div className="w-full max-w-90 rounded-lg border border-[#d1d1d1] bg-white px-[25px] py-10">
        <TodoHeader />
        <TodoEditor />
        <TodoList todos={todos} />
      </div>
    </div>
  );
}
