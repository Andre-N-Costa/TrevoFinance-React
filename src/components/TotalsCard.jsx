// TotalsCard.jsx: the white card with the totals of a screen, side by side.
// Each total has its name above it; the first one is in the main colour.
//
//     To pay     |  Already paid  |  To receive
//    754,98 €    |    42,10 €     |    12,00 €

// totals: a list like [{ label: "To pay", value: "754,98 €" }, ...]
export default function TotalsCard({ totals }) {
  return (
    <div className="card totals">
      {totals.map((total) => (
        <p key={total.label}>
          {total.label}
          <strong className="amount">{total.value}</strong>
        </p>
      ))}
    </div>
  );
}
