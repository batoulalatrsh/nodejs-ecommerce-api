import Image from "next/image";

// @desc on: "yellow" for the header, "dark" for the footer and dashboard,
//           "white" for sign-in pages. Set the height with className
export function Logo({ on, className = "h-[30px]" }) {
  return (
    <Image
      src={`/logo/olea-on-${on}.svg`}
      alt="olea"
      width={633}
      height={174}
      loading="eager"
      className={`w-auto ${className}`}
    />
  );
}
