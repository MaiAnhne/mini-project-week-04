export default function Loading() {
  return (
    <div role="status" aria-label="Đang tải" className="skeleton animate-pulse">
      <div className="metrics">
        {[1, 2, 3].map((i) => (
          <div className="card" key={i}>
            <i />
            <i />
          </div>
        ))}
      </div>
      <div className="card">
        {[1, 2, 3, 4, 5].map((i) => (
          <i key={i} />
        ))}
      </div>
    </div>
  );
}
