export type Todo = {
  id: number;
  text: string;
  isCompleted: boolean;
  createdAt: string;
};

type TodosResponse = {
  data: Todo[];
};

type TodoResponse = {
  message: string;
  data: Todo;
};

type MessageResponse = {
  message: string;
};

const API_BASE_URL = process.env.TODO_API_URL ?? "http://localhost:4000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const error = (await response.json().catch(() => null)) as MessageResponse | null;
    throw new Error(error?.message ?? "요청 처리에 실패했습니다.");
  }

  return response.json() as Promise<T>;
}

export async function getTodos() {
  const response = await request<TodosResponse>("/todos");
  return response.data;
}

export async function createTodoRequest(text: string) {
  const response = await request<TodoResponse>("/todos", {
    method: "POST",
    body: JSON.stringify({ text }),
  });

  return response.data;
}

export async function updateTodoRequest(todo: Pick<Todo, "id" | "text" | "isCompleted">) {
  const response = await request<TodoResponse>(`/todos/${todo.id}`, {
    method: "PUT",
    body: JSON.stringify({
      text: todo.text,
      isCompleted: todo.isCompleted,
    }),
  });

  return response.data;
}

export async function toggleTodoRequest(id: number) {
  const response = await request<TodoResponse>(`/todos/${id}/toggle`, {
    method: "PATCH",
  });

  return response.data;
}

export async function deleteTodoRequest(id: number) {
  await request<MessageResponse>(`/todos/${id}`, {
    method: "DELETE",
  });
}
