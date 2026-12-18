export default function NotFound() {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  return (
    <main className="night not-found">
      <p className="eyebrow">Not of record</p>
      <h1>There is no page at this address.</h1>
      <p>
        <a className="btn" href={`${basePath}/`}>Return to the record</a>
      </p>
    </main>
  );
}
