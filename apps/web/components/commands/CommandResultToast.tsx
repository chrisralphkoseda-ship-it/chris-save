export function CommandResultToast({ message, kind='ok' }: { message:string; kind?:'ok'|'error' }) {
  return <div className={`command-toast command-toast--${kind}`} role="status">{message}</div>;
}
