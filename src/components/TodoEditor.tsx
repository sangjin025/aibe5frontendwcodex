"use client";

import { useState, useTransition } from "react";
import { createTodo } from "@/actions/todos";
import Button from "./html/Button";
import Input from "./html/Input";

export default function TodoEditor() {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    startTransition(async () => {
      try {
        await createTodo(text);
        setText("");
      } catch (submitError) {
        setError(
          submitError instanceof Error
            ? submitError.message
            : "할 일 등록에 실패했습니다.",
        );
      }
    });
  }

  return (
    <form className="grid gap-4" onSubmit={handleSubmit}>
      <div className="flex gap-2">
        <Input
          type="text"
          name="text"
          className="h-11 w-full rounded-lg border border-[#4f4f4f] px-4 text-sm placeholder:text-[#acacac] focus:outline-none focus:ring-2 focus:ring-[#4f4f4f]/20"
          placeholder="Enter Todo List"
          value={text}
          onChange={(event) => setText(event.target.value)}
          disabled={isPending}
        />
        <Button
          className="h-11 w-[77px] shrink-0 cursor-pointer rounded-lg border border-transparent bg-[#4f4f4f] text-sm text-white transition-colors hover:bg-[#3f3f3f] active:bg-[#333] disabled:cursor-not-allowed disabled:opacity-50"
          type="submit"
          disabled={isPending}
        >
          {isPending ? "Adding..." : "Add"}
        </Button>
      </div>
      {error ? <p className="text-sm text-red-500">{error}</p> : null}
    </form>
  );
}
