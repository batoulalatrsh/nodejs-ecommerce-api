// @desc One message in the middle: an empty list, a missing page, an error.
//       icon comes from lucide-react; children are the buttons
export function State({ icon: Icon, title, text, as: Title = "h2", children }) {
  return (
    <div className="grid justify-items-center gap-1.5 px-4 py-9 text-center">
      <Icon
        aria-hidden="true"
        strokeWidth={1.75}
        className="size-11 text-quiet"
      />
      <Title className="mt-1 text-panel">{title}</Title>
      {text && <p className="max-w-prose text-quiet">{text}</p>}
      {children && (
        <div className="mt-3 flex flex-wrap justify-center gap-2.5">
          {children}
        </div>
      )}
    </div>
  );
}
