export default function TodoListItemEmpty() {
  return (
    <li className="flex h-11 shrink-0 items-center justify-center rounded-lg border border-[#4f4f4f] bg-[rgba(53,56,62,0.05)] px-[15px] text-center text-[15px]">
      <p className="w-full">There are no registered tasks</p>
    </li>
  );
}
