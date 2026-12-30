export function formatProjectTitle(title: string) {
  return title.split(/([A-Za-z0-9]+(?: [A-Za-z0-9]+)*)/).map((part, i) =>
    i % 2 ? <span lang="en" key={i}>{part}</span> : part)
}
