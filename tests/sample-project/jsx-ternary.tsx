export function Status({ done }: { done: boolean }) {
  return <p>{done ? "Done" : "Pending"}</p>;
}
