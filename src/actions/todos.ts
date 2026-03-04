"use server";

import { revalidatePath } from "next/cache";
import {
  createTodoRequest,
  deleteTodoRequest,
  toggleTodoRequest,
  updateTodoRequest,
} from "@/lib/todos";

function validateText(text: string) {
  const nextText = text.trim();

  if (!nextText) {
    throw new Error("할 일을 입력해 주세요.");
  }

  return nextText;
}

export async function createTodo(text: string) {
  await createTodoRequest(validateText(text));
  revalidatePath("/");
}

export async function toggleTodo(id: number) {
  await toggleTodoRequest(id);
  revalidatePath("/");
}

export async function updateTodo(input: {
  id: number;
  text: string;
  isCompleted: boolean;
}) {
  await updateTodoRequest({
    id: input.id,
    text: validateText(input.text),
    isCompleted: input.isCompleted,
  });
  revalidatePath("/");
}

export async function deleteTodo(id: number) {
  await deleteTodoRequest(id);
  revalidatePath("/");
}
