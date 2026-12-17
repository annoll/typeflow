import Link from "next/link";

export function EmptyStats({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <p>{message}</p>
      <Link
        href="/"
        className="inline-flex min-h-11 items-center rounded-md bg-accent px-5 text-small font-medium text-accent-fg"
      >
        Start test
      </Link>
    </div>
  );
}
