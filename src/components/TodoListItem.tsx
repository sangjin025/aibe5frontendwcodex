"use client";

import { useOptimistic, useState, useTransition } from "react";
import { deleteTodo, toggleTodo, updateTodo } from "@/actions/todos";
import type { Todo } from "@/lib/todos";
import Button from "./html/Button";
import Checkbox from "./html/Checkbox";
import Input from "./html/Input";
import SvgClose from "./svg/SvgClose";
import SvgPencil from "./svg/SvgPencil";

type TodoListItemProps = {
  todo: Todo;
};

export default function TodoListItem({ todo }: TodoListItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(todo.text);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const [optimisticTodo, setOptimisticTodo] = useOptimistic(
    todo,
    (currentTodo, nextCompleted: boolean) => ({
      ...currentTodo,
      isCompleted: nextCompleted,
    }),
  );

  function handleToggle() {
    const nextCompleted = !optimisticTodo.isCompleted;
    setError("");
    setOptimisticTodo(nextCompleted);

    startTransition(async () => {
      try {
        await toggleTodo(todo.id);
      } catch (toggleError) {
        setError(
          toggleError instanceof Error
            ? toggleError.message
            : "상태 변경에 실패했습니다.",
        );
      }
    });
  }

  function handleDelete() {
    setError("");

    startTransition(async () => {
      try {
        await deleteTodo(todo.id);
      } catch (deleteError) {
        setError(
          deleteError instanceof Error
            ? deleteError.message
            : "삭제에 실패했습니다.",
        );
      }
    });
  }

  function handleEdit() {
    setError("");

    if (isEditing) {
      const nextText = text.trim();

      if (!nextText) {
        setError("할 일을 입력해 주세요.");
        return;
      }

      if (nextText === todo.text) {
        setIsEditing(false);
        return;
      }

      startTransition(async () => {
        try {
          await updateTodo({
            id: todo.id,
            text: nextText,
            isCompleted: optimisticTodo.isCompleted,
          });
          setIsEditing(false);
        } catch (updateError) {
          setError(
            updateError instanceof Error
              ? updateError.message
              : "수정에 실패했습니다.",
          );
        }
      });

      return;
    }

    setText(todo.text);
    setIsEditing(true);
  }

  return (
    <li className="grid gap-2">
      <div
        className={`flex h-11 shrink-0 items-center justify-between rounded-lg border border-[#4f4f4f] bg-[rgba(53,56,62,0.05)] px-[15px] text-[15px] ${
          optimisticTodo.isCompleted ? "[&_label]:line-through" : ""
        }`}
      >
        {isEditing ? (
          <Input
            type="text"
            className="h-6 w-[220px] bg-transparent text-[15px] outline-none"
            value={text}
            onChange={(event) => setText(event.target.value)}
            disabled={isPending}
            autoFocus
          />
        ) : (
          <Checkbox
            parentClassName="flex w-[220px] items-center gap-2 [&>label]:truncate"
            type="checkbox"
            className="h-6 w-6 shrink-0 cursor-pointer accent-[#4f4f4f]"
            checked={optimisticTodo.isCompleted}
            onChange={handleToggle}
            disabled={isPending}
          >
            {todo.text}
          </Checkbox>
        )}
        <div className="flex gap-2">
          <Button
            className="flex h-[23px] w-[23px] cursor-pointer items-center justify-center rounded-[4px] border border-[#4f4f4f] bg-white transition-colors hover:bg-zinc-100 active:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
            type="button"
            onClick={handleEdit}
            disabled={isPending}
            aria-label={isEditing ? "Save todo" : "Edit todo"}
          >
            <SvgPencil />
          </Button>
          <Button
            className="flex h-[23px] w-[23px] cursor-pointer items-center justify-center rounded-[4px] border border-[#4f4f4f] bg-white transition-colors hover:bg-zinc-100 active:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
            type="button"
            onClick={handleDelete}
            disabled={isPending}
            aria-label="Delete todo"
          >
            <SvgClose />
          </Button>
        </div>
      </div>
      {error ? <p className="px-1 text-sm text-red-500">{error}</p> : null}
    </li>
  );
}
