export default function Footer() {
  return (
    <footer className="footer mt-5">
      <div className="container py-4 d-flex flex-column flex-md-row justify-content-between gap-2">
        <strong>WallPaint.</strong>
        <span className="text-secondary">
          Visualise your room. Find your colour.
        </span>
        <small className="text-secondary">
          © {new Date().getFullYear()} WallPaint Learning Project
        </small>
      </div>
    </footer>
  );
}
