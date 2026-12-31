const looks = {
  blue: "bg-label-blue-bg text-label-blue",
  green: "bg-label-green-bg text-label-green",
  brown: "bg-label-brown-bg text-label-brown",
  grey: "bg-line text-ink",
  dark: "bg-ink text-white",
};

// @desc A small coloured label: an order status or a role
export function Label({ look = "grey", children }) {
  return (
    <span
      className={`inline-block rounded-label px-2.5 py-0.5 text-note font-semibold whitespace-nowrap ${looks[look]}`}
    >
      {children}
    </span>
  );
}
