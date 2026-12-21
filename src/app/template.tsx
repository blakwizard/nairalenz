/** Re-mounts on every navigation, so each screen gets a short fade-up on arrival. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter flex min-h-full flex-1 flex-col">{children}</div>;
}
